import type { DomainAsset } from './domain-catalog';
import type { EditorialGuide } from './editorial-guides';
import { safeJsonLdStringify } from './security';

export { safeJsonLdStringify };

export const SITE_BRAND_NAME = 'thedomain.pro';
export const SITE_CONTACT_EMAIL = 'desk@thedomain.pro';
export const DEFAULT_SITE_URL = 'https://thedomain.pro';
export const OG_IMAGE_PATH = '/assets/aistudio/og-card_377b884e.svg';

export const TITLE_LENGTH_BOUNDS = { min: 30, max: 60 } as const;
export const DESCRIPTION_LENGTH_BOUNDS = { min: 120, max: 160 } as const;

export const PAGE_METADATA = {
  home: {
    title: 'thedomain.pro — Direct Domains & Stealth Procurement',
    description:
      'Acquire owner-held domains with 0% buyer markup, or retain our desk for fixed-fee naming strategy and NDA stealth off-market domain procurement.',
    path: '/',
  },
  services: {
    title: 'Domain Brokerage & Stealth Acquisition | thedomain.pro',
    description:
      'Compare direct 0% commission portfolio sales, $3,500 naming strategy sprints, and NDA stealth domain procurement backed by Escrow.com custody.',
    path: '/services',
  },
  sellDomains: {
    title: 'Sell Premium Domains & Portfolios | thedomain.pro',
    description:
      'Bespoke domain brokerage representation and portfolio disposal for investors and corporate asset owners. Qualified outreach and dual-control escrow.',
    path: '/sell-domains',
  },
  guides: {
    title: 'Domain Acquisition & Strategy Guides | thedomain.pro',
    description:
      'Practitioner briefings on off-market domain procurement, portfolio valuation benchmarks, trademark clearance, and Escrow.com EPP transfer protocol.',
    path: '/guides',
  },
  privacy: {
    title: 'Privacy, UK GDPR & Cookie Notice | thedomain.pro',
    description:
      'How thedomain.pro handles confidential brokerage enquiries, UK GDPR and PECR cookie consent preferences, Consent Mode v2, and data subject rights.',
    path: '/privacy',
  },
} as const;

export function getSiteUrl(): string {
  const raw = (process.env.APP_URL || '').trim();
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw.replace(/\/+$/, '');
  }
  return DEFAULT_SITE_URL;
}

export function buildAbsoluteUrl(path: string, baseUrl = getSiteUrl()): string {
  if (!path || path === '/') {
    return baseUrl;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${normalized}`;
}

export function buildDomainPageMeta(domain: DomainAsset): {
  title: string;
  description: string;
  path: string;
} {
  const isClosed = domain.status === 'Closed';
  const baseTitle = isClosed
    ? `${domain.name} — Closed Acquisition | thedomain.pro`
    : `${domain.name} — Direct Domain Sale | thedomain.pro`;
  const title =
    baseTitle.length <= TITLE_LENGTH_BOUNDS.max
      ? baseTitle
      : `${domain.name} | thedomain.pro`;

  const rawDescription = isClosed
    ? `${domain.name} (${domain.category}, Est. ${domain.registeredYear}) settled via dual-control escrow. Commission an equivalent stealth acquisition mandate.`
    : `Acquire ${domain.name} directly from the owner at 0% buyer commission (${domain.category}, Est. ${domain.registeredYear}). Verified ${domain.registrar} & Escrow.com transfer.`;

  const description =
    rawDescription.length <= DESCRIPTION_LENGTH_BOUNDS.max
      ? rawDescription
      : `${rawDescription.slice(0, DESCRIPTION_LENGTH_BOUNDS.max - 1).trimEnd()}.`;

  return {
    title,
    description,
    path: `/domains/${domain.id}`,
  };
}

export function buildGuidePageMeta(guide: EditorialGuide): {
  title: string;
  description: string;
  path: string;
} {
  const candidateTitle = `${guide.shortTitle} | thedomain.pro`;
  const title =
    candidateTitle.length <= TITLE_LENGTH_BOUNDS.max
      ? candidateTitle
      : `${guide.shortTitle.slice(0, TITLE_LENGTH_BOUNDS.max - 16).trimEnd()} | thedomain.pro`;

  return {
    title,
    description: guide.metaDescription,
    path: `/guides/${guide.slug}`,
  };
}

export function buildOrganizationJsonLd(baseUrl = getSiteUrl()) {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${baseUrl}/#organization`,
    name: SITE_BRAND_NAME,
    legalName: 'TheDomain.pro',
    url: baseUrl,
    logo: buildAbsoluteUrl('/assets/aistudio/app-icon_a7afcaef.svg', baseUrl),
    email: SITE_CONTACT_EMAIL,
    description:
      'Professional domain brokerage, owner-held domain portfolio sales, naming strategy consultancy, and confidential off-market domain acquisition.',
    areaServed: 'Worldwide',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'GB',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Acquisitions & Advisory Desk',
      email: SITE_CONTACT_EMAIL,
      availableLanguage: ['English'],
    },
    knowsAbout: [
      'Domain brokerage',
      'Confidential domain acquisition',
      'Domain portfolio disposal',
      'Domain valuation',
      'Corporate brand naming strategy',
      'Escrow domain transfer',
    ],
  };
}

