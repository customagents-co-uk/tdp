import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { EDITORIAL_GUIDES, getGuideBySlug } from '@/lib/editorial-guides';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildGuidePageMeta,
  getSiteUrl,
  OG_IMAGE_PATH,
  safeJsonLdStringify,
} from '@/lib/seo-config';

export async function generateStaticParams() {
  return EDITORIAL_GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return {
      title: 'Guide Not Found | thedomain.pro',
      robots: { index: false, follow: false },
    };
  }

  const meta = buildGuidePageMeta(guide);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: meta.path },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: meta.path,
      type: 'article',
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [OG_IMAGE_PATH],
    },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const structuredData: unknown[] = [
    buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: guide.shortTitle, path: `/guides/${guide.slug}` },
      ],
      siteUrl
    ),
    buildArticleJsonLd(guide, siteUrl),
  ];

  if (guide.faqs && guide.faqs.length > 0) {
    structuredData.push(buildFaqJsonLd(guide.faqs));
  }

  const otherGuides = EDITORIAL_GUIDES.filter((item) => item.slug !== guide.slug);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#081E1A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(structuredData) }}
      />
      <Header />

      <main className="flex-1">
        <section className="border-b border-[#1A3F38] bg-[#081E1A] text-[#F5F5F2] antialiased">
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-xs text-[#C2D4CF]">
              <Link
                href="/guides"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Strategy Guides</span>
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#F2B8AB]">{guide.pillar}</span>
            </nav>

            <h1 className="font-display text-3xl font-normal leading-[1.12] tracking-[-0.02em] text-white sm:text-5xl">
              {guide.title}
            </h1>
            <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-[#DCE8E4]">
              {guide.summary}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#1A3F38] pt-4 font-mono text-xs text-[#C2D4CF]">
              <span>Author: thedomain.pro Advisory Desk</span>
              <span aria-hidden="true" className="text-[#5E746F]">
                ·
              </span>
              <span>Updated: {guide.updatedAt}</span>
              <span aria-hidden="true" className="text-[#5E746F]">
                ·
              </span>
              <span>{guide.readingTime}</span>
            </div>
          </div>
        </section>

        <article className="py-12 sm:py-16">
          <div className="mx-auto max-w-4xl space-y-10 px-4 sm:px-6">
            <div className="divide-y divide-[#D4D4CD] border border-[#D4D4CD] bg-white">
              {guide.sections.map((section, idx) => (
                <section
                  key={section.heading}
                  id={section.id}
                  className="scroll-mt-24 p-7 sm:p-9"
                >
                  <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#55635F]">
                    Section {String(idx + 1).padStart(2, '0')}
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl text-[#081E1A] sm:text-3xl">
                    {section.heading}
                  </h2>

                  {section.paragraphs.length > 0 && (
                    <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-[1.7] text-[#22302C]">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  )}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-5 max-w-[65ch] space-y-3 border-t border-[#E4E4DE] pt-5 text-sm leading-relaxed text-[#22302C]">
                      {section.bullets.map((bullet) => (
                        <li key={bullet.label} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#CC3B23]"
                          />
                          <span>
                            <strong className="font-semibold text-[#081E1A]">
                              {bullet.label}:
                            </strong>{' '}
                            {bullet.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.comparisonTable && (
                    <div className="mt-6 overflow-x-auto border border-[#D4D4CD] bg-[#FAF9F6]">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#D4D4CD] bg-[#EBEBE6] font-mono text-[11px] uppercase tracking-wider text-[#3F4E4A]">
                            {section.comparisonTable.headers.map((header) => (
                              <th key={header} scope="col" className="px-4 py-3 font-medium">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E4DE] bg-white">
                          {section.comparisonTable.rows.map((row) => (
                            <tr key={row[0]}>
                              <td className="px-4 py-3 font-medium text-[#081E1A]">{row[0]}</td>
                              <td className="px-4 py-3 text-[#22302C]">{row[1]}</td>
                              <td className="px-4 py-3 text-[#3F4E4A]">{row[2]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.closingParagraph && (
                    <p className="mt-5 max-w-[65ch] text-base leading-[1.7] text-[#22302C]">
                      {section.closingParagraph}
                    </p>
                  )}

                  {section.orderedSteps && section.orderedSteps.length > 0 && (
                    <ol className="mt-5 max-w-[65ch] divide-y divide-[#E4E4DE] border-y border-[#E4E4DE]">
                      {section.orderedSteps.map((step, stepIndex) => (
                        <li key={step.label} className="flex items-start gap-4 py-4">
                          <span className="mt-0.5 shrink-0 font-mono text-xs font-medium text-[#CC3B23]">
                            {String(stepIndex + 1).padStart(2, '0')}
                          </span>
                          <div className="text-sm leading-relaxed text-[#22302C]">
                            <strong className="font-semibold text-[#081E1A]">
                              {step.label}:
                            </strong>{' '}
                            {step.text}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}

                  {section.checklist && section.checklist.length > 0 && (
                    <ul className="mt-6 max-w-[65ch] space-y-2.5 border-t border-[#E4E4DE] pt-5 text-sm text-[#22302C]">
                      {section.checklist.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#146C46]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {guide.faqs && guide.faqs.length > 0 && (
                <section id="faq" className="scroll-mt-24 p-7 sm:p-9">
                  <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#55635F]">
                    Frequently Asked Questions
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl text-[#081E1A] sm:text-3xl">
                    Key Procurement Questions
                  </h2>
                  <dl className="mt-5 max-w-[65ch] divide-y divide-[#E4E4DE] border-t border-[#E4E4DE]">
                    {guide.faqs.map((faq) => (
                      <div key={faq.question} className="py-5 first:pt-4 last:pb-0">
                        <dt className="text-base font-semibold text-[#081E1A]">
                          {faq.question}
                        </dt>
                        <dd className="mt-2 text-sm leading-relaxed text-[#3F4E4A]">
                          {faq.answer}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>

            <aside
              id="pre-outreach-briefing"
              className="flex flex-col items-start justify-between gap-6 border border-[#1A3F38] bg-[#081E1A] p-7 text-white antialiased sm:flex-row sm:items-center"
            >
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F2B8AB]">
                  Advisory Next Step
                </p>
                <h2 className="mt-1.5 font-display text-2xl text-white">
                  {guide.calloutHeading ?? 'Ready to evaluate or acquire under NDA?'}
                </h2>
                {guide.calloutBody && (
                  <p className="mt-2 text-sm leading-relaxed text-[#DCE8E4]">
                    {guide.calloutBody}
                  </p>
                )}
              </div>
              <Link
                href={guide.relatedCta.href}
                className="inline-flex h-11 shrink-0 items-center gap-2 bg-[#CC3B23] px-5 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                <span>{guide.relatedCta.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>

            {otherGuides.length > 0 && (
              <div className="border-t border-[#D4D4CD] pt-8">
                <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#55635F]">
                  Further Briefings
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {otherGuides.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/guides/${item.slug}`}
                      className="border border-[#D4D4CD] bg-white p-5 transition-colors hover:border-[#081E1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                    >
                      <span className="font-mono text-[11px] text-[#CC3B23]">{item.pillar}</span>
                      <div className="mt-1.5 font-display text-lg text-[#081E1A]">
                        {item.shortTitle}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
