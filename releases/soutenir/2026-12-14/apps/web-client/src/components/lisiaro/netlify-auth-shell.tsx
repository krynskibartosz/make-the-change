import type { ReactNode } from 'react'
import { LisiaroBrand } from '@/components/lisiaro/brand'

const field = {
  fr: ['Ton espace Lisiaro', 'Illustration générée · Geste apicole'],
  en: ['Your Lisiaro space', 'Generated illustration · Beekeeping'],
  nl: ['Jouw Lisiaro-omgeving', 'Gegenereerde illustratie · Bijenteelt'],
} as const

export function NetlifyAuthShell({ locale, mode, title, description, compact = false, children }: {
  locale: keyof typeof field
  mode: 'login' | 'register' | 'google'
  title: string
  description?: string
  compact?: boolean
  children: ReactNode
}) {
  const titleId = 'netlify-' + mode + '-title'
  const [kicker, caption] = field[locale]
  return <div data-lisiaro-login-page data-lisiaro-auth-mode={mode} data-lisiaro-auth-compact={compact ? '' : undefined}>
    <section data-lisiaro-netlify-account={mode} aria-labelledby={titleId}>
      <a data-lisiaro-login-brand href={'/' + locale}>
        <LisiaroBrand surface="support" className="h-9 w-[132px]" />
      </a>
      <header>
        <p data-lisiaro-login-kicker>{kicker}</p>
        <h1 id={titleId}>{title}</h1>
        {description && <p data-lisiaro-login-description>{description}</p>}
      </header>
      {children}
    </section>
    {!compact && <figure data-lisiaro-login-field><figcaption>{caption}</figcaption></figure>}
  </div>
}
