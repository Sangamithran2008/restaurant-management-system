import 'server-only'

// ============================================================================
// Rate Limiting
// ----------------------------------------------------------------------------
// Best-effort, in-memory, per-server-instance limiter. This is enough to
// blunt a casual script hammering the reservation form from one IP, but it
// is NOT a real production rate limiter: it resets on every deploy/restart
// and does not share state across multiple server instances/regions (which
// a serverless Next.js deployment on Vercel will have). For real
// production traffic, swap this for Upstash Redis + @upstash/ratelimit
// (works natively at the edge, shared state across instances) — the
// call site (`checkRateLimit`) is written so that swap is a one-file
// change, not a refactor of every Server Action that uses it.
// ============================================================================

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

// Periodic cleanup so this Map doesn't grow unbounded over a long-running
// process — irrelevant on serverless (each invocation is fresh), relevant
// for `next start` / long-lived containers.
setInterval(() => {
  const now = Date.now()
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key)
  }
}, 5 * 60 * 1000).unref?.()

/**
 * Returns true if the action is allowed, false if the limit was hit.
 * `key` should combine the action name and an identifier (IP, user id) —
 * e.g. `reservation:create:203.0.113.4`.
 */
export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }

  if (bucket.count >= limit) return false

  bucket.count += 1
  return true
}

/** Best-effort client IP extraction behind common proxies (Vercel, Cloudflare). */
export async function getClientIp(): Promise<string> {
  const { headers } = await import('next/headers')
  const h = await headers()
  return (
    h.get('x-forwarded-for')?.split(',')[0].trim() ||
    h.get('x-real-ip') ||
    'unknown'
  )
}
