export const googleAttemptKey = 'lisiaro:google-sign-in'
const timeLimitMs = 5 * 60 * 1000
const noncePattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/

export const isGoogleAttemptNonce = (value: unknown): value is string => typeof value === 'string' && noncePattern.test(value)

export const googleLocale = (locale: string) => locale === 'en' || locale === 'nl' ? locale : 'fr'

export function allowsNetlifyGoogle(settings: { autoconfirm: boolean; providers: { google: boolean } }) {
  return settings.autoconfirm === false && settings.providers.google === true
}

export function googleAttemptMatches(
  raw: string | null, nonce: string, now: number, phase: 'ready' | 'started',
) {
  if (!raw || !isGoogleAttemptNonce(nonce)) return false
  try {
    const attempt = JSON.parse(raw)
    return attempt?.nonce === nonce && attempt?.phase === phase &&
      Number.isFinite(attempt.timestamp) && now >= attempt.timestamp && now - attempt.timestamp < timeLimitMs
  } catch {
    return false
  }
}

export function isGoogleIdentity(user: { provider?: string; confirmedAt?: string; email?: string } | null) {
  // For this rollout only Gmail addresses, for which Google is authoritative.
  return Boolean(user?.provider === 'google' && user?.confirmedAt && user.email &&
    /^[^\s@]+@(?:gmail|googlemail)\.com$/i.test(user.email))
}

export function onlyOAuthFragment(hash: string) {
  if (hash.length > 9600 || !hash.startsWith('#')) return false
  const allowed = new Set(['access_token', 'refresh_token', 'expires_in', 'expires_at', 'token_type'])
  const values = new URLSearchParams(hash.slice(1))
  const seen = new Set<string>()
  for (const [key] of values) {
    if (!allowed.has(key) || seen.has(key)) return false
    seen.add(key)
  }
  const accessToken = values.get('access_token')
  const refreshToken = values.get('refresh_token')
  return Boolean(accessToken && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(accessToken) &&
    refreshToken && /^[A-Za-z0-9_.-]{12,2048}$/.test(refreshToken) &&
    (values.get('token_type') ?? '').toLowerCase() === 'bearer')
}
