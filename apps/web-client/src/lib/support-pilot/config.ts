import 'server-only'

const isSoutenirMockCatalogue =
  process.env.NEXT_PUBLIC_MTC_DATA_SOURCE === 'mock' && process.env.MTC_APP_SURFACE === 'support'

export const supportPilotEnabled =
  process.env.MTC_SUPPORT_AUTH_PILOT === '1' &&
  process.env.VERCEL_ENV !== 'production' &&
  isSoutenirMockCatalogue

// Opt-in owner sign-in; the public demo entry point is not changed by this flag.
export const supportVerifiedAccountEnabled = supportPilotEnabled ||
  (process.env.MTC_SUPPORT_AUTH_INVITED === '1' && isSoutenirMockCatalogue)

export const SUPPORT_VERIFIED_COOKIE = 'lisiaro_support_pilot_access'
export const SUPPORT_VERIFIED_LOGIN = '/login?account=verified' as const

export function supportPilotConfig() {
  const subject = process.env.MTC_SUPPORT_AUTH_PILOT_SUBJECT
  const key = process.env.MTC_SUPPORT_AUTH_PILOT_KEY
  const url = process.env.MTC_SUPPORT_AUTH_PILOT_URL
  if (!supportVerifiedAccountEnabled || !subject || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(subject) || !key || !url) return null
  const dedicated = url === 'https://zypkqtrzchidkxzesvhw.supabase.co' && key.startsWith('sb_publishable_')
  const fixture = process.env.NODE_ENV === 'development' &&
    process.env.MTC_SUPPORT_AUTH_PILOT_FIXTURE === '1' &&
    /^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(url)
  return dedicated || fixture ? { subject, key, url } : null
}
