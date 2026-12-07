'use client';

import { openCookiePreferences } from '@/lib/analytics';

interface ManageCookiesButtonProps {
  className?: string;
  label?: string;
}

export default function ManageCookiesButton({
  className = 'text-left text-xs text-[#C2D4CF] underline decoration-[#27534B] underline-offset-4 transition-colors hover:text-white hover:decoration-[#F2B8AB]',
  label = 'Cookie Preferences',
}: ManageCookiesButtonProps) {
  return (
    <button
      type="button"
      onClick={() => openCookiePreferences()}
      className={className}
    >
      {label}
    </button>
  );
}
