import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Lock, ShieldCheck } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { PRACTICE_BENCHMARKS, SERVICE_TIERS } from '@/lib/domain-catalog';
import {
  buildBreadcrumbJsonLd,
  buildServicesCatalogJsonLd,
  getSiteUrl,
  OG_IMAGE_PATH,
  PAGE_METADATA,
  safeJsonLdStringify,
} from '@/lib/seo-config';

export const metadata: Metadata = {
  title: PAGE_METADATA.services.title,
  description: PAGE_METADATA.services.description,
  alternates: { canonical: PAGE_METADATA.services.path },
  openGraph: {
    title: PAGE_METADATA.services.title,
    description: PAGE_METADATA.services.description,
    url: PAGE_METADATA.services.path,
    type: 'website',
    images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: PAGE_METADATA.services.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_METADATA.services.title,
    description: PAGE_METADATA.services.description,
    images: [OG_IMAGE_PATH],
  },
};

export default function ServicesPage() {
  const siteUrl = getSiteUrl();
  const structuredData = [
    buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Brokerage & Advisory Services', path: '/services' },
      ],
      siteUrl
    ),
    buildServicesCatalogJsonLd(siteUrl),
  ];

  const sectionAnchors: Record<'direct' | 'strategy' | 'procurement', string> = {
    direct: 'direct-portfolio',
    strategy: 'strategy-sprint',
    procurement: 'stealth-procurement',
  };

  const directTier = SERVICE_TIERS.find((t) => t.id === 'direct');
  const strategyTier = SERVICE_TIERS.find((t) => t.id === 'strategy');
  const flagshipTier = SERVICE_TIERS.find((t) => t.id === 'procurement');
  const companionTiers = [directTier, strategyTier].filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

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
              Brokerage · Naming Strategy · Confidential Acquisition
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl">
              Domain brokerage, brand positioning &amp; stealth acquisition services.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#DCE8E4]">
              Three transparent engagement structures designed for founders, rebranding teams, and corporate counsel—backed by USPTO/EUIPO/UKIPO screening and Escrow.com dual-control closing.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/#mandate"
                className="inline-flex h-11 items-center gap-2 bg-[#CC3B23] px-6 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                <span>Brief the Acquisition Desk</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sell-domains"
                className="inline-flex h-11 items-center gap-2 border border-[#27534B] bg-[#051210] px-6 text-sm font-medium text-[#DCE8E4] transition-colors hover:border-[#F2B8AB] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                <span>Represent or Sell a Domain Portfolio</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Flagship Asymmetric Practice Showcase */}
            {flagshipTier && (
              <article
                id={sectionAnchors[flagshipTier.id]}
                className="border border-[#081E1A] bg-[#081E1A] p-7 text-[#F5F5F2] antialiased sm:p-10"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
                      <span className="text-[#F2B8AB]">FLAGSHIP MANDATE · {flagshipTier.code}</span>
                      <span className="text-[#93A09C]">{flagshipTier.turnaroundSla}</span>
                    </div>
                    <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">
                      {flagshipTier.title}
                    </h2>
                    <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#DCE8E4]">
                      {flagshipTier.idealFor}
                    </p>
                    <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[#1A3F38] pt-5">
                      <div className="font-mono text-2xl font-medium text-[#F2B8AB] sm:text-3xl">
                        {flagshipTier.feeHeadline}
                      </div>
                      <p className="text-xs text-[#C2D4CF]">{flagshipTier.feeSubline}</p>
                    </div>
                    <div className="mt-7">
                      <Link
                        href="/#mandate"
                        className="inline-flex h-11 items-center gap-2 bg-[#CC3B23] px-6 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                      >
                        <span>{flagshipTier.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>

                  <div className="border-t border-[#1A3F38] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93A09C]">
                      Included Scope &amp; Protections
                    </p>
                    <ul className="mt-4 space-y-3 text-sm text-[#DCE8E4]">
                      {flagshipTier.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B8AB]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            )}

            {/* Direct Inventory & Naming Sprint Companion Engagements */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {companionTiers.map((tier) => (
                <article
                  key={tier.id}
                  id={sectionAnchors[tier.id]}
                  className="flex flex-col justify-between border border-[#D4D4CD] bg-white p-7 sm:p-8"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 font-mono text-xs text-[#55635F]">
                      <span>{tier.code}</span>
                      <span>{tier.turnaroundSla}</span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl text-[#081E1A]">
                      {tier.title}
                    </h2>
                    <div className="mt-4 border-y border-[#E4E4DE] py-4">
                      <div className="font-mono text-2xl font-medium text-[#CC3B23]">
                        {tier.feeHeadline}
                      </div>
                      <p className="mt-1 text-xs text-[#55635F]">{tier.feeSubline}</p>
                    </div>
                    <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#3F4E4A]">
                      {tier.idealFor}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[#22302C]">
                      {tier.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 border-t border-[#E4E4DE] pt-5">
                    <Link
                      href={tier.id === 'direct' ? '/#portfolio' : '/#mandate'}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#081E1A] bg-white px-4 text-sm font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                    >
                      <span>{tier.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-14 grid grid-cols-1 gap-px border border-[#D4D4CD] bg-[#D4D4CD] sm:grid-cols-2 lg:grid-cols-4">
              {PRACTICE_BENCHMARKS.map((benchmark) => (
                <div key={benchmark.label} className="bg-[#EBEBE6] p-6">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    {benchmark.label}
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#081E1A]">
                    {benchmark.value}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#3F4E4A]">
                    {benchmark.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 border border-[#D4D4CD] bg-white p-7 sm:p-9 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
                  Confidential Execution Standard
                </p>
                <h2 className="mt-2 font-display text-3xl text-[#081E1A]">
                  Why structured NDA brokerage protects your acquisition budget
                </h2>
                <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[#3F4E4A]">
                  Cold enquiries originating from a funded company or executive email signal immediate strategic urgency to the domain holder. Our stealth procurement protocol separates discovery, valuation anchoring, and initial contact behind an experienced intermediary desk so sellers price against market comparables rather than buyer balance sheets.
                </p>
                <div className="mt-5 flex flex-wrap gap-5 text-xs font-medium text-[#081E1A]">
                  <Link
                    href="/guides/confidential-off-market-domain-acquisition"
                    className="underline decoration-[#CC3B23] underline-offset-4 transition-colors hover:text-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                  >
                    Read: Off-Market Acquisition Playbook →
                  </Link>
                  <Link
                    href="/guides/dual-control-escrow-and-transfer-due-diligence"
                    className="underline decoration-[#081E1A] underline-offset-4 transition-colors hover:text-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                  >
                    Read: Escrow &amp; EPP Due Diligence →
                  </Link>
                </div>
              </div>

              <div className="space-y-4 border-t border-[#E4E4DE] pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#CC3B23]" />
                  <div>
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#081E1A]">
                      Mutual NDA from Day One
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#55635F]">
                      Buyer corporate identity remains undisclosed during registrant tracing and initial price discovery.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border-t border-[#E4E4DE] pt-4">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#146C46]" />
                  <div>
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#081E1A]">
                      Dual-Control Escrow Custody
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#55635F]">
                      Funds release from Escrow.com only after verified EPP transfer or registrar account push completion.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
