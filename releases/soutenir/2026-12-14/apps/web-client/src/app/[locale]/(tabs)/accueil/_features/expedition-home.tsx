import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { ArrowUpRight, Compass, Gift, Leaf, MapPin, Ticket } from 'lucide-react'
import { getImageProps } from 'next/image'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { projectCatalogueAction } from '@/app/[locale]/(tabs)/projects/_features/project-catalogue-copy'
import type { AccueilProjectCard, SupportedProjectCard } from './adventure-tab'
import './expedition-home.css'

const desktop = '(min-width: 1024px)'
const transparent = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

const words = {
  fr: {
    journal: 'Carnet de terrain', title: 'Le terrain, de près.',
    intro: 'Découvrez les actions, les équipes qui les portent et ce que votre soutien pourrait financer.',
    feature: 'Projet à découvrir', next: 'Un autre terrain', read: 'Voir le projet',
    projects: 'Voir les projets', projectsBody: 'Comparez les actions et les besoins.',
    map: 'Ouvrir la carte', mapBody: 'Situez les projets et leurs partenaires.',
    benefits: 'Avantages partenaires', benefitsBody: 'Découvrez les expériences et offres.',
    navigation: 'Explorer Lisiaro', follow: 'Vos projets suivis', update: 'Consulter le carnet',
    demo: 'Suivi de démonstration', balance: 'Crédits Impact', demoBalance: 'Solde de démonstration',
  },
  en: {
    journal: 'Field notebook', title: 'Closer to the field.',
    intro: 'Discover the projects, the teams behind them and what your support could fund.',
    feature: 'Project to discover', next: 'Another place to explore', read: 'View project',
    projects: 'View projects', projectsBody: 'Compare actions and funding needs.',
    map: 'Open the map', mapBody: 'Locate projects and their partners.',
    benefits: 'Partner benefits', benefitsBody: 'Explore experiences and offers.',
    navigation: 'Explore Lisiaro', follow: 'Projects you follow', update: 'Open the field notebook',
    demo: 'Demo follow-up', balance: 'Impact Credits', demoBalance: 'Demo balance',
  },
  nl: {
    journal: 'Veldnotities', title: 'Dichter bij het terrein.',
    intro: 'Ontdek de projecten, de teams erachter en wat je steun zou kunnen financieren.',
    feature: 'Project om te ontdekken', next: 'Een ander terrein', read: 'Bekijk het project',
    projects: 'Bekijk de projecten', projectsBody: 'Vergelijk acties en wat ze nodig hebben.',
    map: 'Open de kaart', mapBody: 'Lokaliseer projecten en hun partners.',
    benefits: 'Partnervoordelen', benefitsBody: 'Ontdek ervaringen en aanbiedingen.',
    navigation: 'Ontdek Lisiaro', follow: 'Projecten die je volgt', update: 'Open de veldnotities',
    demo: 'Voorbeeld van opvolging', balance: 'Impactkredieten', demoBalance: 'Voorbeeldsaldo',
  },
} as const

type ExpeditionHomeProps = {
  locale: string
  headlineProject: AccueilProjectCard | null
  recommendedProject: AccueilProjectCard | null
  supportedProjects: SupportedProjectCard[]
  impactPoints: number
  isDemo: boolean
}

function FieldPhoto({ src, hero = false }: { src: string | null; hero?: boolean }) {
  const safe = sanitizeImageUrl(src)
  if (!safe) return null

  const optimized = safe.startsWith('/') && !safe.startsWith('//')
    ? getImageProps({
      src: safe, alt: '', width: 1400, height: 1000,
      sizes: hero ? '(min-width: 1330px) 640px, 49vw' : '(min-width: 1280px) 272px, 220px',
    }).props
    : null

  return (
    <picture className="expedition-photo">
      <source media={desktop} srcSet={optimized?.srcSet ?? safe} sizes={optimized?.sizes} />
      <img src={transparent} alt="" decoding="async" loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} />
    </picture>
  )
}

