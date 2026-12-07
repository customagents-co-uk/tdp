'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

interface HeaderProps {
  onSelectEngagement?: () => void;
}

const NAV_LINKS = [
  { href: '/#portfolio', sectionId: 'portfolio', matchPath: '/', label: 'Portfolio' },
  { href: '/services', sectionId: '', matchPath: '/services', label: 'Services' },
  { href: '/sell-domains', sectionId: '', matchPath: '/sell-domains', label: 'Sell Domains' },
  { href: '/guides', sectionId: '', matchPath: '/guides', label: 'Guides' },
  { href: '/#valuation', sectionId: 'valuation', matchPath: '', label: 'Valuation' },
];

export default function Header({ onSelectEngagement }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHomeId, setActiveHomeId] = useState<string>('top');

  const isHome = pathname === '/';

  useEffect(() => {
    if (!isHome) return;
    const ids = ['top', 'portfolio', 'services', 'process', 'valuation'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveHomeId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4D4CD] bg-[#F5F5F2]">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F2]"
          aria-label="thedomain.pro home"
        >
          <BrandLogo variant="light" className="h-8 w-auto sm:h-9" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex xl:gap-8"
        >
          {NAV_LINKS.map((link) => {
            const isActive = isHome
              ? Boolean(link.sectionId) && activeHomeId === link.sectionId
              : link.matchPath
                ? pathname === link.matchPath ||
                  (link.matchPath === '/guides' && pathname.startsWith('/guides'))
                : false;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative shrink-0 whitespace-nowrap py-1.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F2] ${
                  isActive
                    ? 'text-[#081E1A]'
                    : 'text-[#3F4E4A] hover:text-[#081E1A]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#CC3B23] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/#mandate"
            onClick={() => {
              onSelectEngagement?.();
              setMobileOpen(false);
            }}
            className="hidden h-10 shrink-0 items-center whitespace-nowrap bg-[#CC3B23] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#A32D18] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F2] sm:inline-flex"
          >
            Engage Desk
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#C6C6BE] bg-white text-[#081E1A] transition-colors duration-150 hover:bg-[#EBEBE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#D4D4CD] bg-[#F5F5F2] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-[#E4E4DE] text-sm font-medium text-[#081E1A] last:border-b-0 hover:text-[#CC3B23]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/#mandate"
              onClick={() => {
                onSelectEngagement?.();
                setMobileOpen(false);
              }}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center bg-[#CC3B23] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#A32D18]"
            >
              Engage Desk
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
