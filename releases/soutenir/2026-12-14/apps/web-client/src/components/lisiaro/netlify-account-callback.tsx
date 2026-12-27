'use client'

import { useEffect, useRef } from 'react'
import { netlifyIdentityAvailable, onlyConfirmationHash } from '@/lib/lisiaro/netlify-account-rules'

export function NetlifyAccountCallback({ locale }: { locale: string }) {
  const started = useRef(false)
  useEffect(() => {
    if (started.current || !netlifyIdentityAvailable(window.location.host)) return
    const fragment = window.location.hash
    const params = new URLSearchParams(fragment.slice(1))
    if (!params.has('confirmation_token')) return
    started.current = true
    const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
    const login = '/' + language + '/login?confirmation=unavailable'
    async function confirm() {
      if (!onlyConfirmationHash(fragment)) {
        window.location.replace(login)
        return
      }
      try {
        const { getSettings, handleAuthCallback, logout } = await import('@netlify/identity')
        const settings = await getSettings()
        if (settings.autoconfirm === false) {
          const result = await handleAuthCallback()
          if (result?.type === 'confirmation' && result.user?.confirmedAt) {
            window.location.replace('/' + language + '/member/netlify-account')
            return
          }
          if (result?.user) await logout()
        }
      } catch { /* do not expose the confirmation token or provider error */ }
      window.location.replace(login)
    }
    void confirm()
  }, [locale])
  return null
}
