import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkRateLimit,
  clampCleanText,
  isAllowedGoogleTokenUri,
  isSafeExternalHttpsUrl,
  isValidGaMeasurementId,
  isValidGtmId,
  neutralizeSpreadsheetFormula,
  resetRateLimiterForTests,
  safeJsonLdStringify,
} from './security.ts';
import {
  isAuthorizedAdminBearer,
  timingSafeEqualString,
} from './server-security.ts';
import { inquiryReceiptToSheetRow } from './google-sheets-intake.ts';
import { validateMandateInput, validateOfferInput } from './domain-catalog.ts';
import type { InquiryReceipt } from './inquiry-store.ts';

test('safeJsonLdStringify escapes HTML script break-out characters while remaining valid JSON', () => {
  const payload = {
    name: 'test</script><script>alert(1)</script>',
    note: 'A & B > C',
  };
  const serialized = safeJsonLdStringify(payload);
  assert.equal(serialized.includes('</script>'), false);
  assert.equal(serialized.includes('<'), false);
  assert.equal(serialized.includes('>'), false);
  assert.equal(serialized.includes('&'), false);
  assert.deepEqual(JSON.parse(serialized), payload);
});

test('neutralizeSpreadsheetFormula escapes formula prefixes without mutating safe brokerage data', () => {
  assert.equal(neutralizeSpreadsheetFormula('=CMD|"/C calc"!A0'), "'=CMD|\"/C calc\"!A0");
  assert.equal(neutralizeSpreadsheetFormula('  +SUM(1,2)'), "'  +SUM(1,2)");
  assert.equal(neutralizeSpreadsheetFormula('-2+3'), "'-2+3");
  assert.equal(neutralizeSpreadsheetFormula('@SUM(A1:A5)'), "'@SUM(A1:A5)");
  assert.equal(neutralizeSpreadsheetFormula('\t=IMPORTXML(...)'), "'\t=IMPORTXML(...)");

  assert.equal(neutralizeSpreadsheetFormula('ledger.com'), 'ledger.com');
  assert.equal(neutralizeSpreadsheetFormula('elena@meridian.vc'), 'elena@meridian.vc');
  assert.equal(neutralizeSpreadsheetFormula('$50,000 – $125,000'), '$50,000 – $125,000');

  const maliciousReceipt: InquiryReceipt = {
    referenceId: 'TDP-100001',
    type: 'mandate',
    domainName: '=HYPERLINK("https://evil.test","click")',
    contactName: '+EvilBot',
    contactEmail: 'bot@example.com',
    organization: '  @IMPORTHTML()',
    mandateType: 'procurement',
    budgetRange: '$50,000 – $125,000',
    notes: 'Clean\x00note',
    status: 'Under NDA Review',
    createdAt: '2026-11-30T12:00:00.000Z',
    forwardedToWebhook: false,
  };
  const row = inquiryReceiptToSheetRow(maliciousReceipt);
  assert.equal(row[3], '\'=HYPERLINK("https://evil.test","click")');
  assert.equal(row[7], "'+EvilBot");
  assert.equal(row[9], "'  @IMPORTHTML()");
  assert.equal(row[10], 'Cleannote');
});

test('analytics tag ID validators enforce strict GA4 and GTM formats', () => {
  assert.equal(isValidGaMeasurementId('G-1A2B3C4D5E'), true);
  assert.equal(isValidGtmId('GTM-AB12CD3'), true);

  assert.equal(isValidGaMeasurementId("G-123');alert(1);//"), false);
  assert.equal(isValidGtmId('GTM-123<script>'), false);
  assert.equal(isValidGaMeasurementId('UA-12345-1'), false);
});

