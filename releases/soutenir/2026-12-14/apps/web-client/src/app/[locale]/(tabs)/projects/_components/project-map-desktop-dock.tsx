'use client'

import { ArrowDown, ArrowLeft, ArrowUpRight, LocateFixed, MapPin, X } from 'lucide-react'
import { useLocale } from 'next-intl'
import { useEffect, useRef } from 'react'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { ProjectMapFeature } from '../_features/project-map-data'

const words = {
  fr: {
    explore: 'Explorer les projets sur la carte', count: (n: number) => `${n} projet${n === 1 ? '' : 's'} localisé${n === 1 ? '' : 's'}`,
    load: 'Chargement de la carte…', browse: 'Ouvrir l’index de la carte', back: 'Retour à l’index', wait: 'Le fond de carte se prépare',
    selected: 'Repère sélectionné', index: 'Index de la carte', close: 'Fermer le panneau de la carte', owner: 'Porteur du projet',
    impact: 'Indicateur estimé à partir du financement, non mesuré sur le terrain.', read: 'Consulter le projet',
    guide: 'Sélectionnez un lieu pour le situer sur la carte et voir son aperçu.', noPlace: 'Lieu non renseigné',
  },
  en: {
    explore: 'Explore projects on the map', count: (n: number) => `${n} mapped project${n === 1 ? '' : 's'}`,
    load: 'Loading the map…', browse: 'Open the map index', back: 'Back to the map index', wait: 'Preparing the basemap',
    selected: 'Selected location', index: 'Map index', close: 'Close the map panel', owner: 'Project lead',
    impact: 'Estimate based on funding, not measured in the field.', read: 'Open project',
    guide: 'Select a location to focus it on the map and preview its project.', noPlace: 'Location not provided',
  },
  nl: {
    explore: 'Bekijk projecten op de kaart', count: (n: number) => `${n} project${n === 1 ? '' : 'en'} op de kaart`,
    load: 'Kaart laden…', browse: 'Open de kaartindex', back: 'Terug naar de kaartindex', wait: 'De achtergrondkaart wordt geladen',
    selected: 'Geselecteerde locatie', index: 'Kaartindex', close: 'Kaartpaneel sluiten', owner: 'Projectleider',
    impact: 'Schatting op basis van financiering, niet gemeten op het terrein.', read: 'Bekijk het project',
    guide: 'Kies een locatie om ze op de kaart te zien en het project te bekijken.', noPlace: 'Locatie niet opgegeven',
  },
} as const

function featurePlace(feature: ProjectMapFeature, missing: string) {
  const { location, locationLabel } = feature.properties
  return locationLabel || (location === 'Localisation mystère' ? missing : location)
}

