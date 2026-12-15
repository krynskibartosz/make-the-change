import { memberConfigForHost } from '@/lib/lisiaro/member-config'
import { createMemberClient } from '@/lib/lisiaro/member-client'
import { isMemberCookie } from '@/lib/lisiaro/member-rules'
import type { SetAllCookies } from '@supabase/ssr'
import { defaultLocale, isLocale, locales } from '@make-the-change/core/i18n'
import { type CookieOptions, createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { getSurfaceRedirect } from '@/lib/app-surface'
import { SUPPORT_VERIFIED_COOKIE, supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { MOCK_AUTH_COOKIE_NAME } from '@/lib/mock/mock-session'
import { isMockDataSource } from '@/lib/mock/data-source'

const handleI18nRouting = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
})

function isPublicPartnerPage(pathname: string) {
  const [locale, path, ...remaining] = pathname.split('/').filter(Boolean)
  return isLocale(locale ?? '') && path === 'partners' && remaining.length === 0
}

export async function proxy(request: NextRequest) {
  const isLearn = process.env.MTC_APP_SURFACE === 'learn'
  const destination = getSurfaceRedirect(request.nextUrl.pathname, isLearn ? 'learn' : 'support')
  if (destination) {
    return NextResponse.redirect(new URL(destination, request.url))
  }

  const member = memberConfigForHost(request.headers.get('host'))
  if (member && request.cookies.getAll().some(cookie => isMemberCookie(cookie.name))) {
    const changed: Parameters<SetAllCookies>[0] = []
    const client = createMemberClient(member, () => request.cookies.getAll(), (items) => {
      for (const cookie of items) {
        request.cookies.set(cookie.name, cookie.value)
        changed.push(cookie)
      }
    })
    try { await client.auth.getUser() } catch { /* the private page independently verifies identity */ }
    const response = handleI18nRouting(request)
    for (const { name, value, options } of changed) response.cookies.set(name, value, options)
    response.cookies.delete(MOCK_AUTH_COOKIE_NAME)
    response.headers.set('Cache-Control', 'private, no-store')
    return response
  }
  const response = handleI18nRouting(request)

  if (supportPilotEnabled || (supportVerifiedAccountEnabled && request.cookies.has(SUPPORT_VERIFIED_COOKIE))) {
    // Drop legacy mock identities before they can affect client-only demo UI.
    if (request.cookies.has(MOCK_AUTH_COOKIE_NAME)) response.cookies.delete(MOCK_AUTH_COOKIE_NAME)
    return response
  }

  // This public page never renders session-dependent content.
  if (isLearn || isMockDataSource || isPublicPartnerPage(request.nextUrl.pathname)) return response

  // 2. Initialize Supabase client and manage cookies on the response
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          // Update the request cookies (for immediate access in this request context)
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }

          // Update the response cookies (to persist in the browser)
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
        },
      },
    },
  )

  // 3. Refresh the session
  // This will trigger the `setAll` method above if the session needs refreshing
  await supabase.auth.getUser()

  return response
}

export const config = {
  matcher: [
    '/',
    // Match all other paths that are not API routes or static files
    '/((?!api|_next|.*\\..*).*)',
  ],
}
