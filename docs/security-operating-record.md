# thedomain.pro — Persistent Security, Sanitisation & Continuous Protection Record

## 1. Scope & Evidence Basis
This operating record covers the **thedomain.pro** Next.js (`15.4.9`) codebase, API handlers, client components, intake integrations, dependency manifest, and HTTP header configuration.

Controls inside this repository are verified directly by inspection, automated tests, and runtime execution. External production infrastructure controls (registrar locks, DNSSEC, CDN/WAF, TLS termination certificates, hosting OS/SSH hardening, and live secret stores) lie outside the application workspace and are explicitly flagged as external owner responsibilities in Section 7.

---

## 2. Phase 1 — System & Asset Discovery

| Layer | Verified Assets & Files | Data Sensitivity |
| :--- | :--- | :--- |
| **Web Application (SSR / App Router)** | `app/page.tsx`, `app/services/page.tsx`, `app/sell-domains/page.tsx`, `app/domains/[slug]/page.tsx`, `app/guides/page.tsx`, `app/guides/[slug]/page.tsx`, `app/privacy/page.tsx`, `app/robots.ts`, `app/sitemap.ts` | Public commercial catalog + editorial guides; embeds JSON-LD metadata |
| **API Surface** | `POST/GET /api/inquiries`, `GET /api/domains`, `GET /api/health` | **High**: confidential NDA acquisition briefs, buyer emails, commercial offers |
| **Integrations** | `lib/google-sheets-sync.ts`, `lib/google-sheets-intake.ts`, `lib/hostinger-headless.ts`, `components/ConsentAndAnalytics.tsx` | Server-side Google Service Account JWT / Apps Script webhook, optional Hostinger WordPress REST API, consent-gated GA4/GTM |
| **Client State** | `td_consent_v2` (`localStorage`), `td_consent` (`SameSite=Lax` cookie) | Low (non-auth privacy preference only; zero PII or tokens stored client-side) |
| **Server-Only Secrets** | `GEMINI_API_KEY`, `ADMIN_DESK_TOKEN`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SHEETS_WEBHOOK_URL`, `HOSTINGER_WEBHOOK_URL` | Private environment variables never prefixed with `NEXT_PUBLIC_` |

---

## 3. Phases 2 & 3 — Baseline Vulnerability & Risk Register

| ID | Category | Finding Description | Severity | Remediation Implemented | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Broken Access Control (ASVS V4) | `GET /api/inquiries` exposed recent inquiry domain targets, statuses, timestamps, and masked emails without auth. | **High** | Constant-time Bearer token check via `isAuthorizedAdminBearer()` against `ADMIN_DESK_TOKEN` (fail-closed) + `Cache-Control: no-store`. | **Resolved** |
| **SEC-02** | Injection / Spreadsheet Formulas (ASVS V5) | `inquiryReceiptToSheetRow` wrote unescaped user strings via `USER_ENTERED` to Google Sheets. | **High** | `neutralizeSpreadsheetFormula()` escapes `=`, `+`, `-`, `@`, `\t`, `\r` prefixes; `appendViaServiceAccount` switched to `valueInputOption=RAW`. | **Resolved** |
| **SEC-03** | Abuse / DoS & Weak Input Bounds (ASVS V5 / V13) | `POST /api/inquiries` lacked request byte cap, per-IP rate limiting, offer upper bound, max text lengths, and bot screening. | **High** | Added `16 KB` body limit (`413`), `10/min` IP rate limit (`429` + `Retry-After`), `Content-Type: application/json` check (`415`), `$50M` offer ceiling, field bounds, and hidden `website` honeypot. | **Resolved** |
| **SEC-04** | SSRF & External Trust Boundary (ASVS V12) | Outbound fetches (`token_uri`, `GOOGLE_SHEETS_WEBHOOK_URL`, `HOSTINGER_HEADLESS_API_URL`, `HOSTINGER_WEBHOOK_URL`) lacked host/IP validation and redirect blocking. | **High** | `isAllowedGoogleTokenUri()` and `isSafeExternalHttpsUrl()` reject non-HTTPS, credentials, localhost, private RFC1918/ULA, and link-local metadata IPs (`169.254.169.254`), with `redirect: 'error'`. | **Resolved** |
| **SEC-05** | XSS / Inline Script Breakout (ASVS V5) | Raw `JSON.stringify()` in `<script type="application/ld+json">` across 7 pages + loose `startsWith()` check on GA/GTM IDs. | **Medium** | `safeJsonLdStringify()` escapes `<`, `>`, `&`, `\u2028`, `\u2029`; strict GA4 (`/^G-[A-Z0-9]{4,20}$/`) & GTM (`/^GTM-[A-Z0-9]{4,20}$/`) regexes in `lib/analytics.ts`. | **Resolved** |
| **SEC-06** | Information Disclosure (ASVS V14) | `GET /api/health` leaked `googleSheetsSpreadsheetId`, `googleSheetsMode`, and CMS/webhook setup booleans; `X-Powered-By: Next.js` enabled; unused `picsum.photos` image remotePattern. | **Medium** | Public `/api/health` stripped to `{ status, catalogCount, checkedAt }`; `poweredByHeader: false`; removed `picsum.photos` pattern; full diagnostics restricted to admin Bearer auth. | **Resolved** |
| **SEC-07** | Missing Security Headers (ASVS V14) | App served responses without baseline CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, or COOP. | **Medium** | Added full security header suite in `next.config.ts` (`unsafe-eval` disabled in production, `object-src 'none'`, `frame-ancestors` scoped to self & preview host). | **Resolved** |
| **SEC-08** | Weak PRNG / Parameter Hygiene | Inquiry reference IDs used `Math.random()`; `/api/domains` accepted unvalidated filter/sort enums and unbounded `search`. | **Low** | Switched `generateReferenceId()` to `crypto.randomInt()`; added strict allowlist checks (`400` on unknown params), `120`-char search cap, and `60/min` read rate limiting. | **Resolved** |

---

## 4. Dependency & Supply-Chain Audit (`bun audit`)

Running `bun audit` against `bun.lock` reported **11 advisories (3 high, 7 moderate, 1 low)** concentrated in two areas:
1. **Unused Firebase packages in `package.json` (`firebase@13.4.0`, `firebase-tools@15.0.0`)**: Source-tree search across `app/`, `components/`, and `lib/` confirmed zero imports of `firebase` or `firebase-tools` (Google authentication was previously removed per owner request). These packages account for `@grpc/grpc-js` (high), `@opentelemetry/core` (moderate), `glob` (moderate), `minimatch` (moderate), and `uuid` (moderate). **Action**: Safe to uninstall `firebase` and `firebase-tools` cleanly in production repository cleanup if Firestore/Firebase hosting is no longer used.
2. **Build-time CSS / ESLint dev tooling (`postcss@8.5.34` via `@tailwindcss/postcss`, `postcss@8.4.31` nested inside `next@15.4.9`, `postcss-selector-parser@6.0.10`, `minimatch` inside `eslint`)**: CSS is statically compiled at build time rather than parsing untrusted runtime stylesheets, mitigating runtime exposure. Keep `next`, `@tailwindcss/postcss`, and `eslint` patched via scheduled monthly dependency maintenance.

---

## 5. Phase 5 — Verification Evidence Summary

1. **Automated Security & Regression Unit Suite (`npx --yes tsx --test lib/*.test.ts`)**: Covers catalog logic, SEO/Consent Mode v2 compliance, Google Sheets row formatting, JSON-LD XSS escaping, spreadsheet formula neutralization, GA/GTM regex validation, SSRF IP/URI blocking, constant-time bearer auth, rate limiting, and field length/numeric bounds.
2. **Static Build & Lint Verification**: `next build` (`compile_applet`) and `eslint .` (`lint_applet`) confirm zero TypeScript, bundle, or React lint errors.
3. **Live Runtime HTTP & Browser Verification (`http://localhost:3000`)**:
   - Verified HTTP response headers on document & API endpoints (`X-Powered-By` stripped; `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `Cache-Control: no-store`).
   - Verified negative API security cases (`GET /api/inquiries` -> `401`, invalid JSON/honeypot/oversized body -> `400`/`413`, invalid `/api/domains` enum -> `400`, rate-limit burst -> `429` with `Retry-After`).
   - Verified headless browser flows across `/`, `/services`, `/sell-domains`, `/domains/clearing-com`, and `/privacy` with zero CSP/console errors and working inquiry submission (`201`).

---

## 6. Phase 6 — Continuous Protection, Maintenance & Backup Cadence

- **Runtime Abuse Detection**: `recordSecurityEvent()` captures scrubbed, zero-PII security events (`rate_limit_hit`, `unauthorized_access`, `payload_rejected`, `honeypot_triggered`, `ssrf_blocked`) accessible exclusively via authenticated `GET /api/health` (`Authorization: Bearer <ADMIN_DESK_TOKEN>`).
- **Backup & Recovery**:
  - **Codebase**: Maintain protected Git main branch with mandatory PR review and automated `npx tsx --test lib/*.test.ts && npm run lint && npm run build` checks.
  - **Lead Intake Data**: Linked Google Spreadsheet (`1b65JaldUsGtWFcuLJEB-uZW9hT6NiSV87Fs6DDZiNMs`) provides persistent off-container lead storage, supplemented by optional `HOSTINGER_WEBHOOK_URL` forwarding. Export periodic CSV/XLSX encrypted backups weekly and restrict spreadsheet sharing strictly to principal broker accounts.
- **Routine Security Cadence**:
  - **Weekly**: Review authenticated `/api/health` `recentSecurityEvents` and Google Sheet intake integrity; run `bun audit`.
  - **Monthly**: Patch Node.js LTS, `next`, and dev dependencies; rotate `ADMIN_DESK_TOKEN` and `GOOGLE_SERVICE_ACCOUNT_JSON` keys quarterly or immediately upon personnel/vendor changes.

---

## 7. Unverified External Infrastructure Checklist (Owner / Hostinger / Cloudflare Action Required)

The following controls live outside the application codebase and must be configured/verified directly in registrar, DNS, CDN, and hosting control panels before production traffic:
1. **Production Environment Secrets**: Set a strong random `ADMIN_DESK_TOKEN` (32+ chars), `APP_URL="https://thedomain.pro"`, and `GOOGLE_SERVICE_ACCOUNT_JSON` (or `GOOGLE_SHEETS_WEBHOOK_URL`) in the production runtime secret manager; remove unused platform text files (`public/assets/aistudio/Writing_*`, `public/assets/aistudio/system_instruct_*`) before publishing `public/` statically.
2. **Domain & Registrar Security**: Enable Registrar Transfer Lock (`clientTransferProhibited`), 2FA/hardware key on registrar account, and DNSSEC on `thedomain.pro`.
3. **DNS & Edge WAF**: Route `thedomain.pro` behind Cloudflare (Full Strict TLS mode, TLS 1.3 minimum, automated DDoS mitigation, and managed WAF rules covering `/api/inquiries`).
4. **Origin Server / Hostinger Hardening**: Restrict SSH to key-only authentication on a non-root user, enable host firewall (`80`/`443` or Cloudflare IP allowlist only), enable unattended security updates, and isolate WordPress headless admin (`/wp-admin`, `xmlrpc.php` disabled) if `HOSTINGER_HEADLESS_API_URL` is activated.
5. **Distributed Rate Limiting Upgrade**: The built-in rate limiter protects single-instance Node runtimes cleanly; for multi-replica horizontal scaling behind load balancers, reinforce limits at Cloudflare WAF or Redis-backed middleware.
