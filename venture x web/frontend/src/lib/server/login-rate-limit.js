import { createHash } from 'node:crypto'

const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 10
const MAX_BUCKETS = 5000
const attempts = new Map()

function getClientAddress(request) {
  // The hosting proxy must overwrite/append these headers; configure trusted-proxy handling at deployment.
  const forwardedFor = request.headers.get('x-forwarded-for')
  const proxyAddress = forwardedFor?.split(',').map((value) => value.trim()).filter(Boolean).at(-1)
  return (proxyAddress || request.headers.get('x-real-ip') || 'unknown').slice(0, 128)
}

function getBucketKey(request, identifier) {
  return createHash('sha256')
    .update(`${getClientAddress(request)}\u0000${identifier.toLowerCase()}`)
    .digest('hex')
}

function pruneBuckets(now) {
  for (const [key, value] of attempts) {
    if (value.resetAt <= now) attempts.delete(key)
  }
  while (attempts.size > MAX_BUCKETS) {
    const oldestKey = attempts.keys().next().value
    if (oldestKey === undefined) break
    attempts.delete(oldestKey)
  }
}

export function checkLoginRateLimit(request, identifier, now = Date.now()) {
  const key = getBucketKey(request, identifier)
  let bucket = attempts.get(key)
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS }
  }

  if (bucket.count >= MAX_ATTEMPTS) {
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    }
  }

  bucket.count += 1
  attempts.set(key, bucket)
  if (attempts.size > MAX_BUCKETS) pruneBuckets(now)
  return { limited: false, retryAfterSeconds: 0 }
}

export function clearLoginRateLimit(request, identifier) {
  attempts.delete(getBucketKey(request, identifier))
}
