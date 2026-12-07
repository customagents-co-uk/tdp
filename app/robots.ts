import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo-config';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/services', '/sell-domains', '/guides', '/domains', '/privacy'],
        disallow: ['/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
