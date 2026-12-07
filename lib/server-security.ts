import crypto from 'node:crypto';

/**
 * Constant-time string comparison using SHA-256 digests to eliminate
 * length-oracle leaks and avoid timingSafeEqual length mismatch errors.
 */
export function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Verifies Authorization: Bearer <token> against server-only ADMIN_DESK_TOKEN.
 * Fails closed whenever ADMIN_DESK_TOKEN is unset or shorter than 16 chars.
 */
export function isAuthorizedAdminBearer(authHeader: string | null): boolean {
  const configuredToken = (process.env.ADMIN_DESK_TOKEN || '').trim();
  if (configuredToken.length < 16) {
    return false;
  }
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const supplied = authHeader.slice('Bearer '.length).trim();
  if (!supplied) return false;
  return timingSafeEqualString(supplied, configuredToken);
}