test('SSRF guards reject private, loopback, metadata, non-HTTPS, and untrusted token URIs', () => {
  assert.equal(isSafeExternalHttpsUrl('https://hook.thedomain.pro/intake'), true);
  assert.equal(isSafeExternalHttpsUrl('http://hook.thedomain.pro/intake'), false);
  assert.equal(isSafeExternalHttpsUrl('https://localhost/wp-json'), false);
  assert.equal(isSafeExternalHttpsUrl('https://127.0.0.1/admin'), false);
  assert.equal(isSafeExternalHttpsUrl('https://169.254.169.254/latest/meta-data'), false);
  assert.equal(isSafeExternalHttpsUrl('https://metadata.google.internal/computeMetadata/v1/'), false);
  assert.equal(isSafeExternalHttpsUrl('https://10.0.0.5/internal'), false);
  assert.equal(isSafeExternalHttpsUrl('https://192.168.1.10/cms'), false);
  assert.equal(isSafeExternalHttpsUrl('https://[::1]/local'), false);
  assert.equal(isSafeExternalHttpsUrl('https://user:secret@example.com/hook'), false);

  assert.equal(isAllowedGoogleTokenUri('https://oauth2.googleapis.com/token'), true);
  assert.equal(isAllowedGoogleTokenUri('https://accounts.google.com/o/oauth2/token'), true);
  assert.equal(isAllowedGoogleTokenUri('https://evil.example.com/token'), false);
  assert.equal(isAllowedGoogleTokenUri('http://oauth2.googleapis.com/token'), false);
});

test('admin bearer verification fails closed when unset/short and compares in constant time', () => {
  const prevToken = process.env.ADMIN_DESK_TOKEN;
  try {
    assert.equal(timingSafeEqualString('alpha-secret-token', 'alpha-secret-token'), true);
    assert.equal(timingSafeEqualString('alpha-secret-token', 'short'), false);

    delete process.env.ADMIN_DESK_TOKEN;
    assert.equal(isAuthorizedAdminBearer('Bearer anything-at-all'), false);

    process.env.ADMIN_DESK_TOKEN = 'too-short';
    assert.equal(isAuthorizedAdminBearer('Bearer too-short'), false);

    process.env.ADMIN_DESK_TOKEN = 'desk-admin-secret-token-2026';
    assert.equal(isAuthorizedAdminBearer('Bearer wrong-token'), false);
    assert.equal(isAuthorizedAdminBearer('Basic desk-admin-secret-token-2026'), false);
    assert.equal(isAuthorizedAdminBearer('Bearer desk-admin-secret-token-2026'), true);
  } finally {
    if (prevToken === undefined) {
      delete process.env.ADMIN_DESK_TOKEN;
    } else {
      process.env.ADMIN_DESK_TOKEN = prevToken;
    }
  }
});

test('checkRateLimit enforces max requests per window and recovers after window expiry', () => {
  resetRateLimiterForTests();
  const baseTime = 1_700_000_000_000;

  for (let i = 0; i < 3; i += 1) {
    const res = checkRateLimit('test:ip1', 3, 60_000, baseTime + i * 100);
    assert.equal(res.allowed, true);
  }

  const blocked = checkRateLimit('test:ip1', 3, 60_000, baseTime + 500);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 59);

  const recovered = checkRateLimit('test:ip1', 3, 60_000, baseTime + 61_000);
  assert.equal(recovered.allowed, true);
});

test('input validation rejects control chars, oversized text, and out-of-range offers', () => {
  assert.equal(clampCleanText('hello\x00world   ', 8), 'hellowor');

  const hugeOffer = validateOfferInput({
    domainName: 'clearing.com',
    offerAmountUsd: 999_999_999,
    buyerName: 'Jordan Mercer',
    buyerEmail: 'jordan@clearing.com',
  });
  assert.equal(hugeOffer.valid, false);
  assert.ok(hugeOffer.errors.offerAmountUsd);

  const longNotesMandate = validateMandateInput({
    mandateType: 'procurement',
    targetDomain: 'ledger.com',
    budgetRange: '$50,000 – $125,000',
    contactName: 'Elena Vance',
    contactEmail: 'elena@meridian.vc',
    confidentialNotes: 'x'.repeat(1001),
  });
  assert.equal(longNotesMandate.valid, false);
  assert.ok(longNotesMandate.errors.confidentialNotes);
});
