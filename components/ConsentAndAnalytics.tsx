'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { ShieldCheck, X } from 'lucide-react';
import {
  ConsentStatus,
  CONSENT_STORAGE_KEY,
  getAnalyticsConfig,
  OPEN_CONSENT_PREFERENCES_EVENT,
  readStoredConsent,
  syncConsentModeToDataLayer,
  trackAnalyticsEvent,
  writeStoredConsent,
} from '@/lib/analytics';

function subscribeConsent(callback: () => void) {
  const handleStorage = (e: StorageEvent) => {
    if (!e.key || e.key === CONSENT_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener('td:consent-updated', callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('td:consent-updated', callback);
  };
}

function getClientSnapshot(): ConsentStatus {
  return readStoredConsent();
}

function getServerSnapshot(): ConsentStatus {
  return 'unset';
}

function subscribeMounted() {
  return () => {};
}

export default function ConsentAndAnalytics() {
  const pathname = usePathname();
  const isClient = useSyncExternalStore(
    subscribeMounted,
    () => true,
    () => false
  );
  const consent = useSyncExternalStore(
    subscribeConsent,
    getClientSnapshot,
    getServerSnapshot
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const { gaMeasurementId, gtmId } = getAnalyticsConfig();

  useEffect(() => {
    syncConsentModeToDataLayer(consent);
  }, [consent]);

  useEffect(() => {
    const handleOpenPreferences = () => {
      setPreferencesOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_PREFERENCES_EVENT, handleOpenPreferences);
    return () => {
      window.removeEventListener(
        OPEN_CONSENT_PREFERENCES_EVENT,
        handleOpenPreferences
      );
    };
  }, []);

  useEffect(() => {
    if (consent === 'accepted') {
      trackAnalyticsEvent('page_view', {
        page_location_path: pathname,
      });
    }
  }, [pathname, consent]);

  const handleDecision = (decision: Exclude<ConsentStatus, 'unset'>) => {
    writeStoredConsent(decision);
    syncConsentModeToDataLayer(decision);
    window.dispatchEvent(new Event('td:consent-updated'));
    setPreferencesOpen(false);
    if (decision === 'accepted') {
      trackAnalyticsEvent('page_view', {
        page_location_path: pathname,
      });
    }
  };

  const showBanner = isClient && (consent === 'unset' || preferencesOpen);

  return (
    <>
      {consent === 'accepted' && gtmId && (
        <Script
          id="td-gtm-loader"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
        />
      )}

      {consent === 'accepted' && !gtmId && gaMeasurementId && (
        <>
          <Script
            id="td-ga4-loader"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
          />
          <Script id="td-ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaMeasurementId}', { anonymize_ip: true, send_page_view: false });`}
          </Script>
        </>
      )}

      {showBanner && (
        <aside
          aria-label="Cookie and analytics consent"
          data-testid="cookie-consent-banner"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-[#1A3F38] bg-[#051210] text-[#F5F5F2]"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 lg:px-8">
            <div className="flex items-start gap-2.5 sm:items-center">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B8AB] sm:mt-0" />
              <p className="text-xs leading-snug text-[#DCE8E4]">
                Essential storage preserves forms &amp; privacy settings. Optional analytics stay off until accepted.{' '}
                <Link
                  href="/privacy"
                  className="text-white underline decoration-[#CC3B23] underline-offset-4 hover:text-[#F2B8AB]"
                >
                  Privacy Notice
                </Link>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleDecision('rejected')}
                className="h-9 whitespace-nowrap border border-[#27534B] bg-[#081E1A] px-3.5 text-xs font-medium text-[#DCE8E4] transition-colors duration-150 hover:border-[#C2D4CF] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => handleDecision('accepted')}
                className="h-9 whitespace-nowrap bg-[#CC3B23] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#A32D18] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Accept Analytics
              </button>
              {consent !== 'unset' && (
                <button
                  type="button"
                  aria-label="Close cookie preferences"
                  onClick={() => setPreferencesOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center text-[#93A09C] transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
