import 'server-only'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { memberConfigForHost } from './member-config'
import { createMemberClient, memberCookieOptions } from './member-client'
import { confirmedMember, isMemberCookie, RECOVERY_COOKIE } from './member-rules'

export async function getMemberClient(writable = false) {
  const config = memberConfigForHost((await headers()).get('host'))
  if (!config) return null
  const jar = await cookies()
  return createMemberClient(config, () => jar.getAll(), (items) => {
    if (writable) for (const { name, value, options } of items) jar.set(name, value, options)
  })
}

export const getCurrentMember = cache(async () => {
  if (!(await cookies()).getAll().some(cookie => isMemberCookie(cookie.name))) return null
  try {
    const config = memberConfigForHost((await headers()).get('host'))
    const client = await getMemberClient()
    if (!config || !client) return null
    const { data: { user }, error } = await client.auth.getUser()
    return error ? null : confirmedMember(user, config.subject)
  } catch { return null }
})

export async function endMemberSession() {
  const jar = await cookies()
  const client = await getMemberClient(true)
  try { await client?.auth.signOut({ scope: 'local' }) } catch { /* clear this device below */ }
  for (const { name } of jar.getAll()) {
    if (isMemberCookie(name) || name === RECOVERY_COOKIE) jar.set(name, '', { ...memberCookieOptions, maxAge: 0 })
  }
}
