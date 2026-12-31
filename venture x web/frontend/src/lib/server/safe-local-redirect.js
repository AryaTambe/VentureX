export function getSafeLocalRedirect(requestUrl, requestedNext) {
  const fallback = new URL('/dashboard', requestUrl.origin)
  if (!requestedNext?.startsWith('/') || requestedNext.startsWith('//')) return fallback

  try {
    const candidate = new URL(requestedNext, requestUrl.origin)
    return candidate.origin === requestUrl.origin ? candidate : fallback
  } catch {
    return fallback
  }
}
