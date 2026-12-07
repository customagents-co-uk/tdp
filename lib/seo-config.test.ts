import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_DOMAINS } from './domain-catalog.ts';
import { EDITORIAL_GUIDES } from './editorial-guides.ts';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildDomainAssetJsonLd,
  buildDomainPageMeta,
  buildFaqJsonLd,
  buildGuidePageMeta,
  buildOrganizationJsonLd,
  buildServicesCatalogJsonLd,
  buildWebSiteJsonLd,
  DESCRIPTION_LENGTH_BOUNDS,
  PAGE_METADATA,
  TITLE_LENGTH_BOUNDS,
} from './seo-config.ts';
import { buildConsentModePayload, sanitizeEventParams } from './analytics.ts';

test('static page metadata obeys 30–60 char titles and 120–160 char descriptions', () => {
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();

  for (const [key, meta] of Object.entries(PAGE_METADATA)) {
    assert.ok(
      meta.title.length >= TITLE_LENGTH_BOUNDS.min &&
        meta.title.length <= TITLE_LENGTH_BOUNDS.max,
      `${key} title length (${meta.title.length}) out of 30–60 bounds`
    );
    assert.ok(
      meta.description.length >= DESCRIPTION_LENGTH_BOUNDS.min &&
        meta.description.length <= DESCRIPTION_LENGTH_BOUNDS.max,
      `${key} description length (${meta.description.length}) out of 120–160 bounds`
    );
    assert.equal(seenTitles.has(meta.title), false, `Duplicate title for ${key}`);
    assert.equal(
      seenDescriptions.has(meta.description),
      false,
      `Duplicate description for ${key}`
    );
    seenTitles.add(meta.title);
    seenDescriptions.add(meta.description);
  }
});

test('all domain asset dossier pages generate unique titles, canonical paths, and factual Product/Offer JSON-LD', () => {
  const seenPaths = new Set<string>();

  for (const domain of CURATED_DOMAINS) {
    const meta = buildDomainPageMeta(domain);
    assert.ok(meta.title.length <= TITLE_LENGTH_BOUNDS.max, `Title too long for ${domain.id}`);
    assert.ok(
      meta.description.length >= DESCRIPTION_LENGTH_BOUNDS.min &&
        meta.description.length <= DESCRIPTION_LENGTH_BOUNDS.max,
      `Description length (${meta.description.length}) out of bounds for ${domain.id}`
    );
    assert.equal(seenPaths.has(meta.path), false);
    seenPaths.add(meta.path);

    const schema = buildDomainAssetJsonLd(domain, 'https://thedomain.pro');
    assert.equal(schema['@type'], 'Product');
    assert.equal(schema.offers.price, String(domain.askingPriceUsd));
    assert.equal(schema.offers.priceCurrency, 'USD');
    assert.equal(
      schema.offers.availability,
      domain.status === 'Closed'
        ? 'https://schema.org/SoldOut'
        : 'https://schema.org/InStock'
    );
    assert.equal('aggregateRating' in schema, false);
  }
});

test('all editorial guides generate valid metadata, Article/FAQPage JSON-LD, and zero placeholder strings', () => {
  for (const guide of EDITORIAL_GUIDES) {
    const meta = buildGuidePageMeta(guide);
    assert.ok(meta.title.length <= TITLE_LENGTH_BOUNDS.max, `Guide title too long: ${guide.slug}`);
    assert.ok(
      meta.description.length >= DESCRIPTION_LENGTH_BOUNDS.min &&
        meta.description.length <= DESCRIPTION_LENGTH_BOUNDS.max,
      `Guide description length (${meta.description.length}) out of bounds: ${guide.slug}`
    );

    const serializedGuide = JSON.stringify(guide);
    assert.equal(serializedGuide.includes('example.com'), false);
    assert.equal(serializedGuide.includes('Digital Asset Advisory'), false);

    const article = buildArticleJsonLd(guide, 'https://thedomain.pro');
    assert.equal(article['@type'], 'Article');
    assert.equal(article.headline, guide.title);

    if (guide.faqs && guide.faqs.length > 0) {
      const faqSchema = buildFaqJsonLd(guide.faqs);
      assert.equal(faqSchema['@type'], 'FAQPage');
      assert.equal(faqSchema.mainEntity.length, guide.faqs.length);
    }

    const breadcrumbs = buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: guide.shortTitle, path: `/guides/${guide.slug}` },
      ],
      'https://thedomain.pro'
    );
    assert.equal(breadcrumbs.itemListElement.length, 3);
  }
});

test('Organization, WebSite, and Services JSON-LD remain factual and avoid Product misuse', () => {
  const org = buildOrganizationJsonLd('https://thedomain.pro');
  assert.deepEqual(org['@type'], ['Organization', 'ProfessionalService']);
  assert.equal('aggregateRating' in org, false);

  const site = buildWebSiteJsonLd('https://thedomain.pro');
  assert.equal(site['@type'], 'WebSite');
  assert.equal(
    site.potentialAction.target.urlTemplate,
    'https://thedomain.pro/?q={search_term_string}#portfolio'
  );

  const services = buildServicesCatalogJsonLd('https://thedomain.pro');
  assert.equal(services.itemListElement.length, 4);
  for (const entry of services.itemListElement) {
    assert.equal(entry.item['@type'], 'Service');
  }
});

test('UK GDPR/PECR consent defaults to denied and strips all PII from analytics events', () => {
  const defaultConsent = buildConsentModePayload('unset');
  assert.equal(defaultConsent.analytics_storage, 'denied');
  assert.equal(defaultConsent.ad_storage, 'denied');

  const rejectedConsent = buildConsentModePayload('rejected');
  assert.equal(rejectedConsent.analytics_storage, 'denied');

  const acceptedConsent = buildConsentModePayload('accepted');
  assert.equal(acceptedConsent.analytics_storage, 'granted');
  assert.equal(acceptedConsent.ad_storage, 'denied');

  const sanitized = sanitizeEventParams({
    mandate_type: 'procurement',
    buyerName: 'Elena Vance',
    buyerEmail: 'elena@company.com',
    contactEmail: 'hidden@company.com',
    custom_text: 'someone@domain.com',
    domain_tld: '.ai',
  });

  assert.deepEqual(sanitized, {
    mandate_type: 'procurement',
    domain_tld: '.ai',
  });
});
