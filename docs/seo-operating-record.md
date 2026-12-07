# thedomain.pro — Persistent SEO, Search Intelligence & Analytics Operating Record

## 1. Verified Codebase & Architecture Baseline
- **Framework**: Next.js `15.4.9` (App Router, `output: 'standalone'`), React `19.2.1`, Tailwind CSS `v4`.
- **Inventory & Intake Infrastructure**:
  - `getDomainsCatalog()` reads optional Hostinger Headless REST API (`HOSTINGER_HEADLESS_API_URL`) and deterministically falls back to 12 curated brokerage records (`CURATED_DOMAINS`).
  - `/api/inquiries` handles buyer offers (`type: 'offer'`) and commercial mandates (`direct`, `procurement`, `strategy`, `advisory`, `acquire`, `represent`, `valuation`), forwarding to optional webhook (`HOSTINGER_WEBHOOK_URL`) and Google Sheets (`GOOGLE_SHEETS_SPREADSHEET_ID`).
- **Pre-Implementation Gaps Identified**:
  - Single crawlable HTML page (`/`) forced buyers, sellers, and stealth procurement clients onto hash anchors (`#portfolio`, `#services`, `#valuation`, `#mandate`) with zero dedicated landing pages for seller mandates or individual domain listings.
  - Missing `/robots.txt`, `/sitemap.xml`, canonical tags, and Schema.org JSON-LD.
  - Zero GA4/GTM instrumentation and zero UK GDPR/PECR Consent Mode v2 controls.
  - External status requiring owner setup: Google Search Console DNS/HTML verification, live GA4 Measurement ID / GTM container ID, and production deployment telemetry (CrUX, GSC impressions/CTR, live Google index coverage).

---

## 2. Prioritised Technical & Commercial Issue Register

| Priority | Issue | Impact | Implementation Status |
| :--- | :--- | :--- | :--- |
| **P0** | Missing `robots.txt` and `sitemap.xml` | Crawlers lacked sitemap discovery and `/api/*` crawl exclusion | Implemented (`app/robots.ts`, `app/sitemap.ts`) |
| **P0** | Missing canonicals & Schema.org entities | No machine-readable Organization, Service, Product/Offer, or Article signals | Implemented (`lib/seo-config.ts`, page-level JSON-LD) |
| **P1** | Single-URL search intent bottleneck | Domain buyers, sellers, and stealth buyers lacked dedicated indexable URLs | Implemented (`/services`, `/sell-domains`, `/domains/[slug]`, `/guides/*`) |
| **P1** | No analytics & UK GDPR/PECR consent layer | Impossible to measure organic-to-enquiry attribution legally in UK | Implemented (`lib/analytics.ts`, `ConsentAndAnalytics.tsx`, `/privacy`) |
| **P1** | Root title (61 chars) & description (166 chars) exceeded snippet guidelines | SERP truncation risk on desktop/mobile snippets | Tuned in `lib/seo-config.ts` (51 chars / 145 chars) |
| **P2** | Portfolio ledger cards used JS-only `<button>` clicks without `<a href>` links | Deep domain assets invisible to crawler link graph | Fixed in `PortfolioLedger.tsx` & `ServicesAndMetricsSection.tsx` |
| **P3** | External measurement & authority follow-through | Live GSC performance, GA4 key events, and backlink equity require production deployment | Documented in Section 6 (Owner Action Checklist) |

---

## 3. Keyword-to-URL Architecture (Zero Cannibalisation Map)

| Target URL | Primary Audience | Search Intent | Core Keyword Cluster | Secondary / Supporting Terms |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Buyers & General Decision-Makers | Branded + Commercial | `thedomain.pro`, `premium domain names`, `buy premium domains`, `direct domain portfolio` | `owner-held domains`, `zero commission domain sales` |
| `/services` | Founders & Corporate Buyers | Commercial Investigation | `domain brokerage`, `confidential domain acquisition`, `discreet domain acquisition`, `domain negotiation services` | `domain strategy`, `brand positioning domain selection`, `stealth procurement` |
| `/sell-domains` | Domain Investors & Corporate Sellers | Transactional / Commercial | `sell a domain name`, `selling domain portfolios`, `domain broker`, `domain portfolio valuation` | `bespoke domain sales representation`, `dispose unused digital assets` |
| `/domains/[slug]` | High-Intent Direct Buyers | Transactional (Asset-Specific) | `<domain.name>` (e.g. `clearing.com`, `inference.ai`, `vaults.pro`) | `buy <domain.name>`, `<domain.name> escrow` |
| `/guides` & `/guides/[slug]` | Founders, Counsel & Investors | Informational / Pre-Commercial | `how to buy a taken domain confidentially`, `domain portfolio valuation strategy`, `domain escrow due diligence` | `RDAP registrant tracing`, `USPTO trademark domain screening`, `EPP transfer checklist` |
| `/privacy` | Compliance & All Visitors | Trust / Legal | `thedomain.pro privacy policy`, `UK GDPR cookie consent` | `PECR analytics consent` |

