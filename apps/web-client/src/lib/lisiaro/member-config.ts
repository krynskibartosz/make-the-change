import 'server-only'
import { supportPilotEnabled } from '@/lib/support-pilot/config'

export const MEMBER_ORIGIN = 'https://lisiaro-soutien.vercel.app'
const MEMBER_PROVIDER = 'https://zypkqtrzchidkxzesvhw.supabase.co'

export function memberConfig() {
  const mode = process.env.MTC_SUPPORT_MEMBER_MODE
  const url = process.env.LISIARO_SUPABASE_URL
  const key = process.env.LISIARO_SUPABASE_PUBLISHABLE_KEY
  if (process.env.MTC_APP_SURFACE !== 'support' || process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' || supportPilotEnabled ||
      (mode !== 'login' && mode !== 'email') || url !== MEMBER_PROVIDER || !key || !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)) return null
  return { url, key, email: mode === 'email' && process.env.MTC_SUPPORT_MEMBER_EMAIL_READY === '1' }
}
