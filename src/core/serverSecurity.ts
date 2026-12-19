import crypto from 'node:crypto';

export interface PortalTokenPayload {
  docType: string;
  docId: string;
  guardianId: string;
  exp: number;
}

const MIN_SECRET_LENGTH = 16;

export function resolvePortalLinkSecret(rawSecret: string | undefined): string {
  const trimmed = typeof rawSecret === 'string' ? rawSecret.trim() : '';
  if (!trimmed || trimmed.length < MIN_SECRET_LENGTH) {
    throw new Error(
      'PORTAL_LINK_SECRET environment variable must be set to a random secret (minimum 16 characters). Refusing to start.'
    );
  }
  if (/^(change_me|my_|replace_|secret|test|default)/i.test(trimmed)) {
    throw new Error(
      'PORTAL_LINK_SECRET must not use a placeholder value. Refusing to start.'
    );
  }
  return trimmed;
}

export function signPortalDocumentToken(secret: string, payload: PortalTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyPortalDocumentToken(
  secret: string,
  token: string,
  nowMs = Date.now()
): {
  valid: boolean;
  payload?: PortalTokenPayload;
  reason?: string;
} {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false, reason: 'Malformed token.' };
  const [encoded, providedSig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'Invalid signature.' };
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as PortalTokenPayload;
    if (!parsed.exp || nowMs > parsed.exp) {
      return { valid: false, reason: 'Link has expired.' };
    }
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, reason: 'Corrupted payload.' };
  }
}

export function verifyMetaWebhookSignature(params: {
  rawBody: Buffer | string | undefined;
  signatureHeader: string | undefined;
  appSecret: string;
}): { ok: boolean; reason?: string } {
  const { rawBody, signatureHeader, appSecret } = params;
  if (!appSecret) {
    return { ok: false, reason: 'Webhook app secret is not configured.' };
  }
  if (!rawBody || (typeof rawBody === 'string' ? rawBody.length === 0 : rawBody.byteLength === 0)) {
    return { ok: false, reason: 'Missing raw request body bytes.' };
  }
  const sig = typeof signatureHeader === 'string' ? signatureHeader.trim() : '';
  if (!sig.startsWith('sha256=')) {
    return { ok: false, reason: 'Missing or invalid x-hub-signature-256 header.' };
  }
  const expected = `sha256=${crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex')}`;
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: 'Signature mismatch.' };
  }
  return { ok: true };
}

export const STAFF_AI_ROLES = new Set([
  'super_admin',
  'principal',
  'school_admin',
  'accountant',
  'teacher',
  'class_teacher',
  'office_staff',
]);

export const STAFF_DISPATCH_ROLES = new Set([
  'super_admin',
  'principal',
  'school_admin',
  'accountant',
  'teacher',
  'class_teacher',
  'office_staff',
]);

export const STAFF_PORTAL_SIGN_ROLES = new Set([
  'super_admin',
  'principal',
  'school_admin',
  'accountant',
  'teacher',
  'class_teacher',
  'office_staff',
]);

export function matchesVerifiedPortalLinkPayload(
  response: {
    valid?: boolean;
    payload?: {
      docType?: string;
      docId?: string;
      guardianId?: string;
    };
  },
  expected: {
    docType: string;
    refId: string;
    guardianId?: string | null;
  }
): boolean {
  if (!response?.valid || !response.payload) return false;
  if (response.payload.docType !== expected.docType) return false;
  if (response.payload.docId !== expected.refId) return false;
  if (expected.guardianId && response.payload.guardianId !== expected.guardianId) {
    return false;
  }
  return true;
}

export function isRoleAuthorized(
  role: string | null | undefined,
  active: boolean | undefined,
  allowlist: ReadonlySet<string>
): boolean {
  if (active === false || !role) return false;
  return allowlist.has(role);
}

