import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClientReceiptEmailPayload,
  buildDeskAlertEmailPayload,
  escapeHtml,
  getResendConfig,
  isRetryableResendStatus,
  sendInquiryEmails,
  sendWithRetry,
  type ResendEmailConfig,
} from './resend-email.ts';
import type { InquiryReceipt } from './inquiry-store.ts';

const SAMPLE_OFFER_RECEIPT: InquiryReceipt = {
  referenceId: 'TDP-482910',
  type: 'offer',
  domainName: 'clearing.com',
  contactName: 'Jordan Mercer',
  contactEmail: 'jordan@clearing.example',
  organization: 'Mercer Capital',
  offerAmountUsd: 185000,
  notes: 'Ready for immediate Escrow.com funding.',
  status: 'Received',
  createdAt: '2026-12-01T18:00:00.000Z',
  forwardedToWebhook: false,
};

const SAMPLE_CONFIG: ResendEmailConfig = {
  apiKey: 're_test_placeholder',
  configured: true,
  fromEmail: 'thedomain.pro Desk <desk@mail.thedomain.pro>',
  replyToEmail: 'desk@thedomain.pro',
  deskAlertEmail: 'mail.liamclague@gmail.com',
  receiptTemplateId: '',
  alertTemplateId: '',
};

test('escapeHtml neutralizes HTML injection characters', () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
  );
});

test('getResendConfig applies domain defaults and reads env overrides', () => {
  const emptyCfg = getResendConfig({} as NodeJS.ProcessEnv);
  assert.equal(emptyCfg.configured, false);
  assert.equal(emptyCfg.fromEmail, 'thedomain.pro Desk <desk@mail.thedomain.pro>');
  assert.equal(emptyCfg.replyToEmail, 'desk@thedomain.pro');
  assert.equal(emptyCfg.deskAlertEmail, 'mail.liamclague@gmail.com');

  const customCfg = getResendConfig({
    RESEND_API_KEY: '  re_dummy_key  ',
    RESEND_FROM_EMAIL: 'Desk <desk@mail.thedomain.pro>',
    RESEND_REPLY_TO_EMAIL: 'broker@thedomain.pro',
    RESEND_DESK_EMAIL: 'alerts@thedomain.pro',
    RESEND_RECEIPT_TEMPLATE_ID: 'tmpl_receipt_1',
    RESEND_ALERT_TEMPLATE_ID: 'tmpl_alert_1',
  } as unknown as NodeJS.ProcessEnv);

  assert.equal(customCfg.configured, true);
  assert.equal(customCfg.apiKey, 're_dummy_key');
  assert.equal(customCfg.fromEmail, 'Desk <desk@mail.thedomain.pro>');
  assert.equal(customCfg.replyToEmail, 'broker@thedomain.pro');
  assert.equal(customCfg.deskAlertEmail, 'alerts@thedomain.pro');
  assert.equal(customCfg.receiptTemplateId, 'tmpl_receipt_1');
  assert.equal(customCfg.alertTemplateId, 'tmpl_alert_1');
});

test('client receipt and desk alert payloads escape HTML and use safe routing', () => {
  const xssReceipt: InquiryReceipt = {
    ...SAMPLE_OFFER_RECEIPT,
    contactName: '<img src=x onerror=alert(1)>',
    organization: 'Evil & "Co"',
    notes: '<b>bold</b> & script',
  };

  const receiptPayload = buildClientReceiptEmailPayload(xssReceipt, SAMPLE_CONFIG);
  assert.equal(receiptPayload.from, SAMPLE_CONFIG.fromEmail);
  assert.deepEqual(receiptPayload.to, [xssReceipt.contactEmail]);
  assert.equal(receiptPayload.replyTo, SAMPLE_CONFIG.replyToEmail);
  assert.ok('html' in receiptPayload && typeof receiptPayload.html === 'string');
  assert.equal(receiptPayload.html.includes('<img src=x'), false);
  assert.equal(receiptPayload.html.includes('&lt;img src=x onerror=alert(1)&gt;'), true);
  assert.equal(receiptPayload.html.includes('&lt;b&gt;bold&lt;/b&gt; &amp; script'), true);
  assert.ok('text' in receiptPayload && typeof receiptPayload.text === 'string');

  const alertPayload = buildDeskAlertEmailPayload(xssReceipt, SAMPLE_CONFIG);
  assert.equal(alertPayload.from, SAMPLE_CONFIG.fromEmail);
  assert.deepEqual(alertPayload.to, [SAMPLE_CONFIG.deskAlertEmail]);
  assert.equal(alertPayload.replyTo, xssReceipt.contactEmail);
  assert.ok('html' in alertPayload && typeof alertPayload.html === 'string');
  assert.equal(alertPayload.html.includes('Evil &amp; &quot;Co&quot;'), true);
});

