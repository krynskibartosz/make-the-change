import 'server-only'
import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { SUPPORT_VERIFIED_COOKIE as cookie, supportPilotConfig } from './config'

const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/' }
type Settings = NonNullable<ReturnType<typeof supportPilotConfig>>

function clientFor(settings: Settings, token?: string) {
  return createClient(settings.url, settings.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  })
}

async function verifiedProfile(settings: Settings, token: string) {
  if (!token || token.length > 3300) return null
  const client = clientFor(settings, token)
  const { data: { user }, error } = await client.auth.getUser(token)
  if (error || !user || user.id !== settings.subject || !user.email_confirmed_at || !user.email || user.is_anonymous !== false) return null
  const { data, error: profileError } = await client.rpc('lisiaro_read_profile', { p_surface: 'admin' })
  if (profileError || data?.role !== 'admin' || typeof data?.email !== 'string' ||
      data.email.toLowerCase() !== user.email.toLowerCase() || typeof data?.displayName !== 'string') return null
  const displayName: string = data.displayName.trim()
  if (displayName.length < 2 || displayName.length > 120 || /[\u0000-\u001f]/.test(displayName)) return null
  return { displayName, email: user.email }
}

const getVerifiedContext = cache(async () => {
  const settings = supportPilotConfig()
  const token = (await cookies()).get(cookie)?.value
  if (!settings || !token) return null
  try {
    const profile = await verifiedProfile(settings, token)
    return profile ? { settings, token, profile } : null
  } catch { return null }
})

export const getSupportPilotProfile = cache(async () => {
  return (await getVerifiedContext())?.profile ?? null
})

export async function getSupportPilotAvatarAccess() {
  const context = await getVerifiedContext()
  return context ? {
    client: clientFor(context.settings, context.token),
    objectPath: `${context.settings.subject}/portrait.webp`,
    initials: context.profile.displayName.split(/\s+/u).filter(Boolean).slice(0, 2)
      .map(word => word.match(/[\p{L}\p{N}]/u)?.[0] ?? '').join('').toLocaleUpperCase(),
  } : null
}

export async function signInSupportPilot(email: string, password: string) {
  const settings = supportPilotConfig()
  if (!settings) return false
  try {
    const { data, error } = await clientFor(settings).auth.signInWithPassword({ email, password })
    const session = data?.session
    const token = session?.access_token
    if (error || !token || !session.expires_at) return false
    const maxAge = Math.min(900, session.expires_at - Math.floor(Date.now() / 1000))
    if (maxAge <= 0 || !await verifiedProfile(settings, token)) return false
    const jar = await cookies()
    jar.set(cookie, token, { ...options, maxAge })
    return true
  } catch { return false }
}

export async function signOutSupportPilot() {
  // No refresh token exists in this surface. Do not sign the person out of Studio.
  (await cookies()).set(cookie, '', { ...options, maxAge: 0 })
}
