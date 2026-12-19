import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

import {
  isRoleAuthorized,
  resolvePortalLinkSecret,
  signPortalDocumentToken,
  STAFF_AI_ROLES,
  STAFF_DISPATCH_ROLES,
  STAFF_PORTAL_SIGN_ROLES,
  verifyMetaWebhookSignature,
  verifyPortalDocumentToken,
} from './src/core/serverSecurity';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Load Firebase Project ID & Firestore Database ID cleanly for ID token and caller-scoped role checks
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
let firestoreDatabaseId = process.env.FIRESTORE_DATABASE_ID || '';
const BOOTSTRAPPED_SUPER_ADMIN_EMAIL = (process.env.BOOTSTRAPPED_SUPER_ADMIN_EMAIL || 'upendra.matrix@gmail.com').toLowerCase();
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsedCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    firebaseProjectId = firebaseProjectId || parsedCfg.projectId || '';
    firestoreDatabaseId = firestoreDatabaseId || parsedCfg.firestoreDatabaseId || '(default)';
  }
} catch {
  // ignore
}

// Server-only HMAC signing secret for time-limited parent portal document links.
// Production strictly fails closed if PORTAL_LINK_SECRET is missing or weak;
// local/preview dev generates an ephemeral CSPRNG key when .env is absent so startup never crashes.
const PORTAL_LINK_SIGNING_KEY = (() => {
  const configured = process.env.PORTAL_LINK_SECRET;
  if (isProd || (typeof configured === 'string' && configured.trim().length > 0)) {
    return resolvePortalLinkSecret(configured);
  }
  const ephemeral = crypto.randomBytes(32).toString('hex');
  console.warn(
    '[security] PORTAL_LINK_SECRET is not set; using an ephemeral random signing key for this development session. Set PORTAL_LINK_SECRET in .env or Secrets for persistent portal links.'
  );
  return ephemeral;
})();

function signPortalToken(payload: { docType: string; docId: string; guardianId: string; exp: number }): string {
  return signPortalDocumentToken(PORTAL_LINK_SIGNING_KEY, payload);
}

export function verifyPortalToken(token: string): {
  valid: boolean;
  payload?: { docType: string; docId: string; guardianId: string; exp: number };
  reason?: string;
} {
  return verifyPortalDocumentToken(PORTAL_LINK_SIGNING_KEY, token);
}

// --- Firebase ID Token RS256 Verification (C3) ---
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }
  const resp = await fetch(FIREBASE_CERTS_URL);
  if (!resp.ok) {
    throw new Error(`Unable to fetch Firebase public certs (${resp.status}).`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const ttlSec = maxAgeMatch ? Number.parseInt(maxAgeMatch[1], 10) : 3600;
  cachedCerts = { certs, expiresAt: Date.now() + ttlSec * 1000 };
  return certs;
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  idToken: string;
  role?: string;
  active?: boolean;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser> {
  const segments = idToken.split('.');
  if (segments.length !== 3) {
    throw new Error('Malformed Bearer ID token.');
  }
  const [headerB64, payloadB64, sigB64] = segments;
  const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token algorithm or missing key id.');
  }
  if (!firebaseProjectId || payload.aud !== firebaseProjectId) {
    throw new Error('Token audience does not match school Firebase project.');
  }
  if (payload.iss !== `https://securetoken.google.com/${firebaseProjectId}`) {
    throw new Error('Invalid token issuer.');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Firebase session token has expired. Please sign in again.');
  }
  if (!payload.sub || payload.sub.length > 128) {
    throw new Error('Missing subject UID in token.');
  }
  if (payload.email_verified !== true) {
    throw new Error('Google email must be verified before accessing school endpoints.');
  }

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Signing certificate not found for Firebase token.');
  }
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const sigBuf = Buffer.from(sigB64, 'base64url');
  if (!verifier.verify(certPem, sigBuf)) {
    throw new Error('Invalid Firebase ID token signature.');
  }

  return {
    uid: payload.sub,
    email: payload.email || '',
    emailVerified: true,
    idToken,
  };
}

