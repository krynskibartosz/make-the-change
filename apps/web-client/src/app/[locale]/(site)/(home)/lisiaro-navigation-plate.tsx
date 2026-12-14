import { LisiaroMenuTheme } from './lisiaro-menu-theme'

const navigation = [
  ['/fr/projects', 'Projets'],
  ['/fr/blog', 'Le journal'],
  ['/fr/about', 'À propos'],
  ['/fr/partners', 'Devenir partenaire'],
  ['/fr/contact', 'Contact'],
] as const

export function LisiaroNavigationLinks({ mobile = false }: { mobile?: boolean } = {}) {
  return (
    <ul className="lz-navigation-links">
      {navigation.map(([href, label], index) => (
        <li key={href}>
          <a href={href}>
            <span className="lz-nav-index" aria-hidden="true">0{index + 1}</span>
            <span className="lz-nav-name">{label}</span>
            {!mobile && <span className="lz-nav-arrow" aria-hidden="true">↗</span>}
          </a>
        </li>
      ))}
      <li className="top-menu-app"><a href="/fr/accueil">Ouvrir l’app {mobile
        ? <svg className="lz-menu-action-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" /></svg>
        : <span aria-hidden="true">↗</span>}</a></li>
    </ul>
  )
}

export function LisiaroMobileMenu() {
  return (
    <dialog id="lisiaro-mobile-menu" className="lz-mobile-menu" aria-label="Menu de navigation">
      <div className="lz-mobile-menu-inner">
        <div className="lz-mobile-menu-top">
          <span>Lisiaro</span>
          <button type="button" data-mobile-menu-close autoFocus aria-label="Fermer le menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg>
          </button>
        </div>
        <div className="lz-mobile-menu-content">
          <p className="lz-mobile-menu-kicker">Carnet de terrain</p>
          <nav aria-label="Navigation principale">
            <LisiaroNavigationLinks mobile />
          </nav>
          <LisiaroMenuTheme locale="fr" />
        </div>
        <svg className="lz-mobile-menu-rives" viewBox="0 0 640 275" aria-hidden="true" focusable="false">
          <path d="M-25 261 C170 294 192 172 310 153 S451 177 654 62 M-25 274 C181 322 224 220 335 207 S475 212 654 99" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
      </div>
    </dialog>
  )
}
