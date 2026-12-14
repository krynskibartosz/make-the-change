'use client'

import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { ArrowLeft, ChevronRight, Earth, Gift, Home } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import { LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import { getPathname, Link, usePathname } from '@/i18n/navigation'
import { SupportDesktopAccountMenu } from './support-desktop-account-menu'
import { installSupportPhotoChrome } from './support-photo-chrome'

const sections = [
  { id: 'home', href: '/accueil', icon: Home, fr: 'Accueil', en: 'Home', nl: 'Start' },
  { id: 'projects', href: '/projects', icon: Earth, fr: 'Projets', en: 'Projects', nl: 'Projecten' },
  { id: 'advantages', href: '/advantages', icon: Gift, fr: 'Avantages', en: 'Benefits', nl: 'Voordelen' },
  { id: 'profile', href: '/profile', icon: null, fr: 'Profil', en: 'Profile', nl: 'Profiel' },
] as const

export type SupportSection = (typeof sections)[number]['id']

function sectionForPath(path: string): SupportSection | undefined {
  const section = path.split('/').filter(Boolean)[0]
  if (section === 'accueil') return 'home'
  if (section === 'projects' || section === 'producers') return 'projects'
  if (section === 'advantages' || section === 'products') return 'advantages'
  if (section === 'profile') return 'profile'
  return undefined
}

function useLanguage() {
  const locale = useLocale()
  return locale === 'nl' || locale === 'en' ? locale : 'fr'
}

export function SupportDesktopNavigation({ section, dock = false }: { section?: SupportSection; dock?: boolean }) {
  const currentPath = usePathname()
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!nav.current || (dock && currentPath !== '/projects')) return
    return installSupportPhotoChrome(nav.current, dock)
  }, [currentPath, dock])
  const activeSection = section ?? sectionForPath(currentPath)
  const language = useLanguage()
  const label = { fr: 'Navigation principale', en: 'Main navigation', nl: 'Hoofdnavigatie' }[language]

  return (
    <header ref={nav} data-mtc-desktop-site-nav data-mtc-nav-dock={dock || undefined}>
      <nav aria-label={label}>
        <Link href="/accueil" data-mtc-nav-lockup>
          <LisiaroSupportHeaderBrand />
        </Link>
        <ul>
          {sections.map(({ id, href, icon: Icon, ...labels }) => (
            <li key={id}>
              {Icon ? (
                <Link href={href} data-lz-pending-link="" aria-current={activeSection === id ? currentPath === href ? 'page' : 'location' : undefined}>
                  <Icon size={16} aria-hidden="true" /><span>{labels[language]}</span><NavigationPending />
                </Link>
              ) : <SupportDesktopAccountMenu language={language} path={`${language}:${currentPath}`} active={activeSection==='profile'} />}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

type PartnerBreadcrumbContext = { project?: { slug: string; title: string } }
export type DetailBreadcrumbThumbnail = {
  src: string
  kind: 'project' | 'partner' | 'species' | 'advantage'
}

const tabletBreadcrumbQuery = '(48rem <= width < 64rem)'
const tabletBreadcrumbHero = {
  project: '[data-mtc-wide-project-hero]',
  partner: '[data-producer-hero]',
  species: '[data-mtc-species-hero]',
  advantage: '[data-mtc-responsive-advantage-cover]',
}

export function SupportDesktopBreadcrumb({
  section,
  fallbackHref,
  title,
  onReturn,
  partnerContext,
  thumbnail,
  settingsTrail = false,
}: {
  section: SupportSection
  fallbackHref: string
  title: string
  onReturn?: () => void
  partnerContext?: PartnerBreadcrumbContext
  thumbnail?: DetailBreadcrumbThumbnail
  settingsTrail?: boolean
}) {
  const language = useLanguage()
  const breadcrumb = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(false)
  const isPartner = Boolean(partnerContext)
  const [tabletPassedHero, setTabletPassedHero] = useState(false)
  const thumbKind = thumbnail?.kind
  const thumbSrc = thumbnail?.src

  useEffect(() => {
    if (!thumbKind || !thumbSrc || !('IntersectionObserver' in window)) return
    const shell = breadcrumb.current?.closest('[data-mtc-desktop-detail], [data-mtc-desktop-screen]')
    if (!shell) return
    const tablet = window.matchMedia(tabletBreadcrumbQuery)
    let observer: IntersectionObserver | undefined
    const connect = () => {
      observer?.disconnect()
      observer = undefined
      setTabletPassedHero(false)
      if (!tablet.matches) return
      const hero = Array.from(shell.querySelectorAll<HTMLElement>(tabletBreadcrumbHero[thumbKind]))
        .find(node => node.getBoundingClientRect().height > 0)
      // ProjectQuickView owns a nested scroll surface; other fiches scroll
      // the outer modal/page. Observe the actual ancestor of this hero.
      const root = hero?.closest<HTMLElement>('[data-modal-scroll-root], [data-mtc-wide-screen-scroll]')
      if (!hero || !root || !shell.contains(root)) return
      observer = new IntersectionObserver(([entry]) => {
        if (!entry || !tablet.matches) return
        const top = entry.rootBounds?.top ?? root.getBoundingClientRect().top
        setTabletPassedHero(entry.boundingClientRect.height > 0 && entry.boundingClientRect.bottom <= top)
      }, { root })
      observer.observe(hero)
    }
    tablet.addEventListener('change', connect)
    connect()
    return () => { observer?.disconnect(); tablet.removeEventListener('change', connect) }
  }, [thumbKind, thumbSrc, title])
  useEffect(() => {
    if (!isPartner) return
    const shell = breadcrumb.current?.closest('[data-mtc-desktop-detail]')
    const root = shell?.querySelector<HTMLElement>('[data-modal-scroll-root]')
    const heading = root?.querySelector<HTMLElement>('.lz-producer-hero h1')
    if (!root || !heading) return
    const desktop = window.matchMedia('(min-width: 64rem)')
    const update = () => setCompact(desktop.matches && heading.getBoundingClientRect().bottom <= root.getBoundingClientRect().top)
    const observer = new IntersectionObserver(update, { root })
    observer.observe(heading)
    desktop.addEventListener('change', update)
    update()
    return () => { observer.disconnect(); desktop.removeEventListener('change', update) }
  }, [isPartner, title])
  const parent = sections.find(item => item.id === section)
  const pathLabels = fallbackHref === '/products'
    ? { fr: 'Produits', en: 'Products', nl: 'Producten' }
    : fallbackHref === '/producers'
      ? (isPartner ? { fr: 'Partenaires', en: 'Partners', nl: 'Partners' } : { fr: 'Producteurs', en: 'Producers', nl: 'Producenten' })
      : fallbackHref === '/profile/biodex'
        ? { fr: 'BioDex', en: 'BioDex', nl: 'BioDex' }
        : parent
  const settingsLabel = { fr: 'Paramètres', en: 'Settings', nl: 'Instellingen' }[language]
  const label = { fr: 'Fil d’Ariane', en: 'Breadcrumb', nl: 'Broodkruimelpad' }[language]
  const parentLabel = pathLabels?.[language] ?? 'Lisiaro'
  const returnLabel = { fr: 'Retour au projet', en: 'Back to project', nl: 'Terug naar het project' }[language]
  const origin = partnerContext?.project

  return (
    <nav ref={breadcrumb} data-mtc-desktop-breadcrumb data-lz-partner-breadcrumb={isPartner || undefined}
      data-lz-partner-compact={isPartner ? compact : undefined} aria-label={label}>
      <ol>
        <li>
          {onReturn ? (
            <button type="button" onClick={onReturn}><ArrowLeft size={14} aria-hidden="true" />{parentLabel}</button>
          ) : (
            <Link href={settingsTrail ? "/profile" : fallbackHref}><ArrowLeft size={14} aria-hidden="true" />{parentLabel}</Link>
          )}
        </li>
        {settingsTrail && <li><ChevronRight size={13} aria-hidden="true" /><Link href="/profile/settings">{settingsLabel}</Link></li>}
        <li aria-current="page">
          <ChevronRight size={13} aria-hidden="true" />
          {thumbnail && (
            <span aria-hidden="true" data-lisiaro-tablet-breadcrumb-thumb={thumbnail.kind}
              data-visible={tabletPassedHero ? 'true' : undefined}>
              {tabletPassedHero && (
                <img src={thumbnail.src} alt="" draggable={false} width={22} height={22} />
              )}
            </span>
          )}
          <span>{title}</span>
        </li>
      </ol>
      {origin && (
        <a className="lz-origin-project" href={getPathname({ locale: language, href: `/projects/${origin.slug}` })} title={`${returnLabel} : ${origin.title}`}>
          <ArrowLeft size={14} aria-hidden="true" /><span>{returnLabel} : {origin.title}</span>
        </a>
      )}
    </nav>
  )
}