---

## 4. Competitor Positioning Matrix (Qualitative Structural Analysis)
*Note: Live competitor traffic, rankings, and backlink metrics are not fabricated because external SEO crawler APIs (Ahrefs/Semrush/GSC) are outside the runtime container.*

| Competitor Segment | Typical Model | Structural Vulnerability / Differentiation Opportunity | TheDomain.pro Advantage |
| :--- | :--- | :--- | :--- |
| Broad automated marketplaces (Sedo, Afternic, Dan/GoDaddy) | High-volume listing aggregators with uniform commission markups | Minimal buyer curation, noisy parking pages, weak confidential negotiation support | Principal-owned inventory at 0% buyer markup + boutique advisory |
| Brandable crowd-marketplaces (Atom, BrandBucket) | Thousands of coined brandables + fixed marketplace commission | High choice overload for technical founders; limited bespoke off-market tracing | Fixed-fee 5-day naming strategy sprint (100% credited) + USPTO/EUIPO/UKIPO pre-screen |
| Executive boutique brokers (MediaOptions, VPN, Saw.com) | High minimum retainers or opaque pricing | Opaque fee schedules and slow public pricing transparency | Published fee math (`$1,500 + 10%`), live Escrow.com fee breakdown, transparent 4-stage transfer protocol |

---

## 5. Analytics & UK GDPR/PECR Governance Specification
- **Consent Default**: Google Consent Mode v2 initializes `analytics_storage: 'denied'`, `ad_storage: 'denied'`, `ad_user_data: 'denied'`, `ad_personalization: 'denied'` prior to interaction.
- **Trigger Activation**: GTM (`NEXT_PUBLIC_GTM_ID`) or GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) scripts load dynamically **only after** explicit user opt-in via the consent banner (`td_consent_v2 = 'accepted'`). Users can withdraw consent anytime via Footer -> **Cookie Preferences**.
- **PII Guardrail**: `sanitizeEventParams()` explicitly strips `name`, `email`, `buyerName`, `buyerEmail`, `contactName`, `contactEmail`, `company`, `organization`, `notes`, `confidentialNotes`, `phone`, and any value containing `@` before pushing to `window.dataLayer`.
- **Defined Events**:
  - `page_view` (consent-gated)
  - `form_start` (consent-gated, tagged by `form_id` & `mandate_type`/`asset_slug`)
  - `form_submit` & `generate_lead` (key conversion events on verified 201 `/api/inquiries` receipt)
  - `domain_enquiry`, `acquisition_enquiry`, `seller_enquiry`, `valuation_check`

---

## 6. External Setup Checklist (Requires Owner Credentials)
1. Deploy live domain (`https://thedomain.pro`) and verify `APP_URL="https://thedomain.pro"` in production environment variables.
2. Add DNS TXT or `NEXT_PUBLIC_GSC_VERIFICATION` token in Google Search Console, then submit `https://thedomain.pro/sitemap.xml`.
3. Provision real GA4 property (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) or GTM container (`NEXT_PUBLIC_GTM_ID`) and mark `generate_lead` as Key Event in GA4.
4. Set `GOOGLE_SHEETS_WEBHOOK_URL` or `GOOGLE_SERVICE_ACCOUNT_JSON` (with Editor access on spreadsheet `1b65JaldUsGtWFcuLJEB-uZW9hT6NiSV87Fs6DDZiNMs`) so `/api/inquiries` rows append automatically in production.
5. Note on `public/assets/aistudio/og-card_377b884e.svg`: Consider regenerating or updating the static OG card SVG copy if you wish to align social share imagery with the updated hero tagline.
