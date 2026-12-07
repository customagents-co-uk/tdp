import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, ShieldCheck } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SellerMandateForm from '@/components/SellerMandateForm';
import {
  buildBreadcrumbJsonLd,
  getSiteUrl,
  OG_IMAGE_PATH,
  PAGE_METADATA,
  safeJsonLdStringify,
  SITE_BRAND_NAME,
} from '@/lib/seo-config';

export const metadata: Metadata = {
  title: PAGE_METADATA.sellDomains.title,
  description: PAGE_METADATA.sellDomains.description,
  alternates: { canonical: PAGE_METADATA.sellDomains.path },
  openGraph: {
    title: PAGE_METADATA.sellDomains.title,
    description: PAGE_METADATA.sellDomains.description,
    url: PAGE_METADATA.sellDomains.path,
    type: 'website',
    images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: PAGE_METADATA.sellDomains.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_METADATA.sellDomains.title,
    description: PAGE_METADATA.sellDomains.description,
    images: [OG_IMAGE_PATH],
  },
};

export default function SellDomainsPage() {
  const siteUrl = getSiteUrl();
  const structuredData = [
    buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Sell Domains & Portfolios', path: '/sell-domains' },
      ],
      siteUrl
    ),
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Domain Seller Representation & Portfolio Disposal',
      serviceType: 'Domain Brokerage & Portfolio Monetisation',
      url: `${siteUrl}/sell-domains`,
      description: PAGE_METADATA.sellDomains.description,
      provider: {
        '@type': 'Organization',
        name: SITE_BRAND_NAME,
        url: siteUrl,
      },
      areaServed: 'Worldwide',
    },
  ];

  const sellerPillars = [
    {
      code: '01 · REPRESENTATION',
      title: 'Bespoke Single-Asset Sales',
      detail:
        'Discreet outbound positioning, qualified corporate buyer vetting, and structured negotiation for high-value category .com, .ai, .io, and .pro names.',
    },
    {
      code: '02 · PORTFOLIO DISPOSAL',
      title: 'Multi-Asset & Legacy Exits',
      detail:
        'Rationalise multi-year holdings into institutional buyer tiers, prune non-core renewals, and stage top-tier assets for end-user or investor liquidation.',
    },
    {
      code: '03 · LANDING & ESCROW',
      title: 'Dossier & Escrow Closing',
      detail:
        'Dedicated dossier presentation paired with direct Escrow.com settlement so cash and registrar title move cleanly without counterparty friction.',
    },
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
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F2B8AB]">
              Domain Investors · Portfolio Owners · Corporate Disposals
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl">
              Sell premium domains &amp; curated portfolios with disciplined brokerage representation.
            </h1>
            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-[#DCE8E4]">
              Passive marketplaces treat category-defining assets like commodity inventory. Our desk vets buyer balance sheets, anchors value around real commercial fit, and closes exclusively through Escrow.com.
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 border-y border-[#D4D4CD] py-8 md:grid-cols-3 md:gap-10">
              {sellerPillars.map((pillar) => (
                <div key={pillar.code} className="border-t-2 border-[#081E1A] pt-4 md:border-t-0 md:pt-0">
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#CC3B23]">
                    {pillar.code}
                  </span>
                  <h2 className="mt-2.5 font-display text-2xl text-[#081E1A]">
                    {pillar.title}
                  </h2>
                  <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-[#3F4E4A]">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-6 border border-[#D4D4CD] bg-[#EBEBE6] p-7 sm:p-8 lg:col-span-5">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
                    Qualification Criteria
                  </p>
                  <h2 className="mt-2 font-display text-2xl text-[#081E1A]">
                    What we represent
                  </h2>
                  <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[#3F4E4A]">
                    To keep buyer trust high, we accept assets with verifiable title, clean compliance posture, and genuine commercial naming utility.
                  </p>
                </div>

                <ul className="space-y-3 border-t border-[#D4D4CD] pt-5 text-sm text-[#22302C]">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                    <span>Single-word, high-clarity two-word, or category-defining .com, .ai, .io, .pro, .org, and .net names</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                    <span>Verifiable registrant authority and clear transferability without pending UDRP or ICANN locks</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                    <span>Corporate divestments, rebrand surplus domains, or curated investor portfolios</span>
                  </li>
                </ul>

                <div className="border-t border-[#D4D4CD] pt-5">
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#3F4E4A]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                    <span>
                      Review our practitioner notes on{' '}
                      <Link
                        href="/guides/domain-valuation-and-portfolio-disposal"
                        className="font-medium text-[#081E1A] underline decoration-[#CC3B23] underline-offset-4 transition-colors hover:text-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                      >
                        wholesale vs. end-user valuation &amp; portfolio disposal
                      </Link>
                      .
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <SellerMandateForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
