'use client'

import { useEffect, useId, useRef } from 'react'
import { attachLisiaroMobileMenu } from './lisiaro-menu-mobile'
import { LisiaroMenuGlyph, LisiaroMobileMenu, LisiaroNavigationLinks, lisiaroMenuLabel, type MarketingHref } from './lisiaro-navigation-plate'

export function LisiaroMarketingCompact({ locale, active, nested }: { locale: string; active?: MarketingHref; nested?: boolean }) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const controller = new AbortController()
    attachLisiaroMobileMenu(root, controller.signal)
    return () => controller.abort()
  }, [])
  return (
    <div ref={ref} className="lz-marketing-compact">
      <details className="top-menu">
        <summary aria-label={lisiaroMenuLabel(locale)}><LisiaroMenuGlyph /></summary>
        <nav className="lz-marketing-fallback" aria-label={lisiaroMenuLabel(locale)}><LisiaroNavigationLinks locale={locale} active={active} nested={nested} mobile /></nav>
      </details>
      <LisiaroMobileMenu id={id} locale={locale} active={active} nested={nested} />
    </div>
  )
}
