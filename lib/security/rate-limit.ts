interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateLimitBucket>();
const duplicateFingerprints = new Map<string, number>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * In-memory sliding window rate limiter for API routes (suitable for single-node/dev/demo;
 * pair with edge/Redis rate limiting in multi-region production).
 */
export function checkRateLimit(key: string, maxRequests = 12, windowMs = 60_000): RateLimitResult {
  const now = Date.now();
  const bucket = rateBuckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (bucket.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Detects identical enquiry/visit submissions within a cooldown window (default 10 minutes).
 */
export function isDuplicateSubmission(fingerprint: string, cooldownMs = 10 * 60_000): boolean {
  const now = Date.now();
  // Cleanup stale keys occasionally
  if (duplicateFingerprints.size > 500) {
    for (const [k, expiry] of duplicateFingerprints.entries()) {
      if (expiry <= now) duplicateFingerprints.delete(k);
    }
  }
  const expiresAt = duplicateFingerprints.get(fingerprint);
  if (expiresAt && expiresAt > now) {
    return true;
  }
  duplicateFingerprints.set(fingerprint, now + cooldownMs);
  return false;
}

export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local-client";
}