test('template IDs switch email payloads to Resend template mode without html/text', () => {
  const templateCfg: ResendEmailConfig = {
    ...SAMPLE_CONFIG,
    receiptTemplateId: 'tmpl_receipt_abc',
    alertTemplateId: 'tmpl_alert_xyz',
  };

  const mandateReceipt: InquiryReceipt = {
    referenceId: 'TDP-900111',
    type: 'mandate',
    domainName: 'vault.com',
    contactName: 'Elena Vance',
    contactEmail: 'elena@meridian.vc',
    organization: 'Meridian Partners',
    mandateType: 'procurement',
    budgetRange: '$100,000 - $250,000',
    status: 'Under NDA Review',
    createdAt: '2026-12-01T18:10:00.000Z',
    forwardedToWebhook: false,
  };

  const receiptPayload = buildClientReceiptEmailPayload(mandateReceipt, templateCfg);
  assert.equal('html' in receiptPayload, false);
  assert.equal('text' in receiptPayload, false);
  assert.equal(receiptPayload.template?.id, 'tmpl_receipt_abc');
  assert.equal(receiptPayload.template?.variables?.REFERENCE_ID, 'TDP-900111');
  assert.equal(receiptPayload.template?.variables?.DOMAIN_NAME, 'vault.com');

  const alertPayload = buildDeskAlertEmailPayload(mandateReceipt, templateCfg);
  assert.equal('html' in alertPayload, false);
  assert.equal(alertPayload.template?.id, 'tmpl_alert_xyz');
  assert.equal(alertPayload.template?.variables?.CONTACT_EMAIL, 'elena@meridian.vc');
  assert.equal(alertPayload.template?.variables?.ORGANIZATION, 'Meridian Partners');
});

test('isRetryableResendStatus and sendWithRetry distinguish transient and permanent failures', async () => {
  assert.equal(isRetryableResendStatus(null), true);
  assert.equal(isRetryableResendStatus(429), true);
  assert.equal(isRetryableResendStatus(500), true);
  assert.equal(isRetryableResendStatus(503), true);
  assert.equal(isRetryableResendStatus(400), false);
  assert.equal(isRetryableResendStatus(401), false);
  assert.equal(isRetryableResendStatus(422), false);

  let transientCalls = 0;
  const retrySuccess = await sendWithRetry(
    async () => {
      transientCalls += 1;
      if (transientCalls < 3) {
        return {
          data: null,
          error: { statusCode: 429, name: 'rate_limit_exceeded', message: 'Slow down' },
        };
      }
      return { data: { id: 'email_retry_ok' }, error: null };
    },
    3,
    async () => {}
  );
  assert.equal(transientCalls, 3);
  assert.equal(retrySuccess.data?.id, 'email_retry_ok');

  let permCalls = 0;
  const permFailure = await sendWithRetry(
    async () => {
      permCalls += 1;
      return {
        data: null,
        error: { statusCode: 422, name: 'validation_error', message: 'Invalid domain' },
      };
    },
    3,
    async () => {}
  );
  assert.equal(permCalls, 1);
  assert.equal(permFailure.error?.statusCode, 422);

  let throwCalls = 0;
  const throwFailure = await sendWithRetry(
    async () => {
      throwCalls += 1;
      throw new Error('ECONNRESET');
    },
    2,
    async () => {}
  );
  assert.equal(throwCalls, 2);
  assert.equal(throwFailure.error?.name, 'network_error');
});

test('sendInquiryEmails gracefully no-ops when RESEND_API_KEY is unset', async () => {
  const prevKey = process.env.RESEND_API_KEY;
  try {
    delete process.env.RESEND_API_KEY;
    const outcome = await sendInquiryEmails(SAMPLE_OFFER_RECEIPT);
    assert.deepEqual(outcome, {
      configured: false,
      receiptSent: false,
      alertSent: false,
    });
  } finally {
    if (prevKey === undefined) {
      delete process.env.RESEND_API_KEY;
    } else {
      process.env.RESEND_API_KEY = prevKey;
    }
  }
});
