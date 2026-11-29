'use client';

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

interface HeaderProps {
  onSelectEngagement: () => void;
}

const NAV_LINKS = [
  { href: '#portfolio', id: 'portfolio', label: 'Portfolio' },
  { href: '#services', id: 'services', label: 'Advisory' },
  { href: '#process', id: 'process', label: 'Process' },
  { href: '#valuation', id: 'valuation', label: 'Valuation' },
];

export default function Header({ onSelectEngagement }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    const ids = ['top', ...NAV_LINKS.map((l) => l.id)];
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
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DDD2] bg-[#FAF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23]"
          aria-label="thedomain.pro home"
        >
          <BrandLogo variant="light" className="h-8 w-auto sm:h-9" />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#081E1A]'
                    : 'text-[#43524E] hover:text-[#CC3B23]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#CC3B23] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#mandate"
            onClick={() => {
              onSelectEngagement();
              setMobileOpen(false);
            }}
            className="hidden whitespace-nowrap shrink-0 rounded-sm bg-[#CC3B23] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] sm:inline-flex"
          >
            Engage Desk
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex items-center justify-center rounded-sm border border-[#D8D1C4] p-2 text-[#081E1A] transition-colors hover:bg-[#F3EFE6] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E2DDD2] bg-[#FAF9F5] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-[#081E1A] hover:text-[#CC3B23]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#mandate"
              onClick={() => {
                onSelectEngagement();
                setMobileOpen(false);
              }}
              className="mt-1 inline-flex items-center justify-center rounded-sm bg-[#CC3B23] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#A32D18]"
            >
              Engage Desk
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
