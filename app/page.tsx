import BrokerageApp from '@/components/BrokerageApp';
import { getDomainsCatalog } from '@/lib/hostinger-headless';
import {
  buildOrganizationJsonLd,
  buildServicesCatalogJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
  safeJsonLdStringify,
} from '@/lib/seo-config';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const [{ domains }, resolvedParams] = await Promise.all([
    getDomainsCatalog(),
    searchParams ?? Promise.resolve<{ q?: string }>({}),
  ]);

  const initialQuery = typeof resolvedParams.q === 'string' ? resolvedParams.q : '';
  const siteUrl = getSiteUrl();
  const structuredData = [
    buildOrganizationJsonLd(siteUrl),
    buildWebSiteJsonLd(siteUrl),
    buildServicesCatalogJsonLd(siteUrl),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(structuredData) }}
      />
      <BrokerageApp initialDomains={domains} initialQuery={initialQuery} />
    </>
  );
}