export function ProjectMapDesktopDock({
  projects, selection, expanded, isReady, onSelect, onOpen, onClose, onBack,
}: {
  projects: ProjectMapFeature[]
  selection: ProjectMapFeature | null
  expanded: boolean
  isReady: boolean
  onSelect: (feature: ProjectMapFeature) => void
  onOpen: () => void
  onBack: () => void
  onClose: () => void
}) {
  const locale = useLocale()
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = words[language]
  const compare = new Intl.Collator(language, { sensitivity: 'base' })
  const ordered = [...projects].sort((a, b) => compare.compare(featurePlace(a, t.noPlace), featurePlace(b, t.noPlace))
    || compare.compare(a.properties.name, b.properties.name))
  const panel = useRef<HTMLElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const panelAction = useRef<HTMLButtonElement>(null)
  const backToProject = useRef<string | null>(null)
  const listButtons = useRef(new Map<string, HTMLButtonElement>())
  const returnToList = () => {
    backToProject.current = selection?.properties.id ?? null
    focusOnRender.current = true
    onBack()
  }
  const focusOnRender = useRef(false)
  const isOpen = expanded || selection !== null
  const project = selection?.properties
  const cover = project?.imageUrl ? sanitizeImageUrl(project.imageUrl) : null

  useEffect(() => {
    const dock = panel.current
    if (!dock?.getClientRects().length) return
    if (selection) dock.scrollTop = 0
    if (!focusOnRender.current) return
    focusOnRender.current = false
    const id = backToProject.current
    backToProject.current = null
    if (id && !selection && listButtons.current.has(id)) {
      listButtons.current.get(id)?.focus()
      return
    }
    ;(isOpen ? panelAction : openButton).current?.focus({ preventScroll: true })
  }, [isOpen, selection])

  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !panel.current?.getClientRects().length) return
      event.preventDefault()
      focusOnRender.current = true
      onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  return (
    <aside id="lz-project-map-dock" ref={panel} data-project-map-desktop-dock data-project-map-open={isOpen ? 'true' : undefined} aria-label={t.explore}>
      {!isOpen ? (
        <>
        <div id="lz-project-map-contents" hidden />
        <button ref={openButton} className="lz-map-launch" type="button" disabled={!isReady}
          aria-expanded={false} aria-controls="lz-project-map-contents"
          onClick={() => { focusOnRender.current = true; onOpen() }}>
          <MapPin size={19} aria-hidden />
          <span><strong>{isReady ? t.count(projects.length) : t.load}</strong>
          <small>{isReady ? t.browse : t.wait}</small></span>
          {isReady && <ArrowDown size={16} aria-hidden />}
        </button>
        </>
      ) : (
        <div className="lz-map-contents" id="lz-project-map-contents">
          <div className="lz-map-panel-heading">
            <div className="lz-map-index-label">
              {project ? <span>{t.selected}</span> : <>
                <p>{t.count(projects.length)}</p>
                <h2>{t.index}</h2>
              </>}
            </div>
            <button className="lz-map-close" type="button" ref={panelAction} aria-label={t.close}
              onClick={() => { focusOnRender.current = true; onClose() }}><X size={18} aria-hidden /></button>
          </div>
          {project ? (
            <article>
              <button type="button" className="lz-map-back" onClick={returnToList}><ArrowLeft size={16} aria-hidden />{t.back}</button>
              {cover && <img className="lz-map-cover" src={cover} {...photoSrcSet(cover, 'fixedProjectCard')} alt="" loading="lazy" decoding="async" />}
              <p className="lz-map-place"><MapPin size={15} aria-hidden />{selection ? featurePlace(selection, t.noPlace) : t.noPlace}</p>
              <h2>{project.name}</h2>
              {project.description && <p className="lz-map-description">{project.description}</p>}
              {project.producerName && <p className="lz-map-owner"><span>{t.owner}</span> {project.producerSlug
                ? <Link href={`/producers/${project.producerSlug}`}>{project.producerName}</Link> : project.producerName}</p>}
              {locale === 'fr' && !project.pilot && project.impactValue > 0 && <div className="lz-map-estimate">
                <strong>{new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(project.impactValue)} {project.impactLabel}</strong>
                <small>{t.impact}</small>
              </div>}
              <Link className="lz-map-cta" href={`/projects/${project.slug}`}>{t.read} <ArrowUpRight size={17} aria-hidden /></Link>
            </article>
          ) : (
            <>
              <p className="lz-map-index-guide" id="lz-map-index-guide">{t.guide}</p>
              <ul className="lz-map-list" aria-describedby="lz-map-index-guide">{ordered.map(feature => {
                const { id, name, imageUrl } = feature.properties
                const image = sanitizeImageUrl(imageUrl)
                return (
                  <li key={id}>
                    <button type="button" ref={el => {
                      if (el) listButtons.current.set(id, el)
                      else listButtons.current.delete(id)
                    }} onClick={() => { focusOnRender.current = true; onSelect(feature) }}>
                      <span className="lz-map-row-media" aria-hidden="true">
                        {image ? (
                          <img src={image} {...photoSrcSet(image, 'small')} alt="" width={46} height={40} loading="lazy" decoding="async" />
                        ) : <MapPin size={16} aria-hidden />}
                      </span>
                      <span className="lz-map-row-label">
                        <small>{featurePlace(feature, t.noPlace)}</small>
                        <strong>{name}</strong>
                      </span>
                      <LocateFixed className="lz-map-row-focus" size={17} aria-hidden />
                    </button>
                  </li>
                )
              })}</ul>
            </>
          )}
        </div>
      )}
    </aside>
  )
}
