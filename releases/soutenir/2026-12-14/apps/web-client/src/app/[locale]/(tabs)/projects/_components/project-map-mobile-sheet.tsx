'use client'

import { ArrowUpRight, ChevronDown, ChevronRight, ChevronUp, List, MapPin, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useSyncExternalStore, type PointerEvent } from 'react'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { HABEEBEE_PATHS } from '@/lib/media/habeebee'
import { ILANGA_PATHS } from '@/lib/media/ilanga'
import { TRILOGY_PATHS } from '@/lib/media/trilogy'
import type { ProjectMapFeature } from '../_features/project-map-data'
import { mapLoadingCopy } from './map-loading'
import './project-map-mobile-sheet.css'

export type MapSheetLevel = 0 | 1 | 2
const shortQuery = '(max-height: 480px)'
const narrowQuery = '(width < 64rem)'
const getShort = () => window.matchMedia(shortQuery).matches
const getServerShort = () => false
function subscribeShort(onStoreChange: () => void) {
  const match = window.matchMedia(shortQuery)
  match.addEventListener('change', onStoreChange)
  return () => match.removeEventListener('change', onStoreChange)
}

const partnerLogos = new Map([
  ['habeebee-belgique', HABEEBEE_PATHS.identity.logo],
  ['ilanga-nature', ILANGA_PATHS.identity.logo],
  ['trilogy-ocean-restoration', TRILOGY_PATHS.identity.logo],
])

const wording = {
  fr: {
    count: (n: number) => `${n.toLocaleString('fr-FR')} projet${n === 1 ? ' localisé' : 's localisés'}`,
    sheet: 'Projets sur la carte', hint: 'Touchez un repère ou explorez les projets.',
    expand: 'Agrandir le panneau', shrink: 'Réduire le panneau', clear: 'Revenir aux projets sur la carte',
    project: 'Voir le projet', partner: 'Partenaire', pilot: 'Projet illustratif', zoom: 'Zoom de la carte', zoomIn: 'Zoom avant', zoomOut: 'Zoom arrière',
    stack: (n: number) => `${n.toLocaleString('fr-FR')} projets sur ce repère`,
    stackHint: 'Choisis le projet à découvrir.', clearStack: 'Afficher tous les projets sur la carte',
    levels: ['Repère', 'Aperçu', 'Détail'],
  },
  en: {
    count: (n: number) => `${n.toLocaleString('en-GB')} mapped project${n === 1 ? '' : 's'}`,
    sheet: 'Projects on the map', hint: 'Tap a pin or explore the projects.',
    expand: 'Expand panel', shrink: 'Reduce panel', clear: 'Back to projects on the map',
    project: 'View project', partner: 'Partner', pilot: 'Illustrative project', zoom: 'Map zoom', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
    stack: (n: number) => `${n.toLocaleString('en-GB')} projects on this pin`,
    stackHint: 'Choose a project to explore.', clearStack: 'Show all projects on the map',
    levels: ['Compact', 'Preview', 'Details'],
  },
  nl: {
    count: (n: number) => `${n.toLocaleString('nl-BE')} project${n === 1 ? '' : 'en'} op de kaart`,
    sheet: 'Projecten op de kaart', hint: 'Tik op een markering of verken de projecten.',
    expand: 'Paneel vergroten', shrink: 'Paneel verkleinen', clear: 'Terug naar de projecten op de kaart',
    project: 'Bekijk het project', partner: 'Partner', pilot: 'Voorbeeldproject', zoom: 'Kaartzoom', zoomIn: 'Inzoomen', zoomOut: 'Uitzoomen',
    stack: (n: number) => `${n.toLocaleString('nl-BE')} projecten bij deze markering`,
    stackHint: 'Kies een project om te bekijken.', clearStack: 'Toon alle projecten op de kaart',
    levels: ['Compact', 'Overzicht', 'Details'],
  },
} as const

export function mapSheetCopy(locale: string) {
  return locale === 'en' || locale === 'nl' ? wording[locale] : wording.fr
}