export function buildWebSiteJsonLd(baseUrl = getSiteUrl()) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: baseUrl,
    name: SITE_BRAND_NAME,
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/?q={search_term_string}#portfolio`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildServicesCatalogJsonLd(baseUrl = getSiteUrl()) {
  const services = [
    {
      name: 'Direct Portfolio Acquisition',
      serviceType: 'Direct Domain Portfolio Sales',
      url: buildAbsoluteUrl('/services#direct-portfolio', baseUrl),
      description:
        'Acquire curated owner-held domain names with 0% buyer commission and 24–48 hour EPP release via Escrow.com.',
    },
    {
      name: 'Brand & Domain Strategy Sprint',
      serviceType: 'Brand Positioning & Domain Selection Consultancy',
      url: buildAbsoluteUrl('/services#strategy-sprint', baseUrl),
      description:
        'Fixed-fee 5-business-day naming shortlist with USPTO, EUIPO, and UKIPO trademark pre-screening and TLD defense architecture.',
    },
    {
      name: 'Stealth Off-Market Domain Procurement',
      serviceType: 'Confidential Domain Acquisition & Negotiation',
      url: buildAbsoluteUrl('/services#stealth-procurement', baseUrl),
      description:
        'Registrant tracing, blind NDA outreach, comparable anchoring, and Escrow.com settlement for already-registered domains.',
    },
    {
      name: 'Domain Portfolio Representation & Disposal',
      serviceType: 'Seller Representation & Portfolio Monetisation',
      url: buildAbsoluteUrl('/sell-domains', baseUrl),
      description:
        'Confidential sales representation, qualified corporate buyer outreach, and bespoke asset positioning for domain owners.',
    },
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'thedomain.pro Brokerage & Consultancy Services',
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Service',
        name: service.name,
        serviceType: service.serviceType,
        url: service.url,
        description: service.description,
        provider: {
          '@id': `${baseUrl}/#organization`,
        },
        areaServed: 'Worldwide',
      },
    })),
  };
}

export function buildDomainAssetJsonLd(
  domain: DomainAsset,
  baseUrl = getSiteUrl()
) {
  const canonicalUrl = buildAbsoluteUrl(`/domains/${domain.id}`, baseUrl);
  const availability =
    domain.status === 'Closed'
      ? 'https://schema.org/SoldOut'
      : 'https://schema.org/InStock';

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: domain.name,
    sku: domain.id,
    category: domain.category,
    description: domain.summary,
    url: canonicalUrl,
    brand: {
      '@type': 'Brand',
      name: SITE_BRAND_NAME,
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      price: String(domain.askingPriceUsd),
      priceCurrency: 'USD',
      availability,
      seller: {
        '@type': 'Organization',
        name: SITE_BRAND_NAME,
        url: baseUrl,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  baseUrl = getSiteUrl()
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path, baseUrl),
    })),
  };
}

export function buildArticleJsonLd(
  guide: EditorialGuide,
  baseUrl = getSiteUrl()
) {
  const url = buildAbsoluteUrl(`/guides/${guide.slug}`, baseUrl);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.metaDescription,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    author: {
      '@type': 'Organization',
      name: `${SITE_BRAND_NAME} Advisory Desk`,
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_BRAND_NAME,
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: buildAbsoluteUrl('/assets/aistudio/app-icon_a7afcaef.svg', baseUrl),
      },
    },
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
