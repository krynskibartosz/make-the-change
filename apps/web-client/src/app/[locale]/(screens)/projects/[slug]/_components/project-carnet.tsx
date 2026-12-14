'use client'

import { ArrowDown, ArrowRight, MapPin } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { ProjectDetailTab, ProjectDetailTabId } from './project-detail-tabs'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { reefRestorationAnchor } from '@/lib/lisiaro/reef-restoration'
import { isProjectCheckoutTraversal } from './project-checkout-history'
import './project-carnet.css'
import './reef-carnet.css'

export type ProducerCarnet = {
  variant?: 'reef'
  imageCaption?: string
  embeddedImageCaption?: boolean
  title: string
  headline?: [string, string]
  location: string | null
  regionNote?: string
  summary: string
  partner: string
  cover?: string
  projectHeading?: string
  hasIllustratedPlan?: boolean
  locationDetails?: ReactNode
  use: string
  simulation: boolean
  hero: ReactNode
}

const copy = {
  fr: {
    location: 'Sur le terrain', partner: 'Partenaire', label: 'Projet producteur', chapter: 'Dans cette fiche',
    place: 'Le lieu', action: 'L’action', follow: 'Le suivi', notes: 'Voir les nouvelles du terrain',
    project: 'Le projet', producer: 'Le partenaire', journal: 'Suivi et nouvelles', rewards: 'Contreparties', faq: 'FAQ',
    projectHeading: 'Le projet, sur le terrain.', who: 'Le partenaire du projet.', followHeading: 'Ce qu’on peut suivre.',
    options: 'Les options de soutien.', faqHeading: 'Avant de se décider.',
    use: 'Ce que le soutien finance', help: 'Choisir un soutien', try: 'Essayer un soutien',
    simulation: 'Aucun montant ne sera prélevé.',
    supportRail: 'Soutenir ce projet',
    visual: 'Visuel du projet',
    top: 'Revenir au début de la fiche',
  },
  en: {
    location: 'In the field', partner: 'Partner', label: 'Producer project', chapter: 'On this page',
    place: 'The place', action: 'The work', follow: 'Field updates', notes: 'See field updates',
    project: 'The project', producer: 'The partner', journal: 'Monitoring and updates', rewards: 'Rewards', faq: 'FAQ',
    projectHeading: 'The work on the ground.', who: 'The project partner.', followHeading: 'What you can follow.',
    options: 'Ways to support.', faqHeading: 'Before you decide.',
    use: 'What support funds', help: 'Choose how to support', try: 'Try the support journey',
    simulation: 'No payment will be taken.',
    supportRail: 'Support this project',
    visual: 'Project image',
    top: 'Back to the start of the project',
  },
  nl: {
    location: 'Op het terrein', partner: 'Partner', label: 'Producentenproject', chapter: 'Op deze pagina',
    place: 'De plek', action: 'Het werk', follow: 'Opvolging', notes: 'Bekijk het nieuws uit het veld',
    project: 'Het project', producer: 'De partner', journal: 'Opvolging en nieuws', rewards: 'Tegenprestaties', faq: 'FAQ',
    projectHeading: 'Het werk op het terrein.', who: 'De projectpartner.', followHeading: 'Wat je kunt volgen.',
    options: 'Manieren om te steunen.', faqHeading: 'Voor je beslist.',
    use: 'Waar je steun voor dient', help: 'Kies hoe je steunt', try: 'Verken het steuntraject',
    simulation: 'Er wordt niets afgeschreven.',
    supportRail: 'Steun dit project',
    visual: 'Beeld van het project',
    top: 'Terug naar het begin van de projectfiche',
  },
} as const

const reefCopy = {
  fr: {
    project: 'La restauration', projectHeading: 'Du support au suivi.', journal: 'Carnet de terrain',
    followHeading: 'Les nouvelles du récif.', notes: 'Voir les nouvelles publiées', methodLink: 'Voir les 3 étapes',
    rewards: 'Soutien', options: 'Un soutien sans contrepartie.',
    use: 'Ce que le soutien pourrait financer', try: 'Essayer un soutien',
  },
  en: {
    project: 'Restoration', projectHeading: 'From supports to monitoring.', journal: 'Field notebook',
    followHeading: 'Updates from the reef.', notes: 'See published updates', methodLink: 'See the 3 stages',
    rewards: 'Support', options: 'Support without a reward.',
    use: 'What support could fund', try: 'Try a contribution',
  },
  nl: {
    project: 'Rifherstel', projectHeading: 'Van drager tot opvolging.', journal: 'Veldnotities',
    followHeading: 'Nieuws van het rif.', notes: 'Bekijk gepubliceerde updates', methodLink: 'Bekijk de 3 stappen',
    rewards: 'Steun', options: 'Steun zonder tegenprestatie.',
    use: 'Wat je steun zou kunnen financieren', try: 'Probeer een bijdrage',
  },
} as const

