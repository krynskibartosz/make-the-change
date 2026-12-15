'use client'

import { useEffect, useRef } from 'react'
import { netlifyIdentityAvailable } from '@/lib/lisiaro/netlify-account-rules'
import { allowsNetlifyGoogle, googleAttemptKey, googleAttemptMatches, googleIdentityDiagnostic, googleLocale, onlyOAuthFragment, rememberGoogleDiagnostic, type GoogleDiagnosticCode } from '@/lib/lisiaro/netlify-google-rules'

const copy = {
  fr: ['Connexion avec Google', 'Ouverture de la connexion…', 'Revenir à la connexion'],
  en: ['Sign in with Google', 'Opening sign-in…', 'Back to sign-in'],
  nl: ['Inloggen met Google', 'Inloggen wordt geopend…', 'Terug naar inloggen'],
} as const

export function NetlifyGoogleFlow({ locale, nonce }: { locale: string; nonce: string }) {
  const language = googleLocale(locale)
  const t = copy[language]
  const ran = useRef(false)
  const login = '/' + language + '/login'
  useEffect(() => {
    if (ran.current || !netlifyIdentityAvailable(window.location.host)) return
    ran.current = true
    const invalid = login + '?google=unavailable'
    let validatedAttempt = false
    let phase: GoogleDiagnosticCode = 'G1'
    const fail = (code: GoogleDiagnosticCode = phase) => {
      if (validatedAttempt) {
        try { rememberGoogleDiagnostic(sessionStorage, code, Date.now()) } catch { /* storage may be inaccessible */ }
      }
      try { sessionStorage.removeItem(googleAttemptKey) } catch { /* storage unavailable */ }
      window.location.replace(invalid)
    }
    void (async () => {
      try {
        const hash = window.location.hash
        const callbackPath = window.location.pathname + window.location.search
        const setFragment = (fragment: string) => window.history.replaceState(window.history.state, '', callbackPath + fragment)
        if (hash) setFragment('')
        const attempt = sessionStorage.getItem(googleAttemptKey)
        if (!googleAttemptMatches(attempt, nonce, Date.now(), hash ? 'started' : 'ready')) return fail()
        validatedAttempt = true
        if (hash && !onlyOAuthFragment(hash)) return fail('G1')
        phase = 'G2'
        const sdk = await import('@netlify/identity')
        if (!allowsNetlifyGoogle(await sdk.getSettings())) return fail('G2')
        // Don't replace a password session the user already had in this browser.
        phase = 'G3'
        if (await sdk.getUser()) return fail()
        if (!hash) {
          phase = 'G4'
          sessionStorage.setItem(googleAttemptKey, JSON.stringify({ ...JSON.parse(attempt!), phase: 'started' }))
          try {
            sdk.oauthLogin('google')
          } catch (error) {
            // @netlify/identity 2.0.1 signals its successful location change with this error.
            if (!(error instanceof sdk.AuthError) || error.message !== 'Redirecting to OAuth provider') return fail()
          }
          return
        }
        phase = 'G5'
        sessionStorage.removeItem(googleAttemptKey)
        // SDK 2.0.1 reads the fragment synchronously before processing the response.
        // Make it available only to that call, not while async verification is pending.
        const signedIn = (() => {
          setFragment(hash)
          try { return sdk.handleAuthCallback() } finally { setFragment('') }
        })()
        const result = await signedIn
        const refused = result?.type === 'oauth' ? googleIdentityDiagnostic(result.user) : 'G6'
        if (refused) {
          phase = refused
          if (result?.user) await sdk.logout()
          return fail()
        }
        window.location.replace('/' + language + '/member/netlify-account')
      } catch {
        fail()
      }
    })()
  }, [language, login, nonce])
  return <section data-mtc-auth-card className="grid gap-4 rounded-2xl border border-border bg-card p-5 text-foreground sm:p-8">
    <h1 className="text-3xl font-bold">{t[0]}</h1>
    <p role="status">{t[1]}</p>
    <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={login}>{t[2]}</a>
  </section>
}
