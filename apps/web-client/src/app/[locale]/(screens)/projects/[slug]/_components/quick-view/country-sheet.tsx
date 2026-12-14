'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowRight, ChevronUp, MapPin } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { MobileSheet } from '../shared/mobile-sheet'
import { sanitizeImageUrl } from '@/lib/image-url'
import { resolveCountryCode, getCountryFlag } from '@/lib/location'
import { getLocalizedContent } from '@/lib/utils'
import type { CountryMapCanvasProps } from './country-sheet-map'
import './country-sheet.css'

const CountryMapCanvas = dynamic<CountryMapCanvasProps>(
  () => import('./country-sheet-map').then((module) => module.CountryMapCanvas),
  { ssr: false },
)
const MAP_TIMEOUT = 8500

type RelatedProject = {
  id: string
  slug: string
  type: string | null
  name_default: string
  name_i18n?: Record<string, string> | null
  hero_image_url: string | null
  current_funding: number | null
}

type ProjectCountrySheetProps = {
  countryCode: string
  countryName: string
  city?: string | null
  projectType?: string | null
  speciesCount: number
  relatedProjects: RelatedProject[]
  latitude?: number | null
  longitude?: number | null
  locale: string
  triggerLabel?: string
}


const DESKTOP = '(min-width: 56rem)'

function subscribeDesktop(notify: () => void) {
  const media = window.matchMedia(DESKTOP)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

const isDesktop = () => window.matchMedia(DESKTOP).matches
const isServerDesktop = () => false

const labels = {
  fr: {
    map: 'Ouvrir la carte des projets', eyebrow: 'Lieu du projet',
    loading: 'L’aperçu de la carte se prépare.', unavailable: 'Aperçu de la carte indisponible.',
    retry: 'Réessayer', noMap: 'Emplacement précis non disponible.', related: 'À découvrir aussi',
  },
  en: {
    map: 'Open the project map', eyebrow: 'Project location',
    loading: 'Preparing the map preview.', unavailable: 'Map preview unavailable.',
    retry: 'Try again', noMap: 'No precise location available.', related: 'Also explore',
  },
  nl: {
    map: 'Open de projectenkaart', eyebrow: 'Locatie van het project',
    loading: 'Kaartvoorbeeld wordt geladen.', unavailable: 'Kaartvoorbeeld niet beschikbaar.',
    retry: 'Opnieuw proberen', noMap: 'Geen precieze locatie beschikbaar.', related: 'Ontdek ook',
  },
} as const

function MapCredits() {
  return (
    <p className="pc-location-map__credits">
      <a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">© OpenFreeMap</a>
      <span aria-hidden="true"> · </span>
      <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a>
      <span aria-hidden="true"> · </span>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
    </p>
  )
}

function LocationMap({ latitude, longitude, city, atlas, copy }: {
  latitude: number
  longitude: number
  city?: string | null
  atlas: boolean
  copy: (typeof labels)[keyof typeof labels]
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [attempt, setAttempt] = useState(0)
  const statusText = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (status !== 'loading') return
    const timeout = window.setTimeout(() => setStatus('unavailable'), MAP_TIMEOUT)
    return () => window.clearTimeout(timeout)
  }, [status, attempt])

  return (
    <div className="pc-location-map" data-pc-location-map data-map-status={status}>
      <div className="pc-location-map__frame">
        {status !== 'unavailable' && (
          <CountryMapCanvas key={attempt} latitude={latitude} longitude={longitude} city={city}
            atlas={atlas} status={status} onReady={() => setStatus('ready')}
            onUnavailable={() => setStatus('unavailable')} />
        )}
        {status !== 'ready' && <div className="pc-location-map__state">
          <MapPin size={20} aria-hidden="true" />
          <p ref={statusText} role="status" tabIndex={-1}>{status === 'loading' ? copy.loading : copy.unavailable}</p>
          {status === 'unavailable' && <button type="button" onClick={() => {
            setAttempt((value) => value + 1)
            setStatus('loading')
            requestAnimationFrame(() => statusText.current?.focus({ preventScroll: true }))
          }}>{copy.retry}</button>}
        </div>}
      </div>
      <MapCredits />
    </div>
  )
}

function ProjectListRow({ project, locale }: { project: RelatedProject; locale: string }) {
  const title = getLocalizedContent(project.name_i18n, locale, project.name_default)
  const imageUrl = sanitizeImageUrl(project.hero_image_url) ?? null

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="pc-location-atlas__project flex min-h-11 items-center gap-3 py-2"
    >
      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white/[0.06]">
        {imageUrl ? (
          <img src={imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-white/[0.06]" />
        )}
      </div>
      <p className="min-w-0 flex-1 text-sm font-semibold">{title}</p>
      <ArrowRight size={15} aria-hidden="true" className="shrink-0" />
    </Link>
  )
}

export function ProjectCountrySheet({
  countryCode,
  countryName,
  city,
  relatedProjects,
  latitude,
  longitude,
  locale,
  triggerLabel,
}: ProjectCountrySheetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, isServerDesktop)
  const iso = resolveCountryCode(countryCode)
  const flag = getCountryFlag(iso ?? '')
  const copy = labels[locale === 'en' || locale === 'nl' ? locale : 'fr']
  const cleanCity = city?.trim()
  const place = cleanCity && cleanCity !== countryName ? `${cleanCity} · ${countryName}` : countryName
  const coordinates = typeof latitude === 'number' && typeof longitude === 'number'
    && Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 85.0511 && Math.abs(longitude) <= 180
    ? { latitude, longitude } : null
  return (
    <div className="mt-2">
      {/* Location line — flag + country + city, clickable */}
      <button
        type="button"
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 text-xs font-semibold text-white/50 transition-colors hover:text-white/75"
      >
        <span>{triggerLabel ?? <>{flag} {countryName}{city ? ` · ${city}` : ''}</>}</span>
        <ChevronUp aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      </button>

      <MobileSheet
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false)
          if (desktop) requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }))
        }}
        title={place}
      >
        <div className="pc-location-atlas">
          <p className="pc-location-atlas__eyebrow">{copy.eyebrow}</p>
          {isOpen && coordinates ? (
            <LocationMap key={`${coordinates.latitude},${coordinates.longitude}:${desktop}`}
              {...coordinates} city={cleanCity} atlas={desktop && iso === 'MG'} copy={copy} />
          ) : !coordinates && <p className="pc-location-atlas__no-map">{copy.noMap}</p>}
          <Link href="/projects?view=map" className="pc-location-atlas__link">
            {copy.map}<ArrowRight size={17} aria-hidden="true" />
          </Link>
          {!desktop && relatedProjects.length > 0 && (
            <section className="pc-location-atlas__related" aria-label={copy.related}>
              <p>{copy.related}</p>
              {relatedProjects.map((project) => <ProjectListRow key={project.id} project={project} locale={locale} />)}
            </section>
          )}
        </div>
      </MobileSheet>
    </div>
  )
}
