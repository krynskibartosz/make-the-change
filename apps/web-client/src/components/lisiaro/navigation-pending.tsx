'use client'

import { useLinkStatus } from 'next/link'
import { useLocale } from 'next-intl'
import { useEffect, useState } from 'react'

const copy = { fr: 'Ouverture de la page…', en: 'Opening the page…', nl: 'Pagina openen…' }

/** Feedback for Next Link before history changes. Never blocks navigation. */
export function NavigationPending() {
  const { pending } = useLinkStatus()
  const locale = useLocale()
  const [announce, setAnnounce] = useState(false)
  useEffect(() => {
    if (!pending) {
      setAnnounce(false)
      return
    }
    const timer = window.setTimeout(() => setAnnounce(true), 500)
    return () => window.clearTimeout(timer)
  }, [pending])

  return <>
    {pending && <i data-lz-link-wait aria-hidden="true" />}
    <i role="status" className="sr-only" aria-atomic="true">
      {pending && announce ? copy[locale === 'en' || locale === 'nl' ? locale : 'fr'] : ''}
    </i>
  </>
}
