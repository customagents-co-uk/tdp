import type { Metadata } from 'next';
import {
  Playfair_Display,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
} from 'next/font/google';
import ConsentAndAnalytics from '@/components/ConsentAndAnalytics';
import {
  getSiteUrl,
  OG_IMAGE_PATH,
  PAGE_METADATA,
  SITE_BRAND_NAME,
} from '@/lib/seo-config';
import './globals.css';

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const gscVerification = (process.env.NEXT_PUBLIC_GSC_VERIFICATION || '').trim();

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: PAGE_METADATA.home.title,
  description: PAGE_METADATA.home.description,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  verification: gscVerification ? { google: gscVerification } : undefined,
  icons: {
    icon: '/assets/aistudio/favicon_c5410ee5.svg',
    apple: '/assets/aistudio/app-icon_a7afcaef.svg',
  },
  openGraph: {
    title: PAGE_METADATA.home.title,
    description: PAGE_METADATA.home.description,
    url: '/',
    siteName: SITE_BRAND_NAME,
    locale: 'en_GB',
    type: 'website',
    images: [
      {
        url: OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: 'thedomain.pro — Direct Domain Portfolio & Stealth Procurement',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_METADATA.home.title,
    description: PAGE_METADATA.home.description,
    images: [OG_IMAGE_PATH],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        className="min-h-screen bg-[#F5F5F2] text-[#081E1A] antialiased selection:bg-[#CC3B23] selection:text-white"
        suppressHydrationWarning
      >
        {children}
        <ConsentAndAnalytics />
      </body>
    </html>
  );
}
