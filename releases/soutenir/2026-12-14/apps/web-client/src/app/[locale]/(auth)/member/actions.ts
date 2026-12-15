'use server'

import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { clearMockViewerSession } from '@/lib/mock/mock-session-server'
import { signOutSupportPilot } from '@/lib/support-pilot/session'
import { memberConfigForHost } from '@/lib/lisiaro/member-config'
import { memberCookieOptions } from '@/lib/lisiaro/member-client'
import { endMemberSession, getCurrentMember, getMemberClient } from '@/lib/lisiaro/member-session'
import {
  confirmedMember, memberEmail, memberLocale, memberName, memberToken, RECOVERY_COOKIE, validNewPassword,
} from '@/lib/lisiaro/member-rules'

const operations = new Set(['login','register','recover','confirm','reset','profile','logout'])
const requiresEmail = new Set(['register','recover','confirm','reset'])

async function safely<T>(call: () => Promise<T>): Promise<T | null> {
  try { return await call() } catch { return null }
}

export async function memberAction(rawLocale: string, operation: string, data: FormData) {
  const config = memberConfigForHost((await headers()).get('host'))
  const locale = memberLocale(rawLocale)
  if (!config || !operations.has(operation) || (requiresEmail.has(operation) && !config.email)) notFound()
  const client = await getMemberClient(true)
  if (!client) notFound()
  const jar = await cookies()
  const to = (view: string, status?: string) =>
    redirect('/' + locale + '/member/' + view + (status ? '?status=' + status : ''))
  const current = await getCurrentMember()
  const recoveryCookie = jar.get(RECOVERY_COOKIE)?.value
  const recoveringId = recoveryCookie === current?.id ? recoveryCookie : undefined
  if (recoveryCookie && !recoveringId) jar.set(RECOVERY_COOKIE, '', { ...memberCookieOptions, maxAge: 0 })

  if (operation === 'logout') {
    await endMemberSession()
    await clearMockViewerSession()
    await signOutSupportPilot()
    return to('login')
  }
  if (operation === 'confirm') {
    if (current || recoveringId) return to(recoveringId ? 'reset' : 'profile')
    const token = memberToken(data.get('token'))
    const type = data.get('type')
    if (!token || (type !== 'email' && type !== 'recovery')) return to('login','link')
    const verified = await safely(() => client.auth.verifyOtp({ token_hash: token, type }))
    const identity = verified && !verified.error && verified.data.session && confirmedMember(verified.data.user, config.subject)
    if (!identity) { await endMemberSession(); return to('login','link') }
    await clearMockViewerSession()
    await signOutSupportPilot()
    if (type === 'recovery') {
      jar.set(RECOVERY_COOKIE, identity.id, { ...memberCookieOptions, sameSite: 'strict', maxAge: 600 })
      return to('reset')
    }
    return to('profile')
  }
  if (operation === 'reset') {
    const password = data.get('password')
    if (!recoveringId || current?.id !== recoveringId) return to('login','link')
    if (!validNewPassword(password, data.get('repeat'))) return to('reset','password')
    const result = await safely(() => client.auth.updateUser({ password }))
    if (!result || result.error) return to('reset','unavailable')
    await endMemberSession()
    return to('login','updated')
  }
  if (operation === 'profile') {
    if (!current) return to('login')
    if (recoveringId) return to('reset')
    const name = memberName(data.get('displayName'))
    if (!name) return to('profile','name')
    const result = await safely(() => client.auth.updateUser({ data: { lisiaro_member_display_name: name } }))
    if (!result || result.error) return to('profile','unavailable')
    return to('profile','saved')
  }
  if (current || recoveringId) return to(recoveringId ? 'reset' : 'profile')
  const email = memberEmail(data.get('email'))
  if (!email) return to(operation,'email')
  if (operation === 'login') {
    const password = data.get('password')
    if (typeof password !== 'string' || password.length === 0 || password.length > 256) return to('login','invalid')
    const signed = await safely(() => client.auth.signInWithPassword({ email, password }))
    if (!signed || signed.error || !signed.data.session || !confirmedMember(signed.data.user, config.subject)) {
      await endMemberSession()
      return to('login','invalid')
    }
    await clearMockViewerSession()
    await signOutSupportPilot()
    return to('profile')
  }
  const callback = new URL('/' + locale + '/member/confirm', config.origin).href
  if (operation === 'recover') {
    await safely(() => client.auth.resetPasswordForEmail(email, { redirectTo: callback }))
    return to('recover','sent')
  }
  const password = data.get('password')
  if (!validNewPassword(password, data.get('repeat'))) return to('register','password')
  const result = await safely(() => client.auth.signUp({ email, password, options: { emailRedirectTo: callback } }))
  if (result?.data.session) {
    // Refuse to retain an account that bypassed the expected e-mail gate.
    await endMemberSession()
    return to('register','unavailable')
  }
  return to('register','sent')
}
