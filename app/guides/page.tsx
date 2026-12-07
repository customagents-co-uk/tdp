import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { EDITORIAL_GUIDES } from '@/lib/editorial-guides';
import {
  buildBreadcrumbJsonLd,
  getSiteUrl,
  OG_IMAGE_PATH,
  PAGE_METADATA,
  safeJsonLdStringify,
} from '@/lib/seo-config';

export const metadata: Metadata = {
  title: PAGE_METADATA.guides.title,
  description: PAGE_METADATA.guides.description,
  alternates: { canonical: PAGE_METADATA.guides.path },
  openGraph: {
    title: PAGE_METADATA.guides.title,
    description: PAGE_METADATA.guides.description,
    url: PAGE_METADATA.guides.path,
    type: 'website',
    images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: PAGE_METADATA.guides.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_METADATA.guides.title,
    description: PAGE_METADATA.guides.description,
    images: [OG_IMAGE_PATH],
  },
};

export default function GuidesIndexPage() {
  const siteUrl = getSiteUrl();
  const structuredData = [
    buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Domain Strategy Guides', path: '/guides' },
      ],
      siteUrl
    ),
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
              Domain Advisory Research · Practitioner Notes
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl">
              Domain acquisition, portfolio disposal &amp; escrow guides.
            </h1>
            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-[#DCE8E4]">
              Operational briefings written for founders, general counsel, and domain investors navigating off-market tracing, trademark pre-screening, valuation anchors, and dual-control closing.
            </p>
          </div>
        </section>

        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="divide-y divide-[#D4D4CD] border-y border-[#D4D4CD] bg-white">
              {EDITORIAL_GUIDES.map((guide, index) => (
                <article
                  key={guide.slug}
                  className="grid grid-cols-1 gap-6 p-6 transition-colors hover:bg-[#FAF9F6] sm:p-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="flex items-baseline gap-4 lg:col-span-3">
                    <span className="font-mono text-sm text-[#CC3B23]">
                      0{index + 1}
                    </span>
                    <div>
                      <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#081E1A]">
                        {guide.pillar}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[#55635F]">
                        {guide.readingTime} · Updated {guide.updatedAt}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <h2 className="font-display text-xl leading-snug text-[#081E1A] sm:text-2xl">
                      <Link
                        href={`/guides/${guide.slug}`}
                        className="transition-colors hover:text-[#CC3B23] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                      >
                        {guide.title}
                      </Link>
                    </h2>
                    <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#3F4E4A]">
                      {guide.summary}
                    </p>
                    <p className="mt-2.5 text-xs text-[#55635F]">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#3F4E4A]">
                        Audience:
                      </span>{' '}
                      {guide.audience}
                    </p>
                  </div>

                  <div className="flex lg:col-span-3 lg:justify-end">
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="inline-flex h-11 items-center gap-2 border border-[#081E1A] bg-white px-5 text-sm font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                    >
                      <span>Read Briefing</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
