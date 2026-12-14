'use client'

import type { ReactNode } from 'react'
import { LisiaroMenuTheme } from './lisiaro-menu-theme'

export function LandingMenu({label, navigation, locale, children}: {label: string; navigation: string; locale: string; children: ReactNode}) {
  return (
    <details className="lz-landing-menu" onKeyDown={event => {
      if (event.key !== 'Escape' || !event.currentTarget.open) return
      event.preventDefault()
      event.currentTarget.open = false
      event.currentTarget.querySelector('summary')?.focus()
    }}>
      <summary>{label} <span aria-hidden>≡</span></summary>
      <div className="lz-landing-menu-panel">
      <nav aria-label={navigation} onClick={event => {
        if (event.target instanceof Element && event.target.closest('a')) {
          const menu = event.currentTarget.closest('details')
          if (menu) menu.open = false
        }
      }}>{children}</nav>
      <LisiaroMenuTheme locale={locale} />
      </div>
    </details>
  )
}
