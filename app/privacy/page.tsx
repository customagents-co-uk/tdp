import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ManageCookiesButton from '@/components/ManageCookiesButton';
import {
  buildBreadcrumbJsonLd,
  getSiteUrl,
  OG_IMAGE_PATH,
  PAGE_METADATA,
  safeJsonLdStringify,
  SITE_CONTACT_EMAIL,
} from '@/lib/seo-config';

export const metadata: Metadata = {
  title: PAGE_METADATA.privacy.title,
  description: PAGE_METADATA.privacy.description,
  alternates: { canonical: PAGE_METADATA.privacy.path },
  openGraph: {
    title: PAGE_METADATA.privacy.title,
    description: PAGE_METADATA.privacy.description,
    url: PAGE_METADATA.privacy.path,
    type: 'website',
    images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: PAGE_METADATA.privacy.title }],
  },
};

export default function PrivacyPage() {
  const siteUrl = getSiteUrl();
  const structuredData = [
    buildBreadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Privacy & Cookie Notice', path: '/privacy' },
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
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F2B8AB]">
              UK GDPR · Data Protection Act 2018 · PECR
            </p>
            <h1 className="mt-3 font-display text-4xl font-normal text-white sm:text-5xl">
              Privacy &amp; Cookie Notice
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#DCE8E4]">
              Last reviewed: November 2026 · Controller: thedomain.pro ({SITE_CONTACT_EMAIL})
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="divide-y divide-[#D4D4CD] border border-[#D4D4CD] bg-white">
              <div className="p-7 sm:p-9">
                <h2 className="font-display text-2xl text-[#081E1A]">
                  1. Brokerage &amp; Advisory Enquiry Data
                </h2>
                <div className="mt-3 max-w-[65ch] space-y-3 text-sm leading-relaxed text-[#3F4E4A]">
                  <p>
                    When you submit an offer on an owned domain, request a Strategy Sprint, initiate a Stealth Procurement mandate, or submit a domain for seller representation, we collect your name, email address, optional organization name, target domain, and commercial notes solely to evaluate and respond to your commercial request under UK GDPR legitimate interests and pre-contractual steps.
                  </p>
                  <p>
                    Enquiry records are forwarded securely from our server-side API route to our configured intake sheet and internal webhook where enabled. Enquiry details are treated as confidential business correspondence and are never transmitted to advertising networks or analytics tags.
                  </p>
                </div>
              </div>

              <div className="p-7 sm:p-9">
                <h2 className="font-display text-2xl text-[#081E1A]">
                  2. Cookies, Consent Mode v2 &amp; Non-PII Analytics
                </h2>
                <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[#3F4E4A]">
                  In compliance with the Privacy and Electronic Communications Regulations (PECR) and UK GDPR, optional analytics storage defaults to <code className="font-mono text-xs text-[#081E1A]">denied</code> via Google Consent Mode v2 until you actively accept analytics.
                </p>
                <ul className="mt-4 max-w-[65ch] list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#3F4E4A]">
                  <li>
                    <strong>Strictly Necessary Storage:</strong> <code className="font-mono text-xs">td_consent_v2</code> (localStorage) and <code className="font-mono text-xs">td_consent</code> (SameSite cookie) record your consent choice so the site does not repeatedly prompt you.
                  </li>
                  <li>
                    <strong>Optional Analytics Storage (Consent Required):</strong> When enabled, non-PII commercial interaction events (such as page views, asset category, and enquiry type) help improve service discovery. Names, email addresses, and free-text notes are stripped before any analytics dispatch.
                  </li>
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#E4E4DE] pt-4">
                  <ManageCookiesButton
                    label="Update Cookie Preferences"
                    className="inline-flex h-10 items-center bg-[#081E1A] px-4 text-xs font-medium text-white transition-colors hover:bg-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                  />
                  <Link
                    href="/"
                    className="text-xs font-medium text-[#081E1A] underline decoration-[#C6C6BE] underline-offset-4 transition-colors hover:text-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                  >
                    Return to Portfolio
                  </Link>
                </div>
              </div>

              <div className="p-7 sm:p-9">
                <h2 className="font-display text-2xl text-[#081E1A]">
                  3. Retention &amp; Your Data Rights
                </h2>
                <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[#3F4E4A]">
                  Enquiry records are retained only as long as necessary to conclude brokerage correspondence, escrow compliance obligations, or ongoing advisory mandates. Under UK GDPR you hold the right of access, rectification, erasure, restriction, objection, and portability. To exercise any right or request deletion, write to{' '}
                  <a
                    href={`mailto:${SITE_CONTACT_EMAIL}`}
                    className="font-medium text-[#081E1A] underline decoration-[#CC3B23] underline-offset-4 transition-colors hover:text-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                  >
                    {SITE_CONTACT_EMAIL}
                  </a>
                  . You also have the right to lodge a complaint with the UK Information Commissioner&apos;s Office (ICO).
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
