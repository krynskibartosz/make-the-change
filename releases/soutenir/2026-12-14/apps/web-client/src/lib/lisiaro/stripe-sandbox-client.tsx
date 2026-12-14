'use client'

import { useLocale } from 'next-intl'
import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { isSandboxLocale, isStripeHostedCheckout, sandboxCheckoutPath, sandboxCopy, type SandboxChoice } from './stripe-sandbox-contract'

const Enabled = createContext(false)

export function StripeSandboxProvider({ children }: PropsWithChildren) {
  return <Enabled.Provider value={true}>{children}</Enabled.Provider>
}

export function useStripeSandboxCheckout() {
  const enabled = useContext(Enabled)
  const lang = useLocale()
  const locale = isSandboxLocale(lang) ? lang : 'fr'
  const copy = sandboxCopy(locale)
  const request = useRef<{ choice: string; attempt: string; created: number } | null>(null)
  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const [errorCode, setErrorCode] = useState<null | 'error' | 'changed' | 'access'>(null)
  useEffect(() => {
    if (!enabled) return
    const reset = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      busy.current = false
      setPending(false)
    }
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [enabled])

  async function open(choice: SandboxChoice) {
    if (!enabled || busy.current) return
    busy.current = true
    let leaving = false
    setPending(true)
    setErrorCode(null)
    try {
      const signature = JSON.stringify(choice)
      const now = Date.now()
      if (!request.current || request.current.choice !== signature || now - request.current.created > 9 * 60_000) {
        request.current = { choice: signature, attempt: crypto.randomUUID(), created: now }
      }
      const { attempt, created } = request.current
      const result = await fetch(sandboxCheckoutPath, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
        signal: AbortSignal.timeout(20_000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...choice, locale, attempt, created }),
      })
      if (!result.ok) {
        setErrorCode(result.status === 409 ? 'changed' : result.status === 403 || result.status === 404 ? 'access' : 'error')
        return
      }
      const { url } = await result.json()
      if (!isStripeHostedCheckout(url)) throw new Error('test checkout URL invalid')
      window.location.assign(url)
      leaving = true
    } catch {
      setErrorCode('error')
    } finally {
      if (!leaving) {
        busy.current = false
        setPending(false)
      }
    }
  }
  return { enabled, open, label: copy.label, notice: copy.notice, error: errorCode ? copy[errorCode] : null, pending }
}
