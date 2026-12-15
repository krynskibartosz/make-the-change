import { LisiaroMenuTheme } from './lisiaro-menu-theme'
import './lisiaro-marketing-menu.css'

const localized = {
  fr: { nav: ['Projets', 'Le journal', 'À propos', 'Devenir partenaire', 'Contact'], app: 'Ouvrir l’app', menu: 'Menu de navigation', close: 'Fermer le menu', kicker: 'Carnet de terrain' },
  en: { nav: ['Projects', 'Journal', 'About', 'Become a partner', 'Contact'], app: 'Open the app', menu: 'Navigation menu', close: 'Close menu', kicker: 'Field journal' },
  nl: { nav: ['Projecten', 'Dagboek', 'Over ons', 'Partner worden', 'Contact'], app: 'Open de app', menu: 'Navigatiemenu', close: 'Menu sluiten', kicker: 'Veldnotities' },
} as const
const labels = (locale: string) => localized[locale === 'en' || locale === 'nl' ? locale : 'fr']
const navigation = ['/projects', '/blog', '/about', '/partners', '/contact'] as const
export type MarketingHref = typeof navigation[number]

export function LisiaroMenuGlyph() {
  return <svg className="menu-touch-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M6 9h12M6 15h12" /></svg>
}

export function lisiaroMenuLabel(locale: string) {
  return labels(locale).menu
}

export function LisiaroNavigationLinks({ mobile = false, locale = 'fr', active, nested = false }: { mobile?: boolean; locale?: string; active?: MarketingHref; nested?: boolean } = {}) {
  const t = labels(locale)
  return (
    <ul className="lz-navigation-links">
      {navigation.map((href, index) => (
        <li key={href}>
          <a href={`/${locale}${href}`} aria-current={href === active ? nested ? 'location' : 'page' : undefined}>
            <span className="lz-nav-index" aria-hidden="true">0{index + 1}</span>
            <span className="lz-nav-name">{t.nav[index]}</span>
            {!mobile && <span className="lz-nav-arrow" aria-hidden="true">↗</span>}
          </a>
        </li>
      ))}
      <li className="top-menu-app"><a href={`/${locale}/accueil`}>{t.app} {mobile
        ? <svg className="lz-menu-action-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" /></svg>
        : <span aria-hidden="true">↗</span>}</a></li>
    </ul>
  )
}

export function LisiaroMobileMenu({ id = "lisiaro-mobile-menu", locale = "fr", active, nested }: { id?: string; locale?: string; active?: MarketingHref; nested?: boolean } = {}) {
  const t = labels(locale)
  return (
    <dialog id={id} className="lz-mobile-menu" aria-label={t.menu}>
      <div className="lz-mobile-menu-inner">
        <div className="lz-mobile-menu-top">
          <span>Lisiaro</span>
          <button type="button" data-mobile-menu-close autoFocus aria-label={t.close}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg>
          </button>
        </div>
        <div className="lz-mobile-menu-content">
          <p className="lz-mobile-menu-kicker">{t.kicker}</p>
          <nav aria-label={t.menu}>
            <LisiaroNavigationLinks mobile locale={locale} active={active} nested={nested} />
          </nav>
          <LisiaroMenuTheme locale={locale} />
        </div>
        <svg className="lz-mobile-menu-rives" viewBox="0 0 640 275" aria-hidden="true" focusable="false">
          <path d="M-25 261 C170 294 192 172 310 153 S451 177 654 62 M-25 274 C181 322 224 220 335 207 S475 212 654 99" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
      </div>
    </dialog>
  )
}