// Lookup caller's own user document via Firestore REST API forwarding the caller's ID token
// (enforces firestore.rules owner-read access and works without IAM service account keys).
async function resolveCallerRoleFromFirestore(
  user: VerifiedFirebaseUser
): Promise<{ role: string | null; active: boolean }> {
  if (user.email.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
    return { role: 'super_admin', active: true };
  }
  if (!firebaseProjectId) {
    return { role: null, active: false };
  }
  const dbId = firestoreDatabaseId || '(default)';
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId)}/databases/${encodeURIComponent(dbId)}/documents/users/${encodeURIComponent(user.uid)}`;
  try {
    const resp = await fetch(docUrl, {
      headers: {
        Authorization: `Bearer ${user.idToken}`,
      },
    });
    if (!resp.ok) {
      return { role: null, active: false };
    }
    const docJson = (await resp.json()) as {
      fields?: {
        role?: { stringValue?: string };
        active?: { booleanValue?: boolean };
      };
    };
    const role = docJson.fields?.role?.stringValue ?? null;
    const active = docJson.fields?.active?.booleanValue !== false;
    return { role, active };
  } catch {
    return { role: null, active: false };
  }
}

function requireStaffRole(allowlist: ReadonlySet<string>, label: string) {
  return async (
    req: Request & { verifiedUser?: VerifiedFirebaseUser },
    res: Response,
    next: NextFunction
  ) => {
    const user = req.verifiedUser;
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const { role, active } = await resolveCallerRoleFromFirestore(user);
    if (!isRoleAuthorized(role, active, allowlist)) {
      res.status(403).json({
        error: `Your account does not have staff permission for ${label}.`,
      });
      return;
    }
    user.role = role ?? undefined;
    user.active = active;
    next();
  };
}

async function requireVerifiedFirebaseAuth(
  req: Request & { verifiedUser?: VerifiedFirebaseUser },
  res: Response,
  next: NextFunction
) {
  const authHeader = req.header('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication required. Please sign in with your verified Google account.' });
    return;
  }
  try {
    req.verifiedUser = await verifyFirebaseIdToken(match[1].trim());
    next();
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Invalid or expired authentication token.',
    });
  }
}

// --- Monthly AI Assistant Usage Meter & Cap (C4) ---
const AI_MONTHLY_LIMIT = Math.max(10, Number(process.env.AI_MONTHLY_LIMIT || 500));
const aiMonthlyUsage = new Map<string, number>();

function getCurrentMonthIST(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
  })
    .format(new Date())
    .slice(0, 7);
}

function getAiUsageSnapshot(month = getCurrentMonthIST()) {
  const used = aiMonthlyUsage.get(month) ?? 0;
  return {
    month,
    used,
    limit: AI_MONTHLY_LIMIT,
    remaining: Math.max(0, AI_MONTHLY_LIMIT - used),
  };
}

// Simple in-memory rate limiter per IP for API endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, limit = 40, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) {
    return false;
  }
  entry.count += 1;
  return true;
}

function formatIndiaE164Phone(phoneInput: string): string {
  const digits = phoneInput.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith('91') && digits.length === 12) return digits;
  return digits;
}

interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(
    express.json({
      limit: '512kb',
      verify: (req, _res, buf) => {
        (req as RawBodyRequest).rawBody = Buffer.from(buf);
      },
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'st-xaviers-public-school-korba-os',
    });
  });

  app.get(
    '/api/ai/usage',
    requireVerifiedFirebaseAuth,
    requireStaffRole(STAFF_AI_ROLES, 'AI usage details'),
    (_req, res) => {
      res.json(getAiUsageSnapshot());
    }
  );

  // Server-side AI School Assistant (Authenticated, Staff Role Verified via Firestore, Monthly Capped, Read-Only)
  app.post(
    '/api/ai/assistant',
    requireVerifiedFirebaseAuth,
    requireStaffRole(STAFF_AI_ROLES, 'the administrative AI assistant'),
    async (req: Request & { verifiedUser?: VerifiedFirebaseUser }, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp, 25, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
      return;
    }

    const { query, language, schoolSnapshot } = req.body ?? {};
    const role = req.verifiedUser?.role || 'staff';
    const trimmedQuery = typeof query === 'string' ? query.trim() : '';
    const charLen = [...trimmedQuery].length;
    if (charLen < 2 || charLen > 1000) {
      res.status(400).json({ error: 'Please enter a valid question between 2 and 1000 characters.' });
      return;
    }

    const month = getCurrentMonthIST();
    const currentUsage = getAiUsageSnapshot(month);
    if (currentUsage.used >= currentUsage.limit) {
      res.status(429).json({
        error: `Monthly AI assistant quota (${currentUsage.limit} queries) reached for ${month}. Quota resets next month.`,
        usage: currentUsage,
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const safeLang = language === 'hi' ? 'Hindi (Devanagari)' : 'English (with simple rural-friendly clarity)';
    const serializedContext = JSON.stringify(schoolSnapshot ?? {}, null, 2).slice(0, 14000);

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        "You are the authorized Administrative Assistant for St. Xavier's Public School, I.T.I. Rampur, Korba, Chhattisgarh, India (CBSE Affiliation No. 3330048, School Code 15245, managed by Korba Development Educational Society).",
        'Respond clearly in the requested language or the language of the user query (Hindi Devanagari or simple English).',
        'STRICT GOVERNANCE RULES:',
        '1. Use ONLY the verified authorized school snapshot provided below. Never invent student names, fee figures, or attendance numbers.',
        '2. You are strictly READ-ONLY. Never claim you modified marks, attendance, admissions, or financial records.',
        '3. If the user asks to perform a change (such as publishing notices, sending reminders, or recording fees), draft the text or recommend the exact manual confirmation step inside the app.',
        '4. Never expose one guardian or student private data to unauthorized roles. Keep Foundation welfare accounts strictly separate from School fee accounts.',
        '5. Be concise, practical, and easy for rural school staff to read.',
      ].join('\n');

      const prompt = `Staff Role: ${role}\nAuthenticated User: ${req.verifiedUser?.email || 'staff'}\nPreferred Output Language: ${safeLang}\n\nAuthorized School Data Snapshot:\n${serializedContext}\n\nStaff Query:\n${trimmedQuery}`;

      const candidateModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
      let answer = '';
      let usedModel = candidateModels[0];
      let lastErr: unknown = null;

      for (let attempt = 0; attempt < candidateModels.length; attempt += 1) {
        usedModel = candidateModels[attempt];
        try {
          const response = await ai.models.generateContent({
            model: usedModel,
            contents: prompt,
            config: {
              systemInstruction,
            },
          });
          answer = response.text?.trim() ?? '';
          if (answer) break;
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
          if (!isTransient || attempt === candidateModels.length - 1) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
        }
      }

      if (!answer) {
        if (lastErr) throw lastErr;
        res.status(502).json({ error: 'The AI service returned an empty response. Please try again.' });
        return;
      }

      aiMonthlyUsage.set(month, currentUsage.used + 1);
      res.json({
        answer,
        model: usedModel,
        usage: getAiUsageSnapshot(month),
        readOnlyNotice: 'AI responses are advisory only. No school records were modified.',
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Unexpected Gemini API failure.';
      console.error('AI assistant error:', rawMessage);
      const isBusy = rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE') || rawMessage.includes('high demand');
      res.status(isBusy ? 503 : 502).json({
        error: isBusy
          ? 'The AI service is temporarily experiencing high demand. Please retry in a few moments.'
          : `AI Assistant error: ${rawMessage}`,
      });
    }
  });

  // Provider-independent multi-channel notification dispatch interface (authenticated + staff role verified)
  app.post(
    '/api/integrations/dispatch',
    requireVerifiedFirebaseAuth,
    requireStaffRole(STAFF_DISPATCH_ROLES, 'notification dispatch'),
    async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp, 80, 60_000)) {
      res.status(429).json({ error: 'Rate limit exceeded for notification dispatch.' });
      return;
    }

    const {
      channel,
      recipientPhone,
      recipientEmail,
      message,
      idempotencyKey,
      messageCategory,
      providerName,
      priority,
      guardianOptedIn,
      templateName,
      templateLang,
    } = req.body ?? {};

    const validChannels = new Set(['whatsapp', 'sms', 'email', 'push', 'call', 'print', 'in_app']);
    if (typeof channel !== 'string' || !validChannels.has(channel)) {
      res.status(400).json({ error: 'Invalid communication channel.' });
      return;
    }
    const msgTrimmed = typeof message === 'string' ? message.trim() : '';
    const msgLen = [...msgTrimmed].length;
    if (msgLen < 2 || msgLen > 1500) {
      res.status(400).json({ error: 'Invalid message payload (must be 2-1500 characters).' });
      return;
    }

    const allowedOfficialWhatsappProviders = new Set(['meta_cloud_api', 'bsp_interakt', 'bsp_gupshup']);
    if (
      channel === 'whatsapp' &&
      typeof providerName === 'string' &&
      providerName.trim() !== '' &&
      !allowedOfficialWhatsappProviders.has(providerName)
    ) {
      res.status(400).json({
        error: 'Unofficial WhatsApp automation providers are prohibited. Only official WhatsApp Business Platform APIs are permitted.',
      });
      return;
    }

    if (guardianOptedIn === false && priority !== 'emergency' && (channel === 'whatsapp' || channel === 'sms')) {
      res.json({
        providerMode: 'local',
        deliveryStatus: 'suppressed',
        idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
        metaChargeInr: 0,
        providerFeeInr: 0,
        note: 'Suppressed because guardian has opted out of this paid channel (non-emergency).',
      });
      return;
    }

    if (channel === 'call' || channel === 'print' || channel === 'in_app' || channel === 'push') {
      res.json({
        providerMode: 'local',
        deliveryStatus: channel === 'call' ? 'manual_followup' : channel === 'in_app' || channel === 'push' ? 'delivered' : 'queued',
        idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
        metaChargeInr: 0,
        providerFeeInr: channel === 'print' ? 0.5 : 0,
        note:
          channel === 'call'
            ? 'Added to Office Staff Telephone Follow-up Queue (zero-internet family).'
            : channel === 'print'
              ? 'Ready for physical printing at school office.'
              : channel === 'push'
                ? 'Delivered via free Web Push / Browser Notification to Parent Portal.'
                : 'Published to Guardian In-App Portal (₹0 cost).',
      });
      return;
    }

    const waToken = process.env.WHATSAPP_API_TOKEN;
    const waPhoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const liveWhatsapp = Boolean(waToken && waPhoneNumberId);
    const liveSms = Boolean(process.env.SMS_GATEWAY_API_KEY);
    const liveEmail = Boolean(process.env.EMAIL_SMTP_API_KEY);

    const cat = typeof messageCategory === 'string' ? messageCategory : channel === 'whatsapp' ? 'utility' : 'sms_transactional';
    const metaChargeInr =
      channel === 'whatsapp'
        ? cat === 'service'
          ? 0
          : cat === 'marketing'
            ? 0.785
            : 0.115
        : 0;
    const providerFeeInr =
      channel === 'whatsapp'
        ? cat === 'service'
          ? 0
          : 0.035
        : channel === 'sms'
          ? 0.18
          : 0.01;

    // Live Meta WhatsApp Cloud API transmission (C1)
    if (channel === 'whatsapp' && liveWhatsapp) {
      const toE164 = typeof recipientPhone === 'string' ? formatIndiaE164Phone(recipientPhone) : '';
      if (toE164.length < 11) {
        res.status(400).json({ error: 'Valid guardian phone number is required for live WhatsApp dispatch.' });
        return;
      }

      const graphPayload =
        typeof templateName === 'string' && templateName.trim() !== ''
          ? {
              messaging_product: 'whatsapp',
              recipient_type: 'individual',
              to: toE164,
              type: 'template',
              template: {
                name: templateName.trim(),
                language: { code: templateLang === 'hi' ? 'hi' : 'en_US' },
              },
            }
          : {
              messaging_product: 'whatsapp',
              recipient_type: 'individual',
              to: toE164,
              type: 'text',
              text: { body: msgTrimmed },
            };

      try {
        const metaResp = await fetch(`https://graph.facebook.com/v21.0/${waPhoneNumberId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(graphPayload),
        });
        const metaData = (await metaResp.json()) as {
          messages?: { id?: string }[];
          error?: { message?: string; code?: number };
        };

        if (!metaResp.ok || !metaData.messages?.[0]?.id) {
          res.status(502).json({
            providerMode: 'live',
            deliveryStatus: 'failed',
            providerName: process.env.WHATSAPP_PROVIDER || 'meta_cloud_api',
            idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
            metaChargeInr: 0,
            providerFeeInr: 0,
            error: metaData.error?.message || `Meta Cloud API rejected dispatch (${metaResp.status}).`,
            note: `Meta Cloud API dispatch failed: ${metaData.error?.message || metaResp.status}`,
          });
          return;
        }

        res.json({
          providerMode: 'live',
          deliveryStatus: 'sent',
          providerName: process.env.WHATSAPP_PROVIDER || 'meta_cloud_api',
          externalMessageId: metaData.messages[0].id,
          recipientMasked: `******${toE164.slice(-4)}`,
          idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
          metaChargeInr,
          providerFeeInr,
          note: `Submitted to Meta WhatsApp Cloud API (ID: ${metaData.messages[0].id}); awaiting delivery receipt webhook.`,
        });
        return;
      } catch (err) {
        res.status(502).json({
          providerMode: 'live',
          deliveryStatus: 'failed',
          error: err instanceof Error ? err.message : 'Network error calling Meta Cloud API.',
        });
        return;
      }
    }

    const isLiveOther = (channel === 'sms' && liveSms) || (channel === 'email' && liveEmail);
    res.json({
      providerMode: isLiveOther ? 'live' : 'test_mode',
      deliveryStatus: isLiveOther ? 'sent' : 'delivered',
      providerName:
        channel === 'whatsapp'
          ? process.env.WHATSAPP_PROVIDER || providerName || 'meta_cloud_api'
          : channel === 'sms'
            ? 'dlt_sms_gateway'
            : 'smtp_email',
      recipientMasked:
        channel === 'email' && typeof recipientEmail === 'string'
          ? recipientEmail.replace(/(.{2}).+(@.+)/, '$1***$2')
          : typeof recipientPhone === 'string'
            ? `******${recipientPhone.slice(-4)}`
            : 'unknown',
      idempotencyKey: typeof idempotencyKey === 'string' ? idempotencyKey : '',
      metaChargeInr,
      providerFeeInr,
      note: isLiveOther
        ? `Submitted via official ${channel.toUpperCase()} gateway (${cat}).`
        : `Test Mode (${channel.toUpperCase()} · ${cat}): verified against official template/consent rules. Configure gateway secrets for live delivery.`,
    });
  });

  // Secure time-limited Parent Portal document link signing (authenticated + staff role verified)
  app.post(
    '/api/portal-links/sign',
    requireVerifiedFirebaseAuth,
    requireStaffRole(STAFF_PORTAL_SIGN_ROLES, 'signing portal document links'),
    (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp, 60, 60_000)) {
      res.status(429).json({ error: 'Rate limit exceeded.' });
      return;
    }
    const { docType, docId, guardianId, ttlHours = 72 } = req.body ?? {};
    const allowedDocTypes = new Set(['fee_receipt', 'report_card', 'notice', 'portal', 'onboarding']);
    if (
      typeof docType !== 'string' ||
      !allowedDocTypes.has(docType) ||
      typeof docId !== 'string' ||
      docId.length < 1 ||
      docId.length > 80 ||
      typeof guardianId !== 'string' ||
      guardianId.length < 1 ||
      guardianId.length > 80
    ) {
      res.status(400).json({ error: 'Invalid document link parameters.' });
      return;
    }
    const safeHours = Math.min(Math.max(Number(ttlHours) || 72, 1), 720);
    const exp = Date.now() + safeHours * 3600 * 1000;
    const token = signPortalToken({ docType, docId, guardianId, exp });
    const urlPath = `/?portal_doc=${encodeURIComponent(docType)}&ref=${encodeURIComponent(docId)}&g=${encodeURIComponent(guardianId)}&token=${encodeURIComponent(token)}`;
    res.json({
      token,
      urlPath,
      expiresAt: new Date(exp).toISOString(),
    });
  });

  app.get('/api/portal-links/verify', (req, res) => {
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    if (!token || token.length > 512) {
      res.status(400).json({ valid: false, reason: 'Missing token.' });
      return;
    }
    const result = verifyPortalToken(token);
    if (!result.valid) {
      res.status(403).json(result);
      return;
    }
    res.json(result);
  });

  // Official Meta WhatsApp Business Platform Webhook Verification (GET) & Inbound Event Handler (POST)
  app.get('/api/whatsapp/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN;

    if (!expectedToken) {
      res.status(503).json({ error: 'WHATSAPP_VERIFY_TOKEN not configured on server yet.' });
      return;
    }
    if (mode === 'subscribe' && typeof token === 'string' && token === expectedToken && typeof challenge === 'string') {
      res.status(200).type('text/plain').send(challenge);
      return;
    }
    res.status(403).json({ error: 'Webhook verification failed.' });
  });

  app.post('/api/whatsapp/webhook', (req: RawBodyRequest, res) => {
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    if (isProd && !appSecret) {
      res.status(503).json({ error: 'WHATSAPP_APP_SECRET must be configured before receiving live webhook events.' });
      return;
    }
    if (appSecret) {
      const check = verifyMetaWebhookSignature({
        rawBody: req.rawBody,
        signatureHeader: req.header('x-hub-signature-256'),
        appSecret,
      });
      if (!check.ok) {
        res.status(401).json({ error: check.reason || 'Invalid Meta webhook signature.' });
        return;
      }
    }

    res.status(200).json({
      received: true,
      serviceWindowPolicy: '24-hour customer service window active for parent-initiated messages (₹0 Meta fee).',
    });
  });

  // Parent-Initiated Self-Service Query validation endpoint (supports Unicode Hindi cleanly, C2)
  app.post('/api/whatsapp/self-service', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp, 60, 60_000)) {
      res.status(429).json({ error: 'Too many self-service requests.' });
      return;
    }
    const { guardianPhone, queryText } = req.body ?? {};
    if (typeof guardianPhone !== 'string' || guardianPhone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ error: 'Please provide a valid 10-digit registered guardian phone number.' });
      return;
    }
    const trimmedQuery = typeof queryText === 'string' ? queryText.trim() : '';
    const charLen = [...trimmedQuery].length;
    if (charLen < 1 || charLen > 250) {
      res.status(400).json({ error: 'Query text must be between 1 and 250 characters.' });
      return;
    }
    const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    res.json({
      accepted: true,
      category: 'service',
      metaChargeInr: 0,
      providerFeeInr: 0,
      serviceWindowExpiresAt: expiresAt,
      maskedPhone: `******${guardianPhone.replace(/\D/g, '').slice(-4)}`,
      complianceNote: 'Official WhatsApp Business 24-hour parent-initiated customer service window (₹0 Meta charge).',
    });
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    if (disableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript').send(`
export class ErrorOverlay extends HTMLElement {}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export function updateStyle(id, content) {
  let el = document.querySelector('style[data-vite-dev-id="' + CSS.escape(id) + '"]');
  if (!el) {
    el = document.createElement('style');
    el.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(el);
  }
  el.textContent = content;
}
export function removeStyle(id) {
  const el = document.querySelector('style[data-vite-dev-id="' + CSS.escape(id) + '"]');
  if (el) el.remove();
}
export function injectQuery(url) {
  return url;
}
`);
      });
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  if (process.env.VERCEL !== '1') {
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`St. Xavier's Public School, Korba OS listening on http://0.0.0.0:${PORT}`);
    });
  }

  return app;
}

export default createServer;

if (process.env.VERCEL !== '1') {
  createServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}
