import { isValidGaMeasurementId, isValidGtmId } from './security';

export type ConsentStatus = 'unset' | 'accepted' | 'rejected';

export type AnalyticsEventName =
  | 'page_view'
  | 'form_start'
  | 'form_submit'
  | 'generate_lead'
  | 'domain_enquiry'
  | 'acquisition_enquiry'
  | 'seller_enquiry'
  | 'valuation_check'
  | 'marketplace_click'
  | 'click_email'
  | 'outbound_click';

export const CONSENT_STORAGE_KEY = 'td_consent_v2';
export const CONSENT_COOKIE_NAME = 'td_consent';
export const OPEN_CONSENT_PREFERENCES_EVENT = 'td:open-consent-preferences';

const PII_FORBIDDEN_KEYS = new Set([
  'name',
  'email',
  'buyerName',
  'buyerEmail',
  'contactName',
  'contactEmail',
  'company',
  'organization',
  'notes',
  'confidentialNotes',
  'phone',
  'user_id',
]);

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function getAnalyticsConfig() {
  const rawGa = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
  const rawGtm = (process.env.NEXT_PUBLIC_GTM_ID || '').trim();
  const gaMeasurementId = isValidGaMeasurementId(rawGa) ? rawGa : '';
  const gtmId = isValidGtmId(rawGtm) ? rawGtm : '';
  return {
    gaMeasurementId,
    gtmId,
    hasExternalTagConfigured: Boolean(gaMeasurementId || gtmId),
  };
}

export function readStoredConsent(): ConsentStatus {
  if (typeof window === 'undefined') return 'unset';
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === 'accepted' || value === 'rejected') {
      return value;
    }
    return 'unset';
  } catch {
    return 'unset';
  }
}

export function writeStoredConsent(status: Exclude<ConsentStatus, 'unset'>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, status);
  } catch {
    // Ignore storage quota errors cleanly.
  }

  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${CONSENT_COOKIE_NAME}=${status}; Path=/; Max-Age=15552000; SameSite=Lax${secure}`;
  } catch {
    // Ignore cookie errors cleanly.
  }
}

export function buildConsentModePayload(status: ConsentStatus) {
  const granted = status === 'accepted';
  return {
    ad_storage: 'denied' as const,
    ad_user_data: 'denied' as const,
    ad_personalization: 'denied' as const,
    analytics_storage: granted ? ('granted' as const) : ('denied' as const),
    functionality_storage: 'granted' as const,
    security_storage: 'granted' as const,
  };
}

export function sanitizeEventParams(
  rawParams: Record<string, string | number | boolean | undefined>
): Record<string, string | number | boolean> {
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(rawParams)) {
    if (value === undefined) continue;
    if (PII_FORBIDDEN_KEYS.has(key)) continue;
    if (typeof value === 'string' && value.includes('@')) continue;
    safe[key] = value;
  }
  return safe;
}

export function syncConsentModeToDataLayer(status: ConsentStatus): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtagProxy(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  const payload = buildConsentModePayload(status);
  window.gtag('consent', status === 'unset' ? 'default' : 'update', payload);
  window.dataLayer.push({
    event: 'consent_state_update',
    consent_status: status,
    analytics_storage: payload.analytics_storage,
  });
}

export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean | undefined> = {}
): { tracked: boolean; reason?: 'ssr' | 'consent_required' } {
  if (typeof window === 'undefined') {
    return { tracked: false, reason: 'ssr' };
  }

  const consent = readStoredConsent();
  if (consent !== 'accepted') {
    return { tracked: false, reason: 'consent_required' };
  }

  const safeParams = sanitizeEventParams({
    ...params,
    page_path: window.location.pathname,
  });

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...safeParams,
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, safeParams);
  }

  return { tracked: true };
}

export function openCookiePreferences(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_CONSENT_PREFERENCES_EVENT));
}
