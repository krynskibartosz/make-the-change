'use client'

import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import './_components/project-map-desktop.css'
import { MapLoadingPattern, MapLoadingStatus, mapLoadingCopy } from './_components/map-loading'
import './_components/project-catalogue.css'

import { photoSrcSet } from '@/lib/media/photo-srcset'
import { EmptyArt } from '@/components/lisiaro/empty-art'
import { LayoutGroup, motion, type Transition } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, List, Map as MapIcon, MapPin } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { useLocale } from 'next-intl'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { resolveLocationDisplay } from '@/lib/location'
import { getLocalizedContent } from '@/lib/utils'
import { projectCatalogueAction, projectCatalogueCopy } from './_features/project-catalogue-copy'

// ─── Types ────────────────────────────────────────────────────────────────────
type ServerProjectPayload = {
  publication_pilot?: boolean
  id: string | null
  slug: string | null
  name_default: string | null
  name_i18n?: Record<string, string> | null
  description_default: string | null
  description_i18n?: Record<string, string> | null
  current_funding: number | null
  funding_progress: number | null
  address_city: string | null
  address_country_code: string | null
  latitude: number | null
  longitude: number | null
  hero_image_url: string | null
  type: string | null
  unit_label: string | null
  producer?: Record<string,unknown> | null
}

interface ProjectsClientProps {
  projects: ServerProjectPayload[]
  initialFamily: ProjectFamily
  catalogueTeaser: ReactNode
  needsListTeaserOnReturn: boolean
}

type ClientProject = {
  publication_pilot: boolean
  id: string
  slug: string
  name_default: string
  description_default: string
  address_city: string | null
  address_country_code: string | null
  latitude: number | null
  longitude: number | null
  hero_image_url: string | null
  current_funding: number | null
  funding_progress: number | null
  type: string | null
  unit_label: string | null
  producerName: string | null
  producerSlug: string | null
  locationLabel: string | null
}

type ProjectFamily = 'all' | 'terrain' | 'producteurs'
const familyOf = (project: ClientProject): Exclude<ProjectFamily,'all'> =>
  (project.type === 'reef' || project.type === 'coral' || project.publication_pilot) ? 'terrain' : 'producteurs'
const copyByLocale = {
  fr: { controls:'Types de soutien', all:'Tous', terrain:'Actions de terrain', producteurs:'Chez les producteurs',
    reset:'Voir tous les projets', empty:'Aucun projet dans cette sélection.', emptyCatalogue:'Aucun projet publié pour le moment.', discoverPartners:'Découvrir les partenaires', unknownLocation:'Lieu non renseigné',
    field:'Action de terrain', producer:'Projet de producteur', example:'Projet illustratif', map:'Carte', mapLabel:'Afficher la carte des projets' },
  en: { controls:'Support types', all:'All', terrain:'Field projects', producteurs:'Producer projects',
    reset:'See all projects', empty:'No projects in this selection.', emptyCatalogue:'No projects have been published yet.', discoverPartners:'Explore the partners', unknownLocation:'Location not listed',
    field:'Field project', producer:'Producer project', example:'Illustrative project', map:'Map', mapLabel:'Show project map' },
  nl: { controls:'Soorten steun', all:'Alles', terrain:'Terreinprojecten', producteurs:'Projecten van producenten',
    reset:'Bekijk alle projecten', empty:'Geen projecten in deze selectie.', emptyCatalogue:'Er zijn nog geen projecten gepubliceerd.', discoverPartners:'Ontdek de partners', unknownLocation:'Locatie niet vermeld',
    field:'Terreinproject', producer:'Producentenproject', example:'Illustratief project', map:'Kaart', mapLabel:'Toon de projectkaart' },
} as const
const discoveryCopy = (locale: string) => copyByLocale[locale === 'en' || locale === 'nl' ? locale : 'fr']

const ProjectsMapView = dynamic(
  () => import('./_components/projects-maplibre-view').then((module) => module.ProjectsMapView),
  {
    ssr: false,
    loading: () => null,
  },
)

