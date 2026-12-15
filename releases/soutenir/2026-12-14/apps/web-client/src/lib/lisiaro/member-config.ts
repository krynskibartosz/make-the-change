import 'server-only'
import { supportPilotEnabled } from '@/lib/support-pilot/config'

const CANONICAL_MEMBER_ORIGINS = new Set([
  'https://lisiaro.vercel.app',
  'https://lisiaro-soutenir-preversion.netlify.app',
])
// The preview is never inferred from a request, a branch URL or a domain suffix.
const NETLIFY_RECIPE_ORIGIN = /^https:\/\/deploy-preview-[1-9][0-9]*--lisiaro-soutenir-preversion\.netlify\.app$/

const DEFAULT_MEMBER_ORIGIN = 'https://lisiaro.vercel.app'
const MEMBER_PROVIDER = 'https://zypkqtrzchidkxzesvhw.supabase.co'

const publishableKey = /^sb_publishable_[a-zA-Z0-9_-]+$/

type MemberConfig = { url: string; key: string; origin: string; host: string; email: boolean; subject?: string }

export function memberConfig(): MemberConfig | null {
  const ownerLogin = process.env.MTC_SUPPORT_NETLIFY_OWNER_LOGIN
  if (ownerLogin !== undefined) {
    if (process.env.MTC_APP_SURFACE !== 'support' ||
        process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' || supportPilotEnabled ||
        process.env.MTC_SUPPORT_AUTH_INVITED === '1') return null
    try {
      const { origin, key, subject } = JSON.parse(ownerLogin)
      if (origin !== 'https://lisiaro-soutenir-preversion.netlify.app' ||
          typeof key !== 'string' || !publishableKey.test(key) ||
          typeof subject !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(subject)) return null
      return { url: MEMBER_PROVIDER, key, origin, host: new URL(origin).host, email: false, subject }
    } catch { return null }
  }
  const netlifyLogin = process.env.MTC_SUPPORT_NETLIFY_TEST_LOGIN
  if (netlifyLogin !== undefined) {
    if (process.env.MTC_APP_SURFACE !== 'support' ||
        process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' || supportPilotEnabled ||
        process.env.MTC_SUPPORT_AUTH_INVITED === '1') return null
    try {
      const { origin, key } = JSON.parse(netlifyLogin)
      if (typeof origin !== 'string' || !NETLIFY_RECIPE_ORIGIN.test(origin) ||
          typeof key !== 'string' || !publishableKey.test(key)) return null
      return { url: MEMBER_PROVIDER, key, origin, host: new URL(origin).host, email: false }
    } catch { return null }
  }
  const mode = process.env.MTC_SUPPORT_MEMBER_MODE
  // Explicit server-side setting; request headers never provide a callback origin.
  const origin = process.env.MTC_SUPPORT_MEMBER_ORIGIN ?? DEFAULT_MEMBER_ORIGIN
  const recipe = process.env.MTC_SUPPORT_MEMBER_NETLIFY_RECIPE_ORIGIN
  // With the opt-in present, only this one preview is accepted; not even the public origin.
  const allowedOrigin = recipe === undefined
    ? CANONICAL_MEMBER_ORIGINS.has(origin)
    : origin === recipe && NETLIFY_RECIPE_ORIGIN.test(recipe)
  const url = process.env.LISIARO_SUPABASE_URL
  const key = process.env.LISIARO_SUPABASE_PUBLISHABLE_KEY
  if (process.env.MTC_APP_SURFACE !== 'support' || process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' || supportPilotEnabled ||
      !allowedOrigin || (mode !== 'login' && mode !== 'email') || url !== MEMBER_PROVIDER || !key || !publishableKey.test(key)) return null
  return { url, key, origin, host: new URL(origin).host, email: mode === 'email' && process.env.MTC_SUPPORT_MEMBER_EMAIL_READY === '1' }
}

export function memberConfigForHost(host: string | null) {
  const config = memberConfig()
  return config && host === config.host ? config : null
}
