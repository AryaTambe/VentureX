import 'server-only'

function first(value) {
  return value?.split(',')[0].trim() || ''
}

/**
 * The address the visitor actually used. `request.url` can hold the server's own
 * address (such as localhost) when the site runs behind a host or on a local network.
 */
export function getPublicOrigin(request) {
  const url = new URL(request.url)
  const host = first(request.headers.get('x-forwarded-host')) || request.headers.get('host')
  const protocol = first(request.headers.get('x-forwarded-proto')) || url.protocol.slice(0, -1)
  return host ? `${protocol}://${host}` : url.origin
}

/** Rejects form posts sent from other websites. */
export function isSameOriginRequest(request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === new URL(getPublicOrigin(request)).host
  } catch {
    return false
  }
}