const DOCK_LAYOUT_ID = 'projects-view-island'
const DOCK_TRANSITION = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
}
const normalizeProject = (
  project: ServerProjectPayload,
  index: number,
  locale: string,
): ClientProject => {
  const id = project.id || project.slug || `project-${index}`
  return {
    id,
    publication_pilot: project.publication_pilot===true,
    slug: project.slug || id,
    name_default: getLocalizedContent(
      project.name_i18n,
      locale,
      project.name_default || 'Projet mystère',
    ),
    description_default: getLocalizedContent(
      project.description_i18n,
      locale,
      project.description_default || '',
    ),
    address_city: project.address_city,
    address_country_code: project.address_country_code,
    latitude: project.latitude,
    longitude: project.longitude,
    hero_image_url: project.hero_image_url,
    current_funding: project.current_funding,
    funding_progress: project.funding_progress,
    type: project.type,
    unit_label: project.unit_label,
    locationLabel: resolveLocationDisplay(project.address_country_code, project.address_city, locale)?.label ?? null,
    producerSlug: typeof project.producer?.slug === 'string' && /^[a-z0-9-]+$/.test(project.producer.slug) ? project.producer.slug : null,
    producerName: getLocalizedContent(project.producer?.name_i18n,locale,typeof project.producer?.name_default==='string'?project.producer.name_default:'') || null,
  }
}


