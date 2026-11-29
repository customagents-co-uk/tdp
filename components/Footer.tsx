import BrandLogo from '@/components/BrandLogo';

export default function Footer() {
  return (
    <footer className="border-t border-[#183C36] bg-[#051411] text-[#DCE8E4]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo variant="dark" className="h-8 w-auto sm:h-9" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A5C0B9]">
              Principal-held domain sales paired with naming strategy and confidential off-market procurement.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F2B8AB]">
              Sections
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <li>
                <a href="#portfolio" className="text-[#DCE8E4] transition-colors hover:text-white">
                  Owned Portfolio
                </a>
              </li>
              <li>
                <a href="#services" className="text-[#DCE8E4] transition-colors hover:text-white">
                  Advisory &amp; Fees
                </a>
              </li>
              <li>
                <a href="#precedents" className="text-[#DCE8E4] transition-colors hover:text-white">
                  Closed Precedents
                </a>
              </li>
              <li>
                <a href="#process" className="text-[#DCE8E4] transition-colors hover:text-white">
                  Escrow Protocol
                </a>
              </li>
              <li>
                <a href="#valuation" className="text-[#DCE8E4] transition-colors hover:text-white">
                  Acquisition Benchmark
                </a>
              </li>
              <li>
                <a href="#mandate" className="text-[#DCE8E4] transition-colors hover:text-white">
                  Brief the Desk
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 md:text-right">
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F2B8AB]">
              Acquisition Desk
            </h3>
            <p className="mt-4 font-mono text-sm text-[#FAF9F5]">
              <a
                href="mailto:desk@thedomain.pro"
                className="underline decoration-[#27534B] underline-offset-4 transition-colors hover:decoration-[#F2B8AB]"
              >
                desk@thedomain.pro
              </a>
            </p>
            <p className="mt-1.5 text-xs text-[#A5C0B9]">
              Escrow.com Dual-Control Custody
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#183C36] pt-6 text-xs text-[#A5C0B9] sm:flex-row sm:items-center sm:gap-4">
          <p>© {new Date().getFullYear()} thedomain.pro. All rights reserved.</p>
          <p className="font-mono">Principal Inventory · Naming Strategy · Stealth Procurement</p>
        </div>
      </div>
    </footer>
  );
}
