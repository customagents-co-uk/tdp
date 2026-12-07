export type SecurityEventKind =
  | 'rate_limit_hit'
  | 'unauthorized_access'
  | 'payload_rejected'
  | 'honeypot_triggered'
  | 'ssrf_blocked';

export interface SecurityEventEntry {
  kind: SecurityEventKind;
  route: string;
  detail: string;
  timestamp: string;
}

interface RateLimitEntry {
  count: number;
  resetAtMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  retryAfterSeconds: number;
}

const MAX_RATE_LIMIT_KEYS = 2000;
const MAX_SECURITY_EVENTS = 100;

const globalForSecurity = globalThis as unknown as {
  __tdSecurityRateLimits?: Map<string, RateLimitEntry>;
  __tdSecurityEvents?: SecurityEventEntry[];
};

function getRateLimitStore(): Map<string, RateLimitEntry> {
  if (!globalForSecurity.__tdSecurityRateLimits) {
    globalForSecurity.__tdSecurityRateLimits = new Map<string, RateLimitEntry>();
  }
  return globalForSecurity.__tdSecurityRateLimits;
}

function getSecurityEventsStore(): SecurityEventEntry[] {
  if (!globalForSecurity.__tdSecurityEvents) {
    globalForSecurity.__tdSecurityEvents = [];
  }
  return globalForSecurity.__tdSecurityEvents;
}

/**
 * Escapes HTML-sensitive characters inside JSON strings so inline
 * <script type="application/ld+json"> tags cannot break out via </script>.
 */
export function safeJsonLdStringify(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Removes C0/DEL control characters while keeping normal spaces/newlines clean.
 */
export function stripControlChars(input: string): string {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

/**
 * Validates and clamps a string payload field. Returns empty string for non-strings.
 */
export function clampCleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  const cleaned = stripControlChars(value).trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return cleaned.slice(0, maxLength).trim();
}

/**
 * Neutralizes CSV / Google Sheets formula injection by prefixing cells whose
 * first non-whitespace character starts with =, +, -, @, tab, or CR with '.
 */
export function neutralizeSpreadsheetFormula(value: string): string {
  const cleaned = stripControlChars(value);
  if (!cleaned) return '';
  const trimmedLeading = cleaned.replace(/^[\x20\t\r\n]+/, '');
  if (/^[=+\-@\t\r]/.test(trimmedLeading) || /^[\t\r]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

const GA4_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,20}$/;

export function isValidGaMeasurementId(id: string): boolean {
  return GA4_ID_PATTERN.test(id.trim());
}

export function isValidGtmId(id: string): boolean {
  return GTM_ID_PATTERN.test(id.trim());
}

const ALLOWED_GOOGLE_TOKEN_HOSTS = new Set([
  'oauth2.googleapis.com',
  'accounts.google.com',
]);

export function isAllowedGoogleTokenUri(rawUri: string): boolean {
  try {
    const parsed = new URL(rawUri.trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    if (!ALLOWED_GOOGLE_TOKEN_HOSTS.has(parsed.hostname.toLowerCase())) {
      return false;
    }
    return parsed.pathname === '/token' || parsed.pathname === '/o/oauth2/token';
  } catch {
    return false;
  }
}

function isPrivateOrReservedIpv4(hostname: string): boolean {
  const match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;

  const octets = match.slice(1).map((n) => Number(n));
  if (octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255)) {
    return true;
  }

  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local / cloud metadata 169.254.169.254
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrReservedIpv6(hostname: string): boolean {
  const normalized = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!normalized.includes(':')) return false;
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true;
  }
  if (normalized.startsWith('::ffff:')) {
    const embeddedV4 = normalized.slice('::ffff:'.length);
    return isPrivateOrReservedIpv4(embeddedV4);
  }
  return false;
}

/**
 * Validates outbound external HTTP destinations against SSRF:
 * requires HTTPS, rejects embedded credentials, localhost, internal TLDs,
 * and private/loopback/link-local metadata IPs.
 */
export function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;

    const host = parsed.hostname.toLowerCase();
    if (!host) return false;

    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === 'metadata.google.internal'
    ) {
      return false;
    }

    if (isPrivateOrReservedIpv4(host) || isPrivateOrReservedIpv6(host)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function extractClientIp(headers: Headers): string {
  const realIp = (headers.get('x-real-ip') || '').trim();
  if (realIp) return realIp.slice(0, 64);

  const forwarded = (headers.get('x-forwarded-for') || '').trim();
  if (forwarded) {
    const firstHop = forwarded.split(',')[0]?.trim();
    if (firstHop) return firstHop.slice(0, 64);
  }

  return 'local-client';
}

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
  nowMs = Date.now()
): RateLimitResult {
  const store = getRateLimitStore();

  // Prune expired buckets opportunistically and cap total map cardinality.
  if (store.size >= MAX_RATE_LIMIT_KEYS) {
    for (const [key, entry] of store.entries()) {
      if (entry.resetAtMs <= nowMs) {
        store.delete(key);
      }
    }
    if (store.size >= MAX_RATE_LIMIT_KEYS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey) {
        store.delete(oldestKey);
      }
    }
  }

  const existing = store.get(bucketKey);
  if (!existing || existing.resetAtMs <= nowMs) {
    const resetAtMs = nowMs + windowMs;
    store.set(bucketKey, { count: 1, resetAtMs });
    return {
      allowed: true,
      limit: maxRequests,
      remaining: Math.max(0, maxRequests - 1),
      resetAtMs,
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAtMs - nowMs) / 1000)
    );
    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetAtMs: existing.resetAtMs,
      retryAfterSeconds,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    limit: maxRequests,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAtMs: existing.resetAtMs,
    retryAfterSeconds: 0,
  };
}

export function resetRateLimiterForTests(): void {
  getRateLimitStore().clear();
}

export function recordSecurityEvent(
  kind: SecurityEventKind,
  route: string,
  detail: string
): void {
  const events = getSecurityEventsStore();
  events.unshift({
    kind,
    route: clampCleanText(route, 80),
    detail: clampCleanText(detail, 120),
    timestamp: new Date().toISOString(),
  });
  if (events.length > MAX_SECURITY_EVENTS) {
    events.length = MAX_SECURITY_EVENTS;
  }
}

export function getRecentSecurityEvents(): SecurityEventEntry[] {
  return [...getSecurityEventsStore()];
}