export function ProjectCarnet({ data, tabs, funding, closed, closedLabel, locale }: {
  data: ProducerCarnet
  tabs: ProjectDetailTab[]
  funding?: ReactNode
  closed: boolean
  closedLabel: string
  locale: string
}) {
  const language = locale === 'nl' || locale === 'en' ? locale : 'fr'
  const reef = data.variant === 'reef'
  const t = { ...copy[language], ...(reef ? reefCopy[language] : null) }
  const root = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const firstAction = useRef<HTMLAnchorElement>(null)
  const anchorLock = useRef<{ id: string; top: number } | null>(null)
  const [chapter, setChapter] = useState('projet')
  const [reading, setReading] = useState(false)
  const [following, setFollowing] = useState(false)
  const original = (id: ProjectDetailTabId) => tabs.find(tab => tab.id === id)?.content
  const entries = [
    { id: 'projet', label: t.project, title: data.projectHeading ?? t.projectHeading, content: original('overview') },
    { id: 'partenaire', label: t.producer, title: t.who, content: original('producer') },
    { id: 'suivi', label: t.journal, title: t.followHeading, content: original('updates') },
    ...(closed ? [] : [{ id: 'contreparties', label: t.rewards, title: t.options, content: original('rewards') }]),
    { id: 'faq', label: t.faq, title: t.faqHeading, content: original('faq') },
  ]
  const supportLink = '#contreparties'

  useEffect(() => {
    const node = root.current
    const scroller = node?.closest<HTMLElement>('[data-mtc-project-desktop-layout]')
    if (!node || !scroller) return
    const sections = Array.from(node.querySelectorAll<HTMLElement>('[data-pc-section]'))
    let scheduled = 0
    const sync = () => {
      scheduled = 0
      const dock = scroller.closest<HTMLElement>('[data-mtc-photo-chrome-layout]')
      const inset = dock ? parseFloat(dock.style.getPropertyValue('--mtc-photo-chrome-height')) || 0 : 0
      const top = scroller.getBoundingClientRect().top + inset
      const line = top + Math.min((scroller.clientHeight - inset) * .35, 285)
      let now = sections[0]?.id ?? 'projet'
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) now = section.id
      }
      const lock = anchorLock.current
      if (lock && Math.abs(scroller.scrollTop - lock.top) <= 3) now = lock.id
      else if (lock) anchorLock.current = null
      else if (scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 2) now = sections.at(-1)?.id ?? now
      setChapter(now)
      setReading((hero.current?.getBoundingClientRect().bottom ?? Infinity) < top + 18)
      const action = firstAction.current?.getBoundingClientRect()
      setFollowing(action !== undefined && action.bottom < top + 16)
    }
    const queue = () => { if (!scheduled) scheduled = requestAnimationFrame(sync) }
    const followHash = () => {
      const hash = location.hash.slice(1)
      const nestedId = reef && (hash === reefRestorationAnchor || hash === 'reef-field-note') ? hash : undefined
      const sectionId = nestedId === 'reef-field-note' ? 'suivi'
        : nestedId === reefRestorationAnchor || hash === 'project-overview' ? 'projet'
        : hash
      const match = sections.find(s => s.id === sectionId)
      if (match) {
        const nested = nestedId ? document.getElementById(nestedId) : null
        const destination = nested && match.contains(nested) ? nested : match
        destination.scrollIntoView({ block: 'start', behavior: 'instant' })
        if (destination !== match) destination.focus({ preventScroll: true })
        anchorLock.current = { id: match.id, top: scroller.scrollTop }
      } else {
        anchorLock.current = null
        if (!location.hash) scroller.scrollTo({ top: 0, behavior: 'instant' })
      }
      queue()
    }
    const followHistory = (event: PopStateEvent) => { if (!isProjectCheckoutTraversal(event)) followHash() }
    scroller.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    window.addEventListener('popstate', followHistory)
    window.addEventListener('hashchange', followHash)
    const resize = new ResizeObserver(queue)
    resize.observe(node)
    if (location.hash) followHash()
    else queue()
    return () => {
      resize.disconnect()
      scroller.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      window.removeEventListener('popstate', followHistory)
      window.removeEventListener('hashchange', followHash)
      cancelAnimationFrame(scheduled)
    }
  }, [reef])

  const jump = (event: MouseEvent<HTMLElement>, anchor?: HTMLAnchorElement) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return
    const link = anchor ?? (event.currentTarget instanceof HTMLAnchorElement ? event.currentTarget : null)
    if (!link) return
    const id = link.hash.slice(1)
    const node = root.current?.querySelector<HTMLElement>('#' + id)
    if (!node) return
    event.preventDefault()
    if (location.hash !== '#' + id) history.pushState(history.state, '', '#' + id)
    const scroller = root.current?.closest<HTMLElement>('[data-mtc-project-desktop-layout]')
    node.scrollIntoView({ block: 'start', behavior: 'instant' })
    if (id !== 'haut-du-projet') {
      anchorLock.current = { id, top: scroller?.scrollTop ?? 0 }
      setChapter(id)
    }
    node.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true })
  }

  return (
    <div data-project-carnet data-reef-carnet={reef || undefined} data-mtc-project-desktop-tabs ref={root} className="project-carnet" data-pc-reading={reading || undefined}>
      <div className="pc-hero" id="haut-du-projet" ref={hero} data-pc-long-title={data.title.length > 38 || undefined}>
        <div className="pc-intro">
          <p className="pc-kicker"><MapPin size={16} aria-hidden="true" />{data.location ?? t.location}</p>
          <h1 tabIndex={-1} aria-label={data.title}>{data.headline ? <>{data.headline[0]} <em>{data.headline[1]}</em></> : data.title}</h1>
          {data.summary && <p className="pc-lead">{data.summary}</p>}
          <p className="pc-partner">{t.partner} : <a href="#partenaire" onClick={jump}>{data.partner}</a></p>
          {!closed && <div className="pc-hero-action">
            <a className="pc-cta" href={supportLink} onClick={jump} ref={firstAction}>{data.simulation ? t.try : t.help}<ArrowRight size={17} aria-hidden="true" /></a>
            {data.simulation && <small>{t.simulation}</small>}
          </div>}
          {reef && <a className="pc-reef-method" href={'#' + reefRestorationAnchor}>
            {reefCopy[language].methodLink}<ArrowDown size={16} aria-hidden="true" />
          </a>}
        </div>
        <figure className="pc-visual">
          <div className="pc-frame"><div className="pc-native-photo">{data.hero}</div></div>
          {!data.embeddedImageCaption && <figcaption className="pc-caption">{data.imageCaption ?? t.visual}</figcaption>}
        </figure>
      </div>
      <dl className="pc-index">
        <div><dt>{t.place}</dt><dd>{data.location ?? t.location}{data.regionNote && <span>{data.regionNote}</span>}{data.locationDetails && <div className="pc-place-detail">{data.locationDetails}</div>}</dd></div>
        <div><dt>{t.action}</dt><dd>{data.use}</dd></div>
        <div><dt>{t.follow}</dt><dd><a href="#suivi" onClick={jump}>{t.notes}<ArrowDown size={14} aria-hidden="true" /></a></dd></div>
      </dl>
      <div className="pc-grid">
        <nav className="pc-nav" aria-label={t.chapter}>
          {(reading || following) && <a className="pc-project-recap" href="#haut-du-projet" onClick={jump} aria-label={t.top}>
            {data.cover && <img src={data.cover} {...photoSrcSet(data.cover, 'small')} alt="" width={40} height={32} decoding="async" />}
            <span>{data.title}</span>
          </a>}
          <p className="pc-kicker">{t.chapter}</p>
          {entries.map((section, index) => <a className="pc-jump" aria-current={section.id === chapter ? 'location' : undefined} key={section.id} onClick={jump} href={'#' + section.id}>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{section.label}
          </a>)}
        </nav>
        <div className="pc-sections" id="contenu-du-projet">
          {entries.map((section, index) => <section key={section.id} id={section.id} data-pc-section aria-labelledby={'carnet-heading-' + section.id}>
            <p className="pc-kicker">{String(index + 1).padStart(2, '0')} / {section.label}</p>
            <h2 className="pc-chapter-title" id={'carnet-heading-' + section.id} tabIndex={-1}>{section.title}</h2>
            <div
              data-mtc-project-desktop-panel
              data-pc-content
              onClick={section.id === 'faq' ? (event) => {
                const link = event.target instanceof Element
                  ? event.target.closest<HTMLAnchorElement>('a[data-project-faq-jump]')
                  : null
                if (link) jump(event, link)
              } : undefined}
            >{section.content}</div>
          </section>)}
        </div>
        <aside className="pc-funding" aria-label={data.hasIllustratedPlan ? t.supportRail : t.use}>
          <p className="pc-kicker">{data.hasIllustratedPlan ? t.supportRail : t.use}</p>
          {!data.hasIllustratedPlan && <p className="pc-purpose">{data.use}</p>}
          {funding}
          {closed ? <p>{closedLabel}</p> : (following && <a className="pc-cta" href={supportLink} onClick={jump}>{data.simulation ? t.try : t.help}<ArrowRight size={17} aria-hidden="true" /></a>)}
        </aside>
      </div>
    </div>
  )
}
