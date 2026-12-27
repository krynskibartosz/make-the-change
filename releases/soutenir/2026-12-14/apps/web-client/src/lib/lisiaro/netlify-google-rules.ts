export const googleAttemptKey = 'lisiaro:google-sign-in'
export const googleDiagnosticKey = 'lisiaro:google-diagnostic'
const diagnosticLifetimeMs = 2 * 60 * 1000
const googleDiagnosticCodes = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9'] as const
export type GoogleDiagnosticCode = (typeof googleDiagnosticCodes)[number]
type DiagnosticStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function clearGoogleDiagnostic(storage: DiagnosticStore) {
  try { storage.removeItem(googleDiagnosticKey) } catch { /* no diagnostics without storage */ }
}

// A validated local attempt is enforced by the caller. Never persist the nonce with this code.
export function rememberGoogleDiagnostic(storage: DiagnosticStore, code: GoogleDiagnosticCode, now: number) {
  if (!googleDiagnosticCodes.includes(code)) return
  try { storage.setItem(googleDiagnosticKey, JSON.stringify([code, now])) } catch { /* do not interrupt auth */ }
}

export function takeGoogleDiagnostic(storage: DiagnosticStore, now: number): GoogleDiagnosticCode | null {
  try {
    const raw = storage.getItem(googleDiagnosticKey)
    storage.removeItem(googleDiagnosticKey)
    if (!raw || raw.length > 64) return null
    const value = JSON.parse(raw)
    if (!Array.isArray(value) || value.length !== 2) return null
    const [code, issuedAt] = value
    if (!googleDiagnosticCodes.includes(code) || !Number.isSafeInteger(issuedAt) ||
        now < issuedAt || now - issuedAt >= diagnosticLifetimeMs) return null
    return code
  } catch {
    return null
  }
}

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

type GoogleUser = { provider?: string; confirmedAt?: string; email?: string }

export function googleIdentityDiagnostic(user: GoogleUser | null): 'G6' | 'G7' | 'G8' | 'G9' | null {
  if (!user) return 'G6'
  if (user.provider !== 'google') return 'G7'
  if (!user.confirmedAt) return 'G8'
  // For this rollout only Gmail addresses, for which Google is authoritative.
  if (!user.email || !/^[^\s@]+@(?:gmail|googlemail)\.com$/i.test(user.email)) return 'G9'
  return null
}

export function isGoogleIdentity(user: GoogleUser | null) {
  return googleIdentityDiagnostic(user) === null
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
