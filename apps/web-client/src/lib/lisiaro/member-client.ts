import 'server-only'
import { createServerClient, type SetAllCookies } from '@supabase/ssr'
import type { memberConfig } from './member-config'
import { isMemberCookie, MEMBER_COOKIE } from './member-rules'

export const memberCookieOptions = { httpOnly: true, secure: true, sameSite: 'lax' as const, path: '/' }
type Cookies = Parameters<SetAllCookies>[0]
type MemberConfig = NonNullable<ReturnType<typeof memberConfig>>

export function createMemberClient(config: MemberConfig, read: () => { name: string; value: string }[], write: (cookies: Cookies) => void) {
  return createServerClient(config.url, config.key, {
    cookieOptions: { name: MEMBER_COOKIE, ...memberCookieOptions },
    global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, cache: 'no-store' }) },
    cookies: {
      getAll: () => read().filter(cookie => isMemberCookie(cookie.name)),
      setAll: (values: Cookies) => write(values.filter(cookie => isMemberCookie(cookie.name)).map(cookie => ({
        ...cookie, options: { ...cookie.options, ...memberCookieOptions, domain: undefined },
      }))),
    },
  })
}