export function ProjectMapMobileSheet({
  locale, projects, selected, stackKey, level, onLevel, onSelect, onClear, onClearStack, onList, onPanelLayout,
}: {
  locale: string
  projects: ProjectMapFeature[]
  selected: ProjectMapFeature | null
  stackKey: string | null
  level: MapSheetLevel
  onLevel: (level: MapSheetLevel) => void
  onSelect: (project: ProjectMapFeature) => void
  onClear: () => void
  onClearStack: () => void
  onList: () => void
  onPanelLayout: (panel: HTMLElement) => void
}) {
  const copy = mapSheetCopy(locale)
  const loadingCopy = mapLoadingCopy(locale)
  const short = useSyncExternalStore(subscribeShort, getShort, getServerShort)
  const panel = useRef<HTMLElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const stackHeading = useRef<HTMLHeadingElement>(null)
  const bodyId = useId()
  const drag = useRef<{
    pointerId: number
    y: number
    height: number
    lastY: number
    lastTime: number
    velocity: number
    moved: boolean
  } | null>(null)
  const dragFrame = useRef(0)
  const snap = useRef<Animation | null>(null)
  const reveal = useRef<Animation | null>(null)
  const previousHeight = useRef<number | null>(null)
  const pendingHeight = useRef<number | null>(null)
  const ignoreClick = useRef(false)
  const visibleLevel = level === 1 && short ? 2 : level

  const nextLevel = (direction: 1 | -1) =>
    short ? (direction === 1 ? 2 : 0) : Math.max(0, Math.min(2, visibleLevel + direction)) as MapSheetLevel

  const stopSnap = (element: HTMLElement) => {
    snap.current?.cancel()
    snap.current = null
    element.removeAttribute('data-sheet-snapping')
  }

  const settle = (element: HTMLElement, from: number, to: number) => {
    stopSnap(element)
    if (Math.abs(from - to) < 1 || typeof element.animate !== 'function' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    element.setAttribute('data-sheet-snapping', '')
    const animation = element.animate([{ blockSize: `${from}px` }, { blockSize: `${to}px` }], {
      duration: 230, easing: 'cubic-bezier(.2,.76,.25,1)',
    })
    snap.current = animation
    const reset = () => {
      if (snap.current !== animation) return
      snap.current = null
      element.removeAttribute('data-sheet-snapping')
    }
    animation.onfinish = reset
    animation.oncancel = reset
  }

  const step = (direction: 1 | -1) => {
    const next = nextLevel(direction)
    if (next === visibleLevel) return
    if (panel.current) pendingHeight.current = panel.current.getBoundingClientRect().height
    onLevel(next)
  }

  useLayoutEffect(() => {
    const element = panel.current
    if (!element || !window.matchMedia(narrowQuery).matches) return
    // Measure the settled target first so the map only checks occlusion once;
    // a pointer move never changes the map camera.
    stopSnap(element)
    if (body.current) body.current.scrollTop = 0
    const to = element.getBoundingClientRect().height
    const from = pendingHeight.current ?? previousHeight.current
    pendingHeight.current = null
    previousHeight.current = to
    onPanelLayout(element)
    if (from && Math.abs(from - to) >= 1) {
      settle(element, from, to)
      reveal.current?.cancel()
      if (body.current && typeof body.current.animate === 'function' &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reveal.current = body.current.animate(
          [{ opacity: .78, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }],
          { duration: 170, easing: 'ease-out' },
        )
      }
    }
  }, [selected?.properties.id, stackKey, visibleLevel, onPanelLayout])

  useLayoutEffect(() => {
    if (stackKey && !selected && window.matchMedia(narrowQuery).matches) {
      stackHeading.current?.focus({ preventScroll: true })
    }
  }, [stackKey, selected])

  useLayoutEffect(() => () => {
    window.cancelAnimationFrame(dragFrame.current)
    snap.current?.cancel()
    reveal.current?.cancel()
  }, [])

  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const element = panel.current
    if (!element || !event.isPrimary || event.button !== 0) return
    ignoreClick.current = false
    const height = element.getBoundingClientRect().height
    drag.current = {
      pointerId: event.pointerId, y: event.clientY, height,
      lastY: event.clientY, lastTime: event.timeStamp, velocity: 0, moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const active = drag.current
    const element = panel.current
    if (!element || active?.pointerId !== event.pointerId) return
    const displacement = active.y - event.clientY
    if (!active.moved && Math.abs(displacement) < 4) return
    if (!active.moved) stopSnap(element)
    active.moved = true
    if (event.timeStamp > active.lastTime) active.velocity = (active.lastY - event.clientY) / (event.timeStamp - active.lastTime)
    active.lastY = event.clientY
    active.lastTime = event.timeStamp
    window.cancelAnimationFrame(dragFrame.current)
    dragFrame.current = window.requestAnimationFrame(() => {
      element.setAttribute('data-sheet-dragging', '')
      element.style.setProperty('--sheet-drag-height', `${Math.max(0, active.height + displacement)}px`)
    })
  }

  const finishDrag = (event: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const active = drag.current
    const element = panel.current
    if (!element || active?.pointerId !== event.pointerId) return
    drag.current = null
    window.cancelAnimationFrame(dragFrame.current)
    if (!active.moved) return
    ignoreClick.current = true
    const displacement = active.y - event.clientY
    element.setAttribute('data-sheet-dragging', '')
    element.style.setProperty('--sheet-drag-height', `${Math.max(0, active.height + (cancelled ? active.y - active.lastY : displacement))}px`)
    const from = element.getBoundingClientRect().height
    element.removeAttribute('data-sheet-dragging')
    element.style.removeProperty('--sheet-drag-height')
    const flick = event.timeStamp - active.lastTime < 110 &&
      Math.abs(active.velocity) > .5 && Math.sign(active.velocity) === Math.sign(displacement)
    const crossed = Math.abs(displacement) >= 28 || (Math.abs(displacement) >= 10 && flick)
    const next = cancelled || !crossed ? visibleLevel : nextLevel(displacement > 0 ? 1 : -1)
    if (next === visibleLevel) {
      settle(element, from, element.getBoundingClientRect().height)
    } else {
      pendingHeight.current = from
      onLevel(next)
    }
  }

  const project = selected?.properties
  const image = sanitizeImageUrl(project?.imageUrl)
  const location = project?.locationLabel || project?.location
  const partnerSlug = project?.producerSlug && /^[a-z0-9-]+$/.test(project.producerSlug) ? project.producerSlug : undefined
  const partnerLogo = partnerSlug ? partnerLogos.get(partnerSlug) : undefined
  return (
    <section ref={panel} data-mtc-map-dock data-project-map-sheet data-level={visibleLevel}
      data-project-selected={project?.id} data-project-map-stack={stackKey ?? undefined} className="lz-map-mobile-panel" aria-label={copy.sheet}>
      <div className="lz-map-sheet-controls">
        <button type="button" className="lz-map-sheet-list" onClick={onList} aria-label={loadingCopy.returnToList}>
          <List size={17} aria-hidden="true" /><span>{loadingCopy.list}</span>
        </button>
        <button ref={handle} type="button" className="lz-map-sheet-handle"
          aria-controls={bodyId} aria-expanded={visibleLevel > 0}
          aria-label={`${visibleLevel === 2 ? copy.shrink : copy.expand} · ${copy.levels[visibleLevel]}`}
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={(event) => finishDrag(event)}
          onPointerCancel={(event) => finishDrag(event, true)}
          onLostPointerCapture={(event) => finishDrag(event, true)}
          onClick={(event) => {
            if (ignoreClick.current && event.detail !== 0) { ignoreClick.current = false; return }
            ignoreClick.current = false
            step(visibleLevel === 2 ? -1 : 1)
          }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
            event.preventDefault()
            step(event.key === 'ArrowUp' ? 1 : -1)
          }}>
          {visibleLevel === 2 ? <ChevronDown size={17} aria-hidden="true" /> : <ChevronUp size={17} aria-hidden="true" />}
          <span>{copy.levels[visibleLevel]}</span>
        </button>
        <div className="lz-map-sheet-end">
          <button type="button" aria-label={copy.shrink} disabled={visibleLevel !== 1}
            hidden={visibleLevel !== 1}
            onClick={() => { handle.current?.focus({ preventScroll: true }); step(-1) }}>
            <ChevronDown size={17} aria-hidden="true" />
          </button>
          {(project || stackKey) && <button type="button" aria-label={project ? copy.clear : copy.clearStack}
            onClick={() => {
              handle.current?.focus({ preventScroll: true })
              if (project) onClear()
              else onClearStack()
            }}>
            <X size={17} aria-hidden="true" />
          </button>}
        </div>
      </div>
      <div ref={body} className="lz-map-sheet-body" id={bodyId}>
        {project ? (
          <article data-project-map-sheet-selected>
            {visibleLevel === 2 && image && <img className="lz-map-sheet-cover" src={image} {...photoSrcSet(image, 'fixedProjectCard')} alt="" decoding="async" />}
            <div className="lz-map-sheet-summary">
              {visibleLevel < 2 && image && <img src={image} {...photoSrcSet(image, 'small')} alt="" width={42} height={42} decoding="async" />}
              <div>
                <h2>{project.name}</h2>
                {location && <p><MapPin size={14} aria-hidden="true" />{location}</p>}
              </div>
            </div>
            {visibleLevel > 0 && <>
              {project.pilot && <p className="lz-map-sheet-pilot">{copy.pilot}</p>}
              {project.description && <p className="lz-map-sheet-description">{project.description}</p>}
              {visibleLevel === 2 && project.producerName && (partnerSlug ? (
                <Link className="lz-map-sheet-partner-link" href={`/producers/${partnerSlug}`} prefetch={false}>
                  {partnerLogo && <img key={partnerLogo} src={partnerLogo} alt="" width={28} height={28}
                    decoding="async" onError={(event) => { event.currentTarget.hidden = true }} />}
                  <span><small>{copy.partner}</small><strong>{project.producerName}</strong></span>
                  <ChevronRight size={15} aria-hidden="true" />
                </Link>
              ) : <p className="lz-map-sheet-partner"><span>{copy.partner}</span> {project.producerName}</p>)}
              <Link className="lz-map-sheet-cta" href={`/projects/${project.slug}`}>
                {copy.project}<ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </>}
          </article>
        ) : (
          <div data-project-map-sheet-collection>
            {stackKey
              ? <h2 ref={stackHeading} tabIndex={-1}>{copy.stack(projects.length)}</h2>
              : <h2>{copy.count(projects.length)}</h2>}
            {stackKey ? <p>{copy.stackHint}</p> : visibleLevel === 0 && <p>{copy.hint}</p>}
            {visibleLevel > 0 && (
              <ul>
                {(visibleLevel === 1 ? projects.slice(0, 6) : projects).map((feature) => {
                  const properties = feature.properties
                  const thumbnail = sanitizeImageUrl(properties.imageUrl)
                  return <li key={properties.id}>
                    <button type="button" onClick={() => {
                      handle.current?.focus({ preventScroll: true })
                      onSelect(feature)
                    }}>
                      {thumbnail ? <img src={thumbnail} {...photoSrcSet(thumbnail, visibleLevel === 1 ? 'fixedProductCard' : 'small')} alt="" loading="lazy" decoding="async" /> : <MapPin size={18} aria-hidden="true" />}
                      <span><strong>{properties.name}</strong><small>{properties.locationLabel || properties.location}</small></span>
                      {visibleLevel === 2 && (stackKey ? <ChevronRight size={15} aria-hidden="true" /> : <ChevronUp size={15} aria-hidden="true" />)}
                    </button>
                  </li>
                })}
              </ul>
            )}
          </div>
        )}
      </div>
      <p className="lz-map-sheet-credit" data-project-map-sheet-credit>
        © OpenFreeMap · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>
      </p>
    </section>
  )
}
