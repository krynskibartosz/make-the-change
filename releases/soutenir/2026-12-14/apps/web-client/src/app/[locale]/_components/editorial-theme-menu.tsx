'use client'

import { SunMoon } from 'lucide-react'
import { LisiaroMenuTheme } from '../(site)/(home)/lisiaro-menu-theme'

const labels = { fr: 'Apparence', en: 'Appearance', nl: 'Weergave' } as const

export function EditorialThemeMenu({ locale }: { locale: string }) {
  const name = labels[locale === 'en' || locale === 'nl' ? locale : 'fr']
  return (
    <details className="lz-editorial-theme" suppressHydrationWarning onKeyDown={event => {
      if (event.key !== 'Escape' || !event.currentTarget.open) return
      event.preventDefault()
      event.stopPropagation()
      event.currentTarget.open = false
      event.currentTarget.querySelector('summary')?.focus()
    }}>
      <summary aria-label={name} title={name}><SunMoon size={18} aria-hidden="true" /></summary>
      <div className="lz-editorial-theme-panel">
        <LisiaroMenuTheme locale={locale} />
      </div>
    </details>
  )
}
