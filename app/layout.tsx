import type { Metadata } from 'next';
import {
  Newsreader,
  Playfair_Display,
  DM_Sans,
  IBM_Plex_Mono,
  Inter,
} from 'next/font/google';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.APP_URL && process.env.APP_URL.startsWith('http')
      ? process.env.APP_URL
      : 'https://thedomain.pro'
  ),
  title: 'thedomain.pro — Direct Domain Portfolio, Strategy & Procurement',
  description:
    'Acquire curated owner-held domains with zero buyer commission, or retain our strategy and stealth procurement desk to name, clear, and negotiate off-market domains.',
  icons: {
    icon: '/assets/aistudio/favicon_c5410ee5.svg',
    apple: '/assets/aistudio/app-icon_a7afcaef.svg',
  },
  openGraph: {
    title: 'thedomain.pro — Direct Domain Portfolio, Strategy & Procurement',
    description:
      'Direct owner domain acquisitions with 0% buyer markup, plus fixed-fee naming strategy and stealth off-market procurement.',
    type: 'website',
    images: ['/assets/aistudio/og-card_377b884e.svg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'thedomain.pro — Direct Domain Portfolio, Strategy & Procurement',
    description:
      'Direct owner domain acquisitions with 0% buyer markup, plus fixed-fee naming strategy and stealth off-market procurement.',
    images: ['/assets/aistudio/og-card_377b884e.svg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${playfairDisplay.variable} ${dmSans.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body
        className="min-h-screen bg-[#FAF9F5] text-[#081E1A] antialiased selection:bg-[#CC3B23] selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
