import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractSpreadsheetId,
  INTAKE_SHEET_HEADERS,
  inquiryReceiptToSheetRow,
  isHeaderRowEmpty,
  LINKED_INTAKE_SPREADSHEET_ID,
  quoteSheetTabName,
} from './google-sheets-intake.ts';
import type { InquiryReceipt } from './inquiry-store.ts';

test('extractSpreadsheetId parses full Google Sheets URLs and raw IDs cleanly', () => {
  const fullUrl =
    'https://docs.google.com/spreadsheets/d/1b65JaldUsGtWFcuLJEB-uZW9hT6NiSV87Fs6DDZiNMs/edit?usp=drivesdk';
  assert.equal(extractSpreadsheetId(fullUrl), LINKED_INTAKE_SPREADSHEET_ID);
  assert.equal(
    extractSpreadsheetId(LINKED_INTAKE_SPREADSHEET_ID),
    LINKED_INTAKE_SPREADSHEET_ID
  );
  assert.equal(extractSpreadsheetId('not valid id!'), null);
  assert.equal(extractSpreadsheetId(''), null);
});

test('quoteSheetTabName safely wraps and escapes tab names for A1 ranges', () => {
  assert.equal(quoteSheetTabName('Sheet1'), "'Sheet1'");
  assert.equal(quoteSheetTabName('Intake Log 2026'), "'Intake Log 2026'");
  assert.equal(quoteSheetTabName("Client's Leads"), "'Client''s Leads'");
});

test('isHeaderRowEmpty distinguishes empty sheets from populated headers', () => {
  assert.equal(isHeaderRowEmpty(undefined), true);
  assert.equal(isHeaderRowEmpty([]), true);
  assert.equal(isHeaderRowEmpty(['', '   ', null]), true);
  assert.equal(isHeaderRowEmpty(['Reference ID', 'Domain']), false);
});

test('inquiryReceiptToSheetRow maps mandate and offer receipts into aligned 11-column rows', () => {
  const mandateReceipt: InquiryReceipt = {
    referenceId: 'TDP-482190',
    type: 'mandate',
    domainName: 'ledger.com',
    contactName: 'Elena Vance',
    contactEmail: 'elena@meridian.vc',
    organization: 'Meridian Capital',
    mandateType: 'procurement',
    budgetRange: '$50,000 – $125,000',
    notes: 'Q1 launch target',
    status: 'Under NDA Review',
    createdAt: '2026-11-29T18:00:00.000Z',
    forwardedToWebhook: false,
  };

  const mandateRow = inquiryReceiptToSheetRow(mandateReceipt);
  assert.equal(mandateRow.length, INTAKE_SHEET_HEADERS.length);
  assert.deepEqual(mandateRow, [
    'TDP-482190',
    '2026-11-29T18:00:00.000Z',
    'Mandate Brief',
    'ledger.com',
    'procurement',
    '$50,000 – $125,000',
    'Under NDA Review',
    'Elena Vance',
    'elena@meridian.vc',
    'Meridian Capital',
    'Q1 launch target',
  ]);

  const offerReceipt: InquiryReceipt = {
    referenceId: 'TDP-903412',
    type: 'offer',
    domainName: 'clearing.com',
    contactName: 'Jordan Mercer',
    contactEmail: 'jordan@clearing.vc',
    offerAmountUsd: 340000,
    escrowBreakdown: {
      offerAmountUsd: 340000,
      escrowFeeUsd: 2450,
      buyerFeeUsd: 1225,
      sellerFeeUsd: 1225,
      buyerTotalUsd: 341225,
      sellerNetUsd: 338775,
      feeRateLabel: 'Standard Escrow.com tier',
    },
    status: 'Received',
    createdAt: '2026-11-29T18:05:00.000Z',
    forwardedToWebhook: false,
  };

  const offerRow = inquiryReceiptToSheetRow(offerReceipt);
  assert.equal(offerRow.length, INTAKE_SHEET_HEADERS.length);
  assert.equal(offerRow[2], 'Direct Offer');
  assert.equal(offerRow[4], 'split');
  assert.equal(offerRow[5], '340000');
});

test('createServiceAccountJwt signs a valid 3-part RS256 JWT assertion', async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const { createServiceAccountJwt, resolveLinkedSpreadsheetId } = await import(
    './google-sheets-sync.ts'
  );

  assert.equal(resolveLinkedSpreadsheetId(), LINKED_INTAKE_SPREADSHEET_ID);

  const { privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });

  const jwt = createServiceAccountJwt(
    {
      clientEmail: 'intake-bot@example.iam.gserviceaccount.com',
      privateKey,
      tokenUri: 'https://oauth2.googleapis.com/token',
    },
    1700000000
  );

  const parts = jwt.split('.');
  assert.equal(parts.length, 3);
  const payload = JSON.parse(
    Buffer.from(parts[1], 'base64url').toString('utf8')
  ) as { iss: string; scope: string; iat: number; exp: number };
  assert.equal(payload.iss, 'intake-bot@example.iam.gserviceaccount.com');
  assert.equal(payload.scope, 'https://www.googleapis.com/auth/spreadsheets');
  assert.equal(payload.exp - payload.iat, 3600);
});
