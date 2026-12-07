# Security Summary

A full-stack security review and hardening pass was carried out across the **thedomain.pro** application routes, intake APIs, external integrations, HTTP response headers, and structured data output.

### Highest-Impact Issues Found & Fixed

- **High — Unauthenticated exposure of confidential inquiry and NDA mandate logs (`GET /api/inquiries`)**: Any visitor could query recent buyer offers and NDA acquisition targets, including masked contact emails and timestamps. The listing endpoint now fails closed unless an authorized `Authorization: Bearer` token matching `ADMIN_DESK_TOKEN` is supplied, while form submissions (`POST /api/inquiries`) continue to operate smoothly for prospective clients.
- **High — Spreadsheet formula execution risk in intake sync (`lib/google-sheets-intake.ts`, `lib/google-sheets-sync.ts`)**: Submitted form text was previously sent to Google Sheets using `USER_ENTERED` parsing without prefix escaping, which could allow text beginning with `=`, `+`, `-`, or `@` to be evaluated as a spreadsheet formula. All row fields are now sanitized against formula prefixes, control characters are stripped, and sheet appends use literal `RAW` mode.
- **High — Missing abuse throttling, payload limits, and outbound SSRF protections (`app/api/inquiries/route.ts`, `lib/google-sheets-sync.ts`, `lib/hostinger-headless.ts`)**:
  - Added per-IP sliding-window rate limiting (`10` submissions/minute on inquiries; `60` requests/minute on catalog reads), strict `16 KB` raw JSON size caps, `Content-Type` enforcement, hidden anti-bot honeypot screening, and bounded field lengths/numeric limits.
  - Added external HTTPS validation (`isSafeExternalHttpsUrl` and `isAllowedGoogleTokenUri`) blocking loopback, private network, and cloud metadata endpoints (`127.0.0.1`, `10.x`, `169.254.169.254`, `localhost`) and disabling automatic redirects on outbound webhooks and OAuth token exchanges.
- **Medium — Unescaped JSON-LD script blocks & permissive analytics ID check (`lib/seo-config.ts`, `lib/analytics.ts`, SSR routes)**:
  - Replaced raw `JSON.stringify` inside inline Schema.org script tags across all seven server-rendered pages with `safeJsonLdStringify()`, escaping `<`, `>`, `&`, and Unicode line separators to block inline script breakouts.
  - Tightened `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_GTM_ID` validation from prefix matching to strict regular-expression allowlists.
- **Medium — Infrastructure ID disclosure (`GET /api/health`) and missing HTTP security headers (`next.config.ts`)**:
  - Public `/api/health` now returns minimal liveness status (`{ status: 'ok', catalogCount, checkedAt }`) without leaking the linked Google Spreadsheet ID or webhook/CMS configuration flags unless authenticated as an administrator.
  - Disabled `X-Powered-By`, removed the unused `picsum.photos` image remote pattern, and enforced `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Cross-Origin-Opener-Policy`.
- **Low — Predictable reference IDs and unvalidated catalog enum parameters (`lib/inquiry-store.ts`, `app/api/domains/route.ts`)**: Replaced `Math.random()` reference numbers with `crypto.randomInt()` and enforced strict parameter allowlists on `GET /api/domains`.

---

## PoC Verification

### 1. Confidential Inquiry Log Authorization (`GET /api/inquiries`)
1. Send an unauthenticated request to `GET /api/inquiries` (with `ADMIN_DESK_TOKEN` unset or without a valid `Authorization: Bearer` header).
2. **Expected & Verified Result**: The endpoint immediately denies access with HTTP `401 Unauthorized` and `Cache-Control: no-store, max-age=0` without returning any domain targets or email metadata.

### 2. Google Sheets Formula Injection Defense (`lib/google-sheets-intake.ts`)
1. Construct an inquiry receipt containing formula payloads such as `=HYPERLINK("https://evil.test","click")` in `domainName`, `+EvilBot` in `contactName`, and `  @IMPORTHTML()` in `organization`.
2. Pass the receipt through `inquiryReceiptToSheetRow()` and verify unit assertions in `lib/security.test.ts` plus literal `valueInputOption=RAW` in `lib/google-sheets-sync.ts`.
3. **Expected & Verified Result**: Every formula-prefixed cell is prefixed with a single-quote literal marker (`'=HYPERLINK(...)`, `'+EvilBot`, `'  @IMPORTHTML()`) while safe values (`clearing.com`, `$50,000 – $125,000`) remain unaltered.

### 3. Request Payload Bounds, Honeypot & Rate Limiting (`POST /api/inquiries`)
1. Send a malformed or oversized JSON payload (`> 16 KB`) or populate the hidden `website` honeypot field to `POST /api/inquiries`.
2. Send more than `10` requests within a `60`-second window from the same IP address.
3. **Expected & Verified Result**:
   - Oversized requests are rejected with HTTP `413`.
   - Populated honeypot or invalid field lengths/amounts (such as offers above `$50,000,000` or notes over `1,000` chars) return HTTP `400`.
   - Burst requests past the threshold return HTTP `429` with `Retry-After` and `X-RateLimit-Remaining: 0` headers.

### 4. JSON-LD Script Breakout Escaping (`safeJsonLdStringify`)
1. Pass an object containing `</script><script>alert(1)</script>` and `& >` characters into `safeJsonLdStringify()`.
2. **Expected & Verified Result**: All `<`, `>`, and `&` characters are encoded as `\u003c`, `\u003e`, and `\u0026`, preventing premature `<script>` closure while still deserializing cleanly via `JSON.parse()`.

### 5. Outbound SSRF & Public Health Data Minimization
1. Test internal/private URLs (`https://169.254.169.254/latest/meta-data`, `https://127.0.0.1/admin`, `https://localhost/wp-json`, `https://evil.example.com/token`) through `isSafeExternalHttpsUrl()` and `isAllowedGoogleTokenUri()`, and fetch `GET /api/health` without credentials.
2. **Expected & Verified Result**: All private, loopback, metadata, non-HTTPS, and untrusted token URLs are blocked; public `GET /api/health` exposes only `{ status: 'ok', catalogCount, checkedAt }` and withholds internal spreadsheet IDs and webhook configuration flags.

### 6. Live Server Headers & Browser Integrity
1. Inspect live HTTP response headers on `http://localhost:3000/` and `http://localhost:3000/services` and run headless browser checks across home, domain dossier modal/page, seller mandate page, and cookie consent flows.
2. **Expected & Verified Result**: `X-Powered-By` is absent, all baseline security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`) are present, zero console/CSP errors occur, and legitimate buyer/mandate/seller forms submit cleanly with HTTP `201`.