export function ExpeditionHome({ locale, headlineProject, recommendedProject, supportedProjects, impactPoints, isDemo }: ExpeditionHomeProps) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const copy = words[language]
  const byRecent = [...supportedProjects].sort((a, b) => {
    const left = isDemo ? a.supportedAt : a.latestUpdate?.postedAt ?? a.supportedAt
    const right = isDemo ? b.supportedAt : b.latestUpdate?.postedAt ?? b.supportedAt
    return right.localeCompare(left)
  })
  const seen = new Set<string>()
  const tracked = byRecent.filter(project => {
    if (seen.has(project.slug)) return false
    seen.add(project.slug)
    return true
  })
  const trackedUrls = new Set(tracked.map(project => project.href))
  const candidates = [headlineProject, recommendedProject].filter((p): p is AccueilProjectCard => p !== null && !trackedUrls.has(p.href))
  const headline = candidates[0]
  const alternate = candidates.find(p => p.href !== headline?.href)
  const alternateAction = alternate && projectCatalogueAction(alternate.href.split('/').at(-1) ?? '', language)
  const DiscoveryHeading = tracked.length > 0 ? 'h2' : 'h1'
  const links = [
    { href: '/projects', title: copy.projects, body: copy.projectsBody, Icon: Leaf, primary: true },
    { href: '/projects?view=map', title: copy.map, body: copy.mapBody, Icon: Compass, primary: false },
    { href: '/advantages/catalog', title: copy.benefits, body: copy.benefitsBody, Icon: Gift, primary: false },
  ] as const

  return (
    <div data-mtc-expedition-home data-app-home-brief className="hidden">
      <header className="expedition-edition">
        <p><span aria-hidden="true" />{copy.journal}</p>
        {impactPoints > 0 ? (
          <Link href="/advantages/balance" prefetch={false} className="expedition-balance">
            <Ticket size={16} aria-hidden="true" />
            <span>{new Intl.NumberFormat(language).format(impactPoints)} {copy.balance}</span>
            {isDemo && <small>{copy.demoBalance}</small>}
          </Link>
        ) : null}
      </header>

      {tracked.length > 0 ? (
        <section className="expedition-follow" aria-labelledby="soutenir-home-following">
          <div className="expedition-follow-heading">
            <h1 id="soutenir-home-following">{copy.follow}</h1>
            {isDemo && <p className="expedition-label">{copy.demo}</p>}
          </div>
          <ul className="expedition-follow-list">
            {tracked.map(project => (
              <li key={project.slug}>
                <Link
                  href={!isDemo && project.latestUpdate ? project.href + '#suivi' : project.href}
                  prefetch={false}
                >
                  <span>{project.name}<small>{!isDemo && project.latestUpdate ? project.latestUpdate.title : copy.update}</small></span>
                  <ArrowUpRight aria-hidden="true" size={17} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="expedition-lead" aria-labelledby="expedition-title">
        <div className="expedition-brief">
          <DiscoveryHeading id="expedition-title">{copy.title}</DiscoveryHeading>
          <p className="expedition-intro">{copy.intro}</p>
        </div>

        {headline ? (
          <Link data-lz-pending-link="" href={headline.href} prefetch={false} className="expedition-cover">
            <FieldPhoto src={headline.imageUrl} hero />
            <div className="expedition-caption">
              <div>
                <p className="expedition-label">{copy.feature} <span aria-hidden="true">·</span> {headline.location}</p>
                <h2>{headline.name}</h2>
              </div>
              <span className="expedition-cover-action">{copy.read}<ArrowUpRight size={17} aria-hidden="true" /></span>
            </div><NavigationPending /></Link>
        ) : null}
      </section>

      <nav className="expedition-index" aria-label={copy.navigation}>
        {links.map(({ href, title, body, Icon, primary }) => (
          <Link data-lz-pending-link="" href={href} key={href} prefetch={false} className="expedition-shortcut" data-home-primary={primary || undefined}>
            <Icon size={21} aria-hidden="true" />
            <div><h2>{title}</h2><p>{body}</p></div>
            <ArrowUpRight size={17} aria-hidden="true" /><NavigationPending /></Link>
        ))}
      </nav>

      {alternate ? (
        <article className="expedition-secondary" aria-labelledby="expedition-secondary-title">
          <Link href={alternate.href} prefetch={false}>
            <FieldPhoto src={alternate.imageUrl} />
            <div className="expedition-secondary-copy">
              <p className="expedition-label">{copy.next}</p>
              <h2 id="expedition-secondary-title">{alternate.name}</h2>
              <p className="expedition-location"><MapPin size={15} aria-hidden="true" />{alternate.location}</p>
              {alternateAction && <p className="expedition-secondary-action">{alternateAction}</p>}
            </div>
            <ArrowUpRight size={20} aria-hidden="true" className="expedition-secondary-arrow" />
          </Link>
        </article>
      ) : null}
    </div>
  )
}
