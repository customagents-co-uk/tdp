import type { MetadataRoute } from 'next';
import { CURATED_DOMAINS } from '@/lib/domain-catalog';
import { EDITORIAL_GUIDES } from '@/lib/editorial-guides';
import { getDomainsCatalog } from '@/lib/hostinger-headless';
import { buildAbsoluteUrl, getSiteUrl } from '@/lib/seo-config';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  let domains = CURATED_DOMAINS;
  try {
    const catalog = await getDomainsCatalog();
    if (catalog.domains.length > 0) {
      domains = catalog.domains;
    }
  } catch {
    domains = CURATED_DOMAINS;
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl('/', baseUrl),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: buildAbsoluteUrl('/services', baseUrl),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: buildAbsoluteUrl('/sell-domains', baseUrl),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: buildAbsoluteUrl('/guides', baseUrl),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: buildAbsoluteUrl('/privacy', baseUrl),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  const domainRoutes: MetadataRoute.Sitemap = domains.map((domain) => ({
    url: buildAbsoluteUrl(`/domains/${domain.id}`, baseUrl),
    lastModified: now,
    changeFrequency: domain.status === 'Closed' ? 'monthly' : 'weekly',
    priority: domain.status === 'Closed' ? 0.5 : 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = EDITORIAL_GUIDES.map((guide) => ({
    url: buildAbsoluteUrl(`/guides/${guide.slug}`, baseUrl),
    lastModified: new Date(guide.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...domainRoutes, ...guideRoutes];
}
