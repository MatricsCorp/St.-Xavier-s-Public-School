import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  resolvePortalLinkSecret,
  signPortalDocumentToken,
  verifyMetaWebhookSignature,
  verifyPortalDocumentToken,
} from './serverSecurity';

test('resolvePortalLinkSecret throws when PORTAL_LINK_SECRET is missing or short', () => {
  assert.throws(() => resolvePortalLinkSecret(undefined), /PORTAL_LINK_SECRET/);
  assert.throws(() => resolvePortalLinkSecret(''), /PORTAL_LINK_SECRET/);
  assert.throws(() => resolvePortalLinkSecret('short-key'), /PORTAL_LINK_SECRET/);
  assert.throws(() => resolvePortalLinkSecret('MY_PORTAL_LINK_SECRET_PLACEHOLDER'), /placeholder/i);
  assert.throws(() => resolvePortalLinkSecret('test-portal-secret-key-9876543210'), /placeholder/i);
  const valid = resolvePortalLinkSecret('a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6');
  assert.equal(valid.length, 32);
});

test('signPortalDocumentToken and verifyPortalDocumentToken reject tampering and expiry', () => {
  const secret = resolvePortalLinkSecret('campus-portal-signing-key-9876543210');
  const token = signPortalDocumentToken(secret, {
    docType: 'fee_receipt',
    docId: 'RCP-2026-001',
    guardianId: 'GRD-001',
    exp: 2000,
  });

  const ok = verifyPortalDocumentToken(secret, token, 1500);
  assert.equal(ok.valid, true);
  assert.equal(ok.payload?.docId, 'RCP-2026-001');

  const wrongSecret = verifyPortalDocumentToken('other-secret-key-0000000000000000', token, 1500);
  assert.equal(wrongSecret.valid, false);

  const expired = verifyPortalDocumentToken(secret, token, 2500);
  assert.equal(expired.valid, false);

  const onboardingToken = signPortalDocumentToken(secret, {
    docType: 'onboarding',
    docId: 'SXPS-2026-001',
    guardianId: 'GRD-001',
    exp: 2000,
  });
  const onboardingVerified = verifyPortalDocumentToken(secret, onboardingToken, 1500);
  assert.equal(onboardingVerified.valid, true);
  assert.equal(onboardingVerified.payload?.docType, 'onboarding');
  assert.equal(onboardingVerified.payload?.docId, 'SXPS-2026-001');
});

test('verifyMetaWebhookSignature validates against exact raw UTF-8 payload bytes', () => {
  const appSecret = 'meta_webhook_test_secret_123';
  // Raw body intentionally has custom whitespace + Unicode formatting that JSON.stringify would alter
  const rawPayloadString = '{\n  "object": "whatsapp_business_account",\n  "text": "नमस्ते — फीस रसीद"\n}';
  const rawBody = Buffer.from(rawPayloadString, 'utf8');
  const validSig = `sha256=${crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex')}`;

  assert.equal(
    verifyMetaWebhookSignature({ rawBody, signatureHeader: validSig, appSecret }).ok,
    true
  );

  // If someone computed HMAC using JSON.stringify(JSON.parse(raw)), it would NOT match rawBody!
  const reserialized = JSON.stringify(JSON.parse(rawPayloadString));
  assert.notEqual(reserialized, rawPayloadString);
  assert.equal(
    verifyMetaWebhookSignature({
      rawBody: Buffer.from(reserialized, 'utf8'),
      signatureHeader: validSig,
      appSecret,
    }).ok,
    false
  );

  assert.equal(
    verifyMetaWebhookSignature({
      rawBody,
      signatureHeader: 'sha256=' + '0'.repeat(64),
      appSecret,
    }).ok,
    false
  );
});
