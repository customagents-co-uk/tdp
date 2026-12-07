import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import ManageCookiesButton from '@/components/ManageCookiesButton';

export default function Footer() {
  return (
    <footer className="border-t border-[#1A3F38] bg-[#051210] text-[#DCE8E4] antialiased">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <BrandLogo variant="dark" className="h-8 w-auto sm:h-9" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C2D4CF]">
              Principal-held domain sales paired with naming strategy, seller representation, and confidential off-market procurement.
            </p>
          </div>

          <div className="md:col-span-5">
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F2B8AB]">
              Architecture &amp; Advisory
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <li>
                <Link
                  href="/#portfolio"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Owned Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Brokerage &amp; Fees
                </Link>
              </li>
              <li>
                <Link
                  href="/sell-domains"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Sell Your Domains
                </Link>
              </li>
              <li>
                <Link
                  href="/guides"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Strategy Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/#process"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Escrow Protocol
                </Link>
              </li>
              <li>
                <Link
                  href="/#valuation"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Acquisition Benchmark
                </Link>
              </li>
              <li>
                <Link
                  href="/#mandate"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Brief the Desk
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-[#DCE8E4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  Privacy &amp; Cookies
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 md:text-right">
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F2B8AB]">
              Acquisition Desk
            </h3>
            <p className="mt-4 font-mono text-sm text-white">
              <a
                href="mailto:desk@thedomain.pro"
                className="underline decoration-[#27534B] underline-offset-4 transition-colors hover:decoration-[#F2B8AB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                desk@thedomain.pro
              </a>
            </p>
            <p className="mt-1.5 text-xs text-[#93A09C]">
              Escrow.com Dual-Control Custody
            </p>
            <div className="mt-4 md:flex md:justify-end">
              <ManageCookiesButton />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#1A3F38] pt-6 text-xs text-[#93A09C] sm:flex-row sm:items-center sm:gap-4">
          <p>© {new Date().getFullYear()} thedomain.pro. All rights reserved.</p>
          <p className="font-mono">Principal Inventory · Naming Strategy · Stealth Procurement</p>
        </div>
      </div>
    </footer>
  );
}
