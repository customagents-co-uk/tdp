import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DomainOfferWidget from '@/components/DomainOfferWidget';
import { formatUsd } from '@/lib/domain-catalog';
import { getDomainsCatalog } from '@/lib/hostinger-headless';
import {
  buildBreadcrumbJsonLd,
  buildDomainAssetJsonLd,
  buildDomainPageMeta,
  getSiteUrl,
  OG_IMAGE_PATH,
  safeJsonLdStringify,
} from '@/lib/seo-config';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { domains } = await getDomainsCatalog();
  const domain = domains.find((item) => item.id === slug);

  if (!domain) {
    return {
      title: 'Domain Asset Not Found | thedomain.pro',
      robots: { index: false, follow: false },
    };
  }

  const meta = buildDomainPageMeta(domain);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: meta.path },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: meta.path,
      type: 'website',
      images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: domain.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [OG_IMAGE_PATH],
    },
  };
}

export default async function DomainDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { domains } = await getDomainsCatalog();
  const domain = domains.find((item) => item.id === slug);

  if (!domain) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const isClosed = domain.status === 'Closed';
  const relatedDomains = domains
    .filter((item) => item.id !== domain.id && item.status !== 'Closed')
    .sort((a, b) => {
      const sameCategory =
        Number(b.category === domain.category) - Number(a.category === domain.category);
      return sameCategory || a.featuredRank - b.featuredRank;
    })
    .slice(0, 3);

  const structuredData = [
    buildBreadcrumbJsonLd(
      [
        { name: 'Portfolio', path: '/' },
        { name: domain.name, path: `/domains/${domain.id}` },
      ],
      siteUrl
    ),
    buildDomainAssetJsonLd(domain, siteUrl),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#081E1A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(structuredData) }}
      />
      <Header />

      <main className="flex-1">
        <section className="border-b border-[#1A3F38] bg-[#081E1A] text-[#F5F5F2] antialiased">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-xs text-[#C2D4CF]">
              <Link
                href="/#portfolio"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Owned Portfolio</span>
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#F2B8AB]">{domain.name}</span>
            </nav>

            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F2B8AB]">
                  {isClosed
                    ? `Closed Precedent · ${domain.category}`
                    : `Direct Owner Inventory · 0% Buyer Commission`}
                </p>
                <h1 className="mt-3 font-mono text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  {domain.name}
                </h1>
                <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#DCE8E4]">
                  {domain.summary}
                </p>
              </div>

              <div className="border border-[#1A3F38] bg-[#051210] p-6 lg:col-span-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#93A09C]">
                  {isClosed ? 'Settlement Value' : 'Direct Buy-Now Price'}
                </div>
                <div className="mt-1 font-mono text-3xl font-medium tabular-nums text-white">
                  {formatUsd(domain.askingPriceUsd)}
                </div>
                <div className="mt-2 font-mono text-xs text-[#C2D4CF]">
                  {isClosed
                    ? `Transferred ${domain.closedDate ?? 'via Escrow.com'}`
                    : `Floor guidance ${formatUsd(domain.floorOfferUsd)} · ${domain.status}`}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-8 lg:col-span-7">
              <div className="grid grid-cols-2 gap-px border border-[#D4D4CD] bg-[#D4D4CD] sm:grid-cols-4">
                <div className="bg-white p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    WHOIS Vintage
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#081E1A]">
                    Est. {domain.registeredYear}
                  </div>
                </div>
                <div className="bg-white p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    Custody Registrar
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#081E1A]">
                    {domain.registrar}
                  </div>
                </div>
                <div className="bg-white p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    Buyer Stage Fit
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#081E1A]">
                    {domain.buyerStageFit ?? 'Growth / Rebrand'}
                  </div>
                </div>
                <div className="bg-white p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    Transfer SLA
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#146C46]">
                    {domain.transferReady ? '24–48h EPP Push' : 'Settled'}
                  </div>
                </div>
              </div>

              <div className="border border-[#D4D4CD] bg-white p-6 sm:p-7">
                <h2 className="font-display text-2xl text-[#081E1A]">
                  Commercial Positioning &amp; Deployment Fit
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#22302C]">
                  {domain.useCases.map((useCase) => (
                    <li key={useCase} className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                      <span>{useCase}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 max-w-[60ch] border-t border-[#E4E4DE] pt-5 text-sm leading-relaxed text-[#3F4E4A]">
                  <p>
                    Every directly owned domain is held under verified custody and transfers via dual-control Escrow.com settlement with zero buyer commission. Need legal clearance or off-market alternatives?{' '}
                    <Link
                      href="/services"
                      className="font-medium text-[#081E1A] underline decoration-[#CC3B23] underline-offset-4 transition-colors hover:text-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                    >
                      Compare our Strategy Sprint &amp; Stealth Procurement mandates
                    </Link>
                    .
                  </p>
                </div>
              </div>

              {relatedDomains.length > 0 && (
                <div className="border border-[#D4D4CD] bg-[#EBEBE6] p-6">
                  <div className="flex items-baseline justify-between gap-3 border-b border-[#D4D4CD] pb-3">
                    <h2 className="font-display text-xl text-[#081E1A]">
                      Comparable Owned Assets
                    </h2>
                    <Link
                      href="/#portfolio"
                      className="font-mono text-xs text-[#081E1A] underline decoration-[#C6C6BE] underline-offset-4 transition-colors hover:text-[#CC3B23] hover:decoration-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                    >
                      View All Inventory →
                    </Link>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {relatedDomains.map((item) => (
                      <Link
                        key={item.id}
                        href={`/domains/${item.id}`}
                        className="group border border-[#D4D4CD] bg-white p-4 transition-colors hover:border-[#081E1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold text-[#081E1A] group-hover:text-[#CC3B23]">
                            {item.name}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#55635F] group-hover:text-[#CC3B23]" />
                        </div>
                        <div className="mt-2 font-mono text-xs tabular-nums text-[#55635F]">
                          {formatUsd(item.askingPriceUsd)} · {item.category}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <DomainOfferWidget domain={domain} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