function ProjectCard({ project, locale }: { project: ClientProject; locale: string }) {
  const isKarimunjawa = project.slug === 'recifs-coraux-karimunjawa'
  const imageUrl = sanitizeImageUrl(project.hero_image_url)
  const locationDisplay = resolveLocationDisplay(
    project.address_country_code,
    project.address_city,
    locale,
  )

  const copy = discoveryCopy(locale)
  const kindLabel = project.publication_pilot ? copy.example : familyOf(project) === 'terrain' ? copy.field : copy.producer
  const action = projectCatalogueAction(project.slug, locale)

  return (
    <Link data-lz-pending-link=""
      href={`/projects/${project.slug}`}
      data-mtc-project-card
      data-project-slug={project.slug}
      className="group block text-left active:scale-[0.98] transition-transform duration-200"
    >
      <div data-mtc-project-image data-mtc-photo-focus={isKarimunjawa ? 'reef' : undefined} className="relative w-full aspect-[4/3] max-h-[260px] rounded-3xl overflow-hidden mb-3 bg-white/5">
        {imageUrl ? (
          <img
            src={imageUrl}
            {...photoSrcSet(imageUrl, 'projectCard')}
            decoding="async"
            alt={project.publication_pilot?(project.slug==='demo-haie-des-deux-vergers'?'Hérisson d’Europe, illustration du BioDex et non photo du site':'Paysage illustratif, pas une photo du site'):''}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 motion-safe:lg:group-hover:scale-[1.015]"
          />
        ) : (
          <div className="w-full h-full bg-white/10" />
        )}
      </div>

      <div data-project-catalog-card-copy className="flex flex-col px-1">
        <p data-mtc-project-type>{kindLabel}</p>
        <h3 className="text-[22px] font-black text-white leading-[1.1] tracking-tight text-balance">
          {project.name_default}
        </h3>

        {project.publication_pilot?<p className="mt-2 text-sm text-white/70">{project.description_default}</p>:<>
        <div data-mtc-project-credit className="mt-2">
          {project.producerName && <span data-mtc-project-owner>{project.producerName}</span>}
          <span data-mtc-project-location>
            {locationDisplay ? <><span data-project-flag aria-hidden="true">{locationDisplay.flag}</span> {locationDisplay.label}</> :
              <><MapPin size={14} aria-hidden="true" />{copy.unknownLocation}</>}
          </span>
        </div>

        {action && <p data-project-catalog-action className="mt-2 text-[13px] text-muted-foreground">{action}</p>}
        </>}
        <ArrowUpRight data-project-catalog-arrow size={18} aria-hidden="true" />
      </div>
    <NavigationPending /></Link>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────
const byProgressDesc = (a: ClientProject, b: ClientProject) =>
  Number(b.publication_pilot)-Number(a.publication_pilot)||(b.funding_progress ?? 0) - (a.funding_progress ?? 0)

export function ProjectsClient({ projects, initialFamily, catalogueTeaser, needsListTeaserOnReturn }: ProjectsClientProps) {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const normalizedProjects = useMemo(
    () => projects.map((project, index) => normalizeProject(project, index, locale)),
    [locale, projects],
  )
  const copy = discoveryCopy(locale)
  const catalog = projectCatalogueCopy(locale)
  const queryFamily = searchParams.get('famille')
  const activeFamily: ProjectFamily = queryFamily === 'terrain' || queryFamily === 'producteurs' ? queryFamily : queryFamily === null ? initialFamily : 'all'
  const statusFilter = searchParams.get('status')
  const hasSelection = activeFamily !== 'all' || Boolean(searchParams.get('search')?.trim()) || statusFilter === 'active' || statusFilter === 'completed'
  const filteredProjects = useMemo(() => activeFamily === 'all' ? normalizedProjects : normalizedProjects.filter(project=>familyOf(project)===activeFamily),[activeFamily,normalizedProjects])
  const counts = useMemo(() => ({
    terrain: normalizedProjects.filter(project=>familyOf(project)==='terrain').length,
    producteurs: normalizedProjects.filter(project=>familyOf(project)==='producteurs').length,
    all: normalizedProjects.length,
  }),[normalizedProjects])
  const isMapView = searchParams.get('view') === 'map'
  const [shouldMountMap, setShouldMountMap] = useState(isMapView)
  const [isMapShellReady, setIsMapShellReady] = useState(false)
  const mapTrigger = useRef<HTMLButtonElement>(null)
  const shouldRestoreMapTrigger = useRef(false)

  useEffect(() => {
    if (!isMapView && shouldRestoreMapTrigger.current) {
      shouldRestoreMapTrigger.current = false
      mapTrigger.current?.focus({ preventScroll: true })
    }
  }, [isMapView])

  useEffect(() => {
    if (isMapView) {
      setShouldMountMap(true)
    }
  }, [isMapView])

  const updateViewMode = useCallback(
    (nextView: 'grid' | 'map') => {
      const url = new URL(window.location.href)

      if (nextView === 'map') {
        setShouldMountMap(true)
        url.searchParams.set('view', 'map')
      } else {
        shouldRestoreMapTrigger.current = true
        url.searchParams.delete('view')
      }

      // A standalone map only received its map data, not the default list’s
      // published-catalogue teaser. Fetch that slot on its first return.
      if (nextView === 'grid' && needsListTeaserOnReturn) {
        router.replace(`${pathname}${url.search}${url.hash}`, { scroll: false })
        return
      }

      // An already-loaded catalogue is the same in both views. Next keeps
      // useSearchParams and Back/Forward in sync without another RSC fetch.
      window.history.replaceState(null, '', url)
    },
    [needsListTeaserOnReturn, pathname, router],
  )

  const selectFamily = (family: ProjectFamily) => {
    const params = new URLSearchParams(searchParams.toString())
    if (family === 'all') params.delete('famille')
    else params.set('famille',family)
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname,{ scroll:false })
  }

  const showMapBootPlaceholder = isMapView && !isMapShellReady
  const handleMapShellReady = useCallback(() => {
    setIsMapShellReady(true)
  }, [])

  const donationProjects = useMemo(
    () => filteredProjects.filter(project=>familyOf(project)==='terrain').sort(byProgressDesc),
    [filteredProjects],
  )
  const fieldProjects = donationProjects.filter(project => !project.publication_pilot)
  const supportProjects = useMemo(
    () => filteredProjects.filter(project=>familyOf(project)==='producteurs').sort(byProgressDesc),
    [filteredProjects],
  )

  const atlasCopy = locale === 'en'
    ? ['Project map', 'Back to list']
    : locale === 'nl'
      ? ['Projectkaart', 'Terug naar de lijst']
      : ['Carte des projets', 'Retour à la liste']

  return (
    <LayoutGroup id="projects-view-layout">
      {!isMapView && catalogueTeaser}
      {isMapView && (
        <header data-mtc-map-active data-mtc-media className="mtc-atlas-chrome">
          <div className="mtc-atlas-title">
            <MapIcon size={21} aria-hidden="true" />
            <div>
              <p>Lisiaro</p>
              <h1>{atlasCopy[0]}</h1>
            </div>
          </div>
          <button type="button" onClick={() => updateViewMode('grid')}>
            <ArrowLeft size={17} aria-hidden="true" />
            {atlasCopy[1]}
          </button>
        </header>
      )}
      {showMapBootPlaceholder && (
        <ProjectsMapBootPlaceholder
          locale={locale}
          onShowCurrentView={() => updateViewMode('grid')}
        />
      )}

      {shouldMountMap && (
        <ProjectsMapView
          isVisible={isMapView}
          isBootPlaceholderVisible={showMapBootPlaceholder}
          projects={filteredProjects}
          dockLayoutId={DOCK_LAYOUT_ID}
          dockTransition={DOCK_TRANSITION}
          onShellReady={handleMapShellReady}
          onShowCurrentView={() => updateViewMode('grid')}
        />
      )}

      <div
        data-mtc-catalogue data-mtc-wide-projects data-lisiaro-project-catalogue
        data-project-map-catalogue=""
        className={`w-full min-h-screen bg-[#0B0F15] overflow-x-hidden relative pb-[calc(6rem+env(safe-area-inset-bottom))] transition-opacity duration-300 ${isMapView ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        aria-hidden={isMapView}
        inert={isMapView}
      >
        <div data-mtc-project-intro data-mtc-wide-projects-heading className="flex flex-wrap items-center justify-between gap-3 px-4 pb-8 pt-6">
          <p data-mtc-desktop data-project-catalog-eyebrow>{catalog.kicker}</p>
          <h1 className="text-3xl font-black leading-tight tracking-tighter text-white sm:text-4xl">
            <span data-mtc-handheld>{locale === 'en' ? 'Our projects' : locale === 'nl' ? 'Onze projecten' : 'Nos projets'}</span><span data-mtc-desktop>{catalog.title}</span>
          </h1>
          {!isMapView && (
            <button
              data-project-map-trigger=""
              type="button"
              onClick={() => updateViewMode('map')}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-lime-400 px-4 text-[13px] font-black text-[#0B0F15] transition-colors"
              ref={mapTrigger}
              aria-label={copy.mapLabel}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span data-mtc-handheld>{copy.map}</span><span data-mtc-desktop>{catalog.map}</span>
            </button>
          )}
          <p data-mtc-desktop className="mtc-field-index-note">{catalog.note}</p>
        </div>

        {normalizedProjects.length > 0 && (
          <div data-mtc-discovery-filter role="group" aria-label={copy.controls}>
            {(['all','terrain','producteurs'] as const).map(family=>(
              <button key={family} type="button" aria-pressed={activeFamily===family}
                onClick={()=>selectFamily(family)}>{copy[family]} <span>{counts[family]}</span></button>
            ))}
          </div>
        )}
        <h2 data-mtc-desktop data-project-catalog-count aria-live="polite" aria-atomic="true">{catalog.results(filteredProjects.length)}</h2>
        <div data-project-catalog-results className="flex flex-col">
          {filteredProjects.length === 0 ? (
            <div data-mtc-discovery-empty className="px-4 py-12 text-center">
              <EmptyArt kind={hasSelection ? 'produits' : 'projets'} compact={hasSelection} />
              <p className="mt-2 text-base font-semibold">{hasSelection ? copy.empty : copy.emptyCatalogue}</p>
              <Link className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4" href={hasSelection ? '/projects' : '/producers'}>
                {hasSelection ? copy.reset : copy.discoverPartners}
              </Link>
            </div>
          ) : (
            <>
              {donationProjects.length > 0 && (
                <section data-mtc-project-section className="px-4">
                  <div data-project-catalog-section-heading className="mb-10">
                    <h2 className="text-[20px] font-black leading-tight tracking-tight text-white">
                      Contribuer à un projet
                    </h2>
                    <p className="mt-1 text-[13px] font-medium leading-snug text-white/50">
                      <span data-mtc-handheld>Soutenez directement une action de terrain. Les frais sont affichés clairement. Suivi du projet inclus.</span>
                      <span data-mtc-desktop>Lisez le carnet et découvrez le travail du partenaire sur place.</span>
                    </p>
                  </div>
                  <div data-mtc-project-grid data-mtc-main-project-grid={fieldProjects.length === 1 ? "single" : fieldProjects.length > 1 ? "multiple" : undefined} className="flex flex-col gap-14">
                    {donationProjects.map((project) => (
                      <div key={project.id} data-mtc-preview-card={project.publication_pilot ? 'fiction' : 'field'}>
                        <ProjectCard project={project} locale={locale} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {supportProjects.length > 0 && (
                <section data-mtc-project-section className={`px-4${donationProjects.length > 0 ? ' mt-20' : ''}`}>
                  <div data-project-catalog-section-heading className="mb-10">
                    <h2 className="text-[20px] font-black leading-tight tracking-tight text-white">
                      Soutenir un producteur
                    </h2>
                    <p className="mt-1 text-[13px] font-medium leading-snug text-white/50">
                      Découvrez les producteurs, leurs projets et les avantages qui leur sont liés.
                    </p>
                  </div>
                  <div data-mtc-project-grid className="flex flex-col gap-14">
                    {supportProjects.map((project) => (
                      <ProjectCard key={project.id} project={project} locale={locale} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>


      </div>
    </LayoutGroup>
  )
}

function ProjectsMapBootPlaceholder({ locale, onShowCurrentView }: {
  locale: string
  onShowCurrentView: () => void
}) {
  const copy = mapLoadingCopy(locale)
  return (
    <div className="fixed inset-0 z-40 overflow-hidden lz-map-preparing bg-background text-foreground">
      <MapLoadingPattern />
      <section
        className="fixed inset-x-0 z-[60] mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full border border-border bg-card p-1 shadow-xl"
        data-mtc-map-dock
      >
        <Link
          href="/projects"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            onShowCurrentView()
          }}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full lz-map-secondary px-4 text-[13px] font-bold"
          data-mtc-map-mobile-return
          aria-label={copy.returnToList}
        >
          <List className="h-4 w-4" aria-hidden="true" />
          {copy.list}
        </Link>
        <MapLoadingStatus locale={locale} />
      </section>
    </div>
  )
}

export default ProjectsClient
