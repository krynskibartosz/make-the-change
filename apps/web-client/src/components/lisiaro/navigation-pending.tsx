'use client'

import { useLinkStatus } from 'next/link'
import { flushSync } from 'react-dom'
import { useLocale } from 'next-intl'
import { useEffect, useState, type ComponentPropsWithoutRef } from 'react'

const copy = { fr: 'Ouverture de la page…', en: 'Opening the page…', nl: 'Pagina openen…' }

/** Feedback for Next Link before history changes. Never blocks navigation. */
export function NavigationPending() {
  const { pending } = useLinkStatus()
  return <NavigationPendingFeedback pending={pending} />
}

function NavigationPendingFeedback({
  pending, native = false,
}: { pending: boolean; native?: boolean }) {
  const locale = useLocale()
  const [announce, setAnnounce] = useState(false)
  const [showStatic, setShowStatic] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(preference.matches)
    preference.addEventListener('change', update)
    update()
    return () => preference.removeEventListener('change', update)
  }, [])
  const staticFeedback = native || reduceMotion
  useEffect(() => {
    if (!pending || !staticFeedback) {
      setShowStatic(false)
      return
    }
    // Use a timed static reveal when motion is reduced or the old document may freeze.
    const timer = window.setTimeout(() => setShowStatic(true), 180)
    return () => window.clearTimeout(timer)
  }, [pending, staticFeedback])
  useEffect(() => {
    if (!pending) {
      setAnnounce(false)
      return
    }
    const timer = window.setTimeout(() => setAnnounce(true), 500)
    return () => window.clearTimeout(timer)
  }, [pending])

  return <>
    {pending && (!staticFeedback || showStatic) && (
      <i data-lz-link-wait aria-hidden="true" style={staticFeedback ? { opacity: .8, animation: 'none' } : undefined} />
    )}
    <i role="status" className="sr-only" aria-atomic="true">
      {pending && announce ? copy[locale === 'en' || locale === 'nl' ? locale : 'fr'] : ''}
    </i>
  </>
}

/** Keep full-document navigation for links that must escape a parallel route.
 *  Native new-tab, download and same-document behaviour is never intercepted. */
export function DocumentNavigationLink({
  children, href, onClick, ...props
}: ComponentPropsWithoutRef<'a'>) {
  const internal = typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const clear = () => setPending(false)
    window.addEventListener('pageshow', clear)
    return () => window.removeEventListener('pageshow', clear)
  }, [])

  useEffect(() => {
    if (!pending) return
    const timeout = window.setTimeout(() => setPending(false), 12000)
    return () => window.clearTimeout(timeout)
  }, [pending])

  return <a {...props} href={href} data-lz-pending-link={internal ? '' : undefined} onClick={(event) => {
    onClick?.(event)
    const link = event.currentTarget
    if (!internal || event.defaultPrevented || event.button !== 0 || event.altKey || event.metaKey ||
        event.ctrlKey || event.shiftKey || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
    const destination = new URL(link.href)
    if (destination.origin !== location.origin ||
        (destination.pathname === location.pathname && destination.search === location.search)) return
    // Commit feedback before the anchor's default action starts the document request.
    flushSync(() => setPending(true))
  }}>{children}{internal && <NavigationPendingFeedback pending={pending} native />}</a>
}
