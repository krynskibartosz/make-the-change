'use client'

import { IllustratedEmptyState, illustratedEmptyCopy, emptyActionClass } from '@/components/lisiaro/illustrated-empty-state'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MapLoadingPattern, MapLoadingStatus, mapLoadingCopy } from './map-loading'

import { ProjectMapDesktopDock } from './project-map-desktop-dock'
import { ProjectMapSelectedImage } from './project-map-selected-image'
import { ProjectMapMobileSheet, mapSheetCopy, type MapSheetLevel } from './project-map-mobile-sheet'

import {
  Layer,
  type LayerProps,
  type MapLayerMouseEvent,
  Map as MapLibreMap,
  type MapRef,
  Source,
} from '@vis.gl/react-maplibre'
import { AnimatePresence, motion, type Transition } from 'framer-motion'
import { ArrowUpRight, List, MapPin, Minus, Plus } from 'lucide-react'
import { type GeoJSONSource, LngLatBounds, type MapGeoJSONFeature, type MapSourceDataEvent } from 'maplibre-gl'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useLocale } from 'next-intl'
import { useTheme } from 'next-themes'
import { Link } from '@/i18n/navigation'
import {
  buildProjectMapFeatureCollection,
  getProjectFocusCameraOptions,
  type ProjectMapFeature,
  type ProjectMapSourceProject,
} from '../_features/project-map-data'

import { buildProjectMapSites, projectMapSiteKey } from '../_features/project-map-sites'

type ProjectsMapViewProps = {
  isVisible: boolean
  isBootPlaceholderVisible: boolean
  projects: ProjectMapSourceProject[]
  dockLayoutId: string
  dockTransition: Transition
  onShellReady: () => void
  onShowCurrentView: () => void
}

const MAP_LOAD_DEADLINE_MS = 8500
const MAP_STYLE_URLS = {
  light: '/maps/lisiaro-projects-light.json',
  dark: '/maps/lisiaro-projects-dark.json',
} as const
const SOURCE_ID = 'projects-map-source'
const CLUSTER_LAYER_ID = 'projects-map-clusters'
const CLUSTER_COUNT_LAYER_ID = 'projects-map-cluster-count'
const POINT_HALO_LAYER_ID = 'projects-map-point-halo'
const POINT_LAYER_ID = 'projects-map-points'
const STACK_LAYER_ID = 'projects-map-stacks'
const STACK_COUNT_LAYER_ID = 'projects-map-stack-count'
const PROJECT_COUNT_PROPERTIES = { project_count: ['+', ['get', 'site_size']] }

const SELECTED_LAYER_ID = 'projects-map-selected'
const MAP_CLUSTER_MAX_ZOOM = 5
const MOBILE_SELECTED_MIN_ZOOM = MAP_CLUSTER_MAX_ZOOM + 1
const isMobileSheet = () => window.matchMedia('(width < 64rem)').matches
const getServerMobileSheet = () => false
function subscribeMobileSheet(onStoreChange: () => void) {
  const match = window.matchMedia('(width < 64rem)')
  match.addEventListener('change', onStoreChange)
  return () => match.removeEventListener('change', onStoreChange)
}
const isDesktopSupportMap = () => document.documentElement.matches('[data-lisiaro="support"]') &&
  window.matchMedia('(min-width: 64rem)').matches
const reduceMapMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function desktopMapCamera(center: [number, number], map: MapRef) {
  const base = getProjectFocusCameraOptions(center, map.getZoom())
  if (!isDesktopSupportMap()) return base
  const panelWidth = Math.min(384, Math.max(288, window.innerWidth * .27))
  return {
    ...base,
    offset: [-Math.round((panelWidth + 32) / 2), 0] as [number, number],
    duration: reduceMapMotion() ? 0 : base.duration,
  }
}

const INITIAL_WORLD_VIEW = {
  longitude: 8,
  latitude: 24,
  zoom: 1.25,
}

function createProjectMapLayers(dark: boolean): LayerProps[] {
  const cluster = dark ? '#CBE6B5' : '#2B573F'
  const ink = dark ? '#162D21' : '#FFFFFF'
  const stroke = dark ? '#193127' : '#FFFDF7'
  const pointColors: ['match', ['get', string], string, string, string, string, string] = [
    'match', ['get', 'impactKind'], 'reef', dark ? '#9DCED4' : '#2B6D7A',
    'orchard', dark ? '#C0D6A0' : '#51723B', dark ? '#E6C387' : '#875823',
  ]
  return [
    {
      id: CLUSTER_LAYER_ID,
      type: 'circle' as const,
      source: SOURCE_ID,
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': cluster,
        'circle-radius': ['step', ['get', 'project_count'], 16, 8, 21, 20, 27],
        'circle-stroke-color': stroke,
        'circle-stroke-width': 2.5,
        'circle-opacity': 1,
      },
    },
    {
      id: CLUSTER_COUNT_LAYER_ID,
      type: 'symbol' as const,
      source: SOURCE_ID,
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['to-string', ['get', 'project_count']],
        'text-size': 12,
        'text-font': ['Noto Sans Bold'],
      },
      paint: {
        'text-color': ink,
      },
    },
    {
      id: POINT_HALO_LAYER_ID,
      type: 'circle' as const,
      source: SOURCE_ID,
      filter: ['all', ['!', ['has', 'point_count']], ['==', ['get', 'site_size'], 1]],
      paint: {
        'circle-color': pointColors,
        'circle-radius': 13,
        'circle-opacity': 0.2,
      },
    },
    {
      id: POINT_LAYER_ID,
      type: 'circle' as const,
      source: SOURCE_ID,
      filter: ['all', ['!', ['has', 'point_count']], ['==', ['get', 'site_size'], 1]],
      paint: {
        'circle-color': pointColors,
        'circle-radius': 7,
        'circle-stroke-color': stroke,
        'circle-stroke-width': 3,
      },
    },
    {
      id: 'projects-map-stack-echo',
      type: 'circle',
      source: SOURCE_ID,
      filter: ['all', ['!', ['has', 'point_count']], ['>', ['get', 'site_size'], 1]],
      paint: {
        'circle-color': stroke,
        'circle-radius': 13,
        'circle-stroke-color': cluster,
        'circle-stroke-width': 1.5,
        'circle-translate': [4, -4],
        'circle-translate-anchor': 'viewport',
      },
    },
    {
      id: STACK_LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      filter: ['all', ['!', ['has', 'point_count']], ['>', ['get', 'site_size'], 1]],
      paint: {
        'circle-color': cluster,
        'circle-radius': 14,
        'circle-stroke-color': stroke,
        'circle-stroke-width': 2.5,
      },
    },
    {
      id: STACK_COUNT_LAYER_ID,
      type: 'symbol',
      source: SOURCE_ID,
      filter: ['all', ['!', ['has', 'point_count']], ['>', ['get', 'site_size'], 1]],
      layout: {
        'text-field': ['to-string', ['get', 'site_size']],
        'text-size': 12,
        'text-font': ['Noto Sans Bold'],
        'text-allow-overlap': true,
      },
      paint: { 'text-color': ink },
    },
  ]
}

export function ProjectsMapView({
  isVisible,
  isBootPlaceholderVisible,
  projects,
  dockLayoutId,
  dockTransition,
  onShellReady,
  onShowCurrentView,
}: ProjectsMapViewProps) {
  const locale = useLocale()
  const mobileViewport = useSyncExternalStore(subscribeMobileSheet, isMobileSheet, getServerMobileSheet)
  const copy = mapLoadingCopy(locale)
  const sheetCopy = mapSheetCopy(locale)
  const { resolvedTheme } = useTheme()
  const darkMap = resolvedTheme === 'dark'
  const layers = useMemo(() => createProjectMapLayers(darkMap), [darkMap])
  const mapRef = useRef<MapRef | null>(null)
  const hasBasemapTile = useRef(false)
  const [mapStatus, setMapStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [mapAttempt, setMapAttempt] = useState(0)
  const unavailableTitle = useRef<HTMLHeadingElement>(null)
  const isMapReady = mapStatus === 'ready'
  const isMapUnavailable = mapStatus === 'unavailable'
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [stackKey, setStackKey] = useState<string | null>(null)
  const [isDockExpanded, setIsDockExpanded] = useState(false)
  const [sheetLevel, setSheetLevel] = useState<MapSheetLevel>(0)
  // Collection selection may need to traverse the globe. A map tap already
  // identifies a visible point: keep its current zoom and move only if covered.
  const recenterFromCollection = useRef(false)
  const collectionFlight = useRef<string | null>(null)
  const releaseCollectionCamera = useCallback(() => {
    recenterFromCollection.current = false
    collectionFlight.current = null
  }, [])
  const featureCollection = useMemo(() => buildProjectMapFeatureCollection(projects), [projects])
  const mappedProjectsCount = featureCollection.features.length
  const mapSites = useMemo(() => buildProjectMapSites(featureCollection.features), [featureCollection.features])
  const activeStack = stackKey ? mapSites.sites.get(stackKey) : undefined
  const dockProjects = activeStack?.projects ?? featureCollection.features

  const selectedFeature = useMemo(
    () =>
      featureCollection.features.find((feature) => feature.properties.id === selectedProjectId) ||
      null,
    [featureCollection.features, selectedProjectId],
  )

  useLayoutEffect(() => {
    onShellReady()
  }, [onShellReady])

  useEffect(() => {
    if (!isVisible || mapStatus !== 'loading' || mappedProjectsCount === 0) return
    const timeout = window.setTimeout(() => setMapStatus('unavailable'), MAP_LOAD_DEADLINE_MS)
    return () => window.clearTimeout(timeout)
  }, [isVisible, mapStatus, mappedProjectsCount, mapAttempt])

  useEffect(() => {
    if (isVisible && isMapUnavailable) unavailableTitle.current?.focus({ preventScroll: true })
  }, [isVisible, isMapUnavailable])

  const retryMap = useCallback(() => {
    hasBasemapTile.current = false
    setMapStatus('loading')
    setMapAttempt((attempt) => attempt + 1)
  }, [])

  const handleSourceData = useCallback((event: MapSourceDataEvent) => {
    if (event.tile && event.sourceId !== SOURCE_ID) hasBasemapTile.current = true
  }, [])

  const handleMapError = useCallback(() => {
    // Constructor errors (such as disabled WebGL) have no map instance.
    // A tile error can be transient: wait for a successful tile or the deadline.
    if (!mapRef.current) setMapStatus('unavailable')
  }, [])

  const fitProjectsInView = useCallback(() => {
    const map = mapRef.current
    if (!map || featureCollection.features.length === 0) {
      return
    }

    if (featureCollection.features.length === 1) {
      const coordinates = featureCollection.features[0]?.geometry.coordinates
      if (coordinates) {
        map.flyTo({ center: coordinates, zoom: 4.5, duration: reduceMapMotion() ? 0 : 700 })
      }
      return
    }

    const bounds = new LngLatBounds()
    for (const feature of featureCollection.features) {
      bounds.extend(feature.geometry.coordinates)
    }

    const isDesktop = window.matchMedia('(min-width: 64rem)').matches
    const mapHeight = map.getContainer().clientHeight
    map.fitBounds(bounds, {
      padding: isDesktop ? { top: 125, right: 60, bottom: 110, left: 60 } : { top: Math.min(72, Math.floor(mapHeight * .15)), right: 36, bottom: Math.min(180, Math.floor(mapHeight * .36)), left: 36 },
      maxZoom: 4.6,
      duration: reduceMapMotion() ? 0 : 800,
    })
  }, [featureCollection.features])

  const collapseDock = useCallback(() => {
    setStackKey(null)
    setSelectedProjectId(null)
    setIsDockExpanded(false)
    setSheetLevel(0)
    recenterFromCollection.current = false
  }, [])

  const clearMobileSelection = useCallback(() => {
    setSelectedProjectId(null)
    setIsDockExpanded(false)
    setSheetLevel(activeStack ? 2 : 1)
    releaseCollectionCamera()
  }, [activeStack, releaseCollectionCamera])

  const clearStack = useCallback(() => {
    setStackKey(null)
    setSheetLevel(2)
    releaseCollectionCamera()
  }, [releaseCollectionCamera])

  const returnToMapProjects = useCallback(() => {
    setSelectedProjectId(null)
    setIsDockExpanded(true)
  }, [])

  const handleShowCurrentView = useCallback(() => {
    collapseDock()
    onShowCurrentView()
  }, [collapseDock, onShowCurrentView])

  const toggleDockExpanded = useCallback(() => {
    setStackKey(null)
    setSelectedProjectId(null)
    setIsDockExpanded((isExpanded) => !isExpanded)
  }, [])

  const focusProjectOnMap = useCallback((feature: ProjectMapFeature) => {
    setSelectedProjectId(feature.properties.id)
    setIsDockExpanded(true)

    const map = mapRef.current
    if (!map) {
      return
    }

    if (isDesktopSupportMap()) {
      map.easeTo(desktopMapCamera(feature.geometry.coordinates, map))
      return
    }

    recenterFromCollection.current = true
    setSheetLevel(1)
  }, [])

  const handleMobilePanelLayout = useCallback((panel: HTMLElement) => {
    const map = mapRef.current
    const focused = selectedFeature ?? activeStack?.projects[0]
    if (!map || !focused || isDesktopSupportMap()) return
    const coordinates = focused.geometry.coordinates
    const bounds = map.getContainer().getBoundingClientRect()
    const unobstructedTop = window.matchMedia('(min-width: 48rem)').matches ? 100 : 26
    const unobstructedBottom = panel.getBoundingClientRect().top - bounds.top - 15
    if (unobstructedBottom <= unobstructedTop + 14) return
    const selected = map.project(coordinates)
    const duration = reduceMapMotion() ? 0 : 280
    const refocusInFlight = collectionFlight.current === focused.properties.id && map.isMoving()
    if (recenterFromCollection.current || refocusInFlight) {
      recenterFromCollection.current = false
      if (refocusInFlight || selected.x < 30 || selected.x > bounds.width - 30 ||
          selected.y < unobstructedTop || selected.y > unobstructedBottom ||
          map.getZoom() < MOBILE_SELECTED_MIN_ZOOM) {
        // Retarget our own in-flight selection rather than interrupting it with
        // panBy before reaching the unclustered zoom.
        map.easeTo({
          center: coordinates,
          zoom: Math.max(MOBILE_SELECTED_MIN_ZOOM, map.getZoom()),
          offset: [0, (unobstructedTop + unobstructedBottom - bounds.height) / 2],
          duration,
        })
        collectionFlight.current = duration > 0 ? focused.properties.id : null
      }
      return
    }
    if (map.isMoving()) return
    // A height change isn't a map gesture. Keep the viewport if the selected
    // pin is visible; otherwise pan just far enough, once after sheet layout.
    if (selected.y > unobstructedBottom && selected.y < bounds.height &&
        selected.x > 0 && selected.x < bounds.width) {
      map.getMap().panBy([0, selected.y - unobstructedBottom], { duration })
    }
  }, [selectedFeature, activeStack])

  const handleMapLoad = useCallback(() => {
    fitProjectsInView()
  }, [fitProjectsInView])

  const handleMapRender = useCallback(() => {
    if (hasBasemapTile.current) {
      setMapStatus((status) => status === 'loading' ? 'ready' : status)
    }
  }, [])

  const handleMapTransitionComplete = useCallback(() => {
    if (isVisible) {
      mapRef.current?.resize()
    }
  }, [isVisible])

  const handleMapClick = useCallback(
    async (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0]
      const coordinates = getFeaturePointCoordinates(feature)
      if (!feature || !coordinates) {
        if (isDesktopSupportMap()) collapseDock()
        return
      }

      if (feature.layer.id === CLUSTER_LAYER_ID) {
        if (isDesktopSupportMap()) collapseDock()
        const source = mapRef.current?.getSource(SOURCE_ID) as GeoJSONSource | undefined
        const clusterId = Number(feature.properties?.cluster_id)
        if (!source || !Number.isFinite(clusterId)) {
          return
        }

        const zoom = await source.getClusterExpansionZoom(clusterId)
        mapRef.current?.easeTo({
          center: coordinates,
          zoom,
          duration: reduceMapMotion() ? 0 : 520,
        })
        return
      }

      const key: unknown = feature.properties?.site_key
      const site = typeof key === 'string' ? mapSites.sites.get(key) : undefined
      if (!site || !site.projects[0]) return
      releaseCollectionCamera()
      setIsDockExpanded(true)
      if (site.projects.length > 1) {
        setStackKey(site.point.properties.site_key)
        setSelectedProjectId(null)
        setSheetLevel(2)
        return
      }
      setStackKey(null)
      setSelectedProjectId(site.projects[0].properties.id)
      const map = mapRef.current
      if (map && isDesktopSupportMap()) {
        map.easeTo(desktopMapCamera(coordinates, map))
      } else {
        setSheetLevel(1)
      }
    },
    [collapseDock, mapSites, releaseCollectionCamera],
  )

  return (
    <motion.div
      className={`fixed inset-0 z-40 overflow-hidden lz-map-shell bg-background text-foreground ${
        isVisible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      initial={false}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={handleMapTransitionComplete}
      aria-hidden={!isVisible}
      inert={!isVisible}
      data-project-map-shell=""
    >
      <MapPreparingCanvas isVisible={isVisible && !isMapReady && (mappedProjectsCount > 0 || isBootPlaceholderVisible)} />

      {!isMapUnavailable && mappedProjectsCount > 0 && <MapLibreMap
        key={mapAttempt}
        ref={mapRef}
        initialViewState={INITIAL_WORLD_VIEW}
        mapStyle={MAP_STYLE_URLS[darkMap ? 'dark' : 'light']}
        minZoom={1}
        maxZoom={12}
        attributionControl={false}
        interactiveLayerIds={[CLUSTER_LAYER_ID, STACK_LAYER_ID, POINT_LAYER_ID, POINT_HALO_LAYER_ID]}
        onClick={handleMapClick}
        onError={handleMapError}
        onSourceData={handleSourceData}
        onLoad={handleMapLoad}
        onDragStart={releaseCollectionCamera}
        onTouchStart={releaseCollectionCamera}
        onWheel={releaseCollectionCamera}
        onMoveEnd={() => { collectionFlight.current = null }}
        onRender={handleMapRender}
        cursor="pointer"
        style={{ width: '100%', height: '100dvh' }}
      >
        <Source
          id={SOURCE_ID}
          type="geojson"
          data={mapSites.source}
          cluster
          clusterProperties={PROJECT_COUNT_PROPERTIES}
          clusterMaxZoom={MAP_CLUSTER_MAX_ZOOM}
          clusterRadius={48}
        >
          {layers.map((layer) => <Layer key={layer.id} {...layer} />)}
          <Layer id={SELECTED_LAYER_ID} type="circle" filter={['==', ['get', 'site_key'], mobileViewport
              ? (selectedFeature ? projectMapSiteKey(selectedFeature.geometry.coordinates) : stackKey ?? '') : '']}
            paint={{ 'circle-radius': ['case', ['>', ['get', 'site_size'], 1], 19, 14], 'circle-color': 'transparent',
              'circle-stroke-width': 2, 'circle-stroke-color': darkMap ? '#e5f4b4' : '#203e31' }} />
        </Source>
        {mobileViewport && selectedFeature && sheetLevel < 2 && (
          <ProjectMapSelectedImage key={selectedFeature.properties.id} mapRef={mapRef}
            project={selectedFeature} layoutKey={String(sheetLevel)} />
        )}
      </MapLibreMap>}

      {isVisible && isMapReady && (
        <div className="mtc-atlas-zoom" role="group" aria-label={sheetCopy.zoom} data-project-map-zoom data-mtc-media>
          <button type="button" aria-label={sheetCopy.zoomIn} onClick={() => {
            releaseCollectionCamera()
            mapRef.current?.zoomIn({ duration: reduceMapMotion() ? 0 : 240 })
          }}><Plus size={19} aria-hidden="true" /></button>
          <button type="button" aria-label={sheetCopy.zoomOut} onClick={() => {
            releaseCollectionCamera()
            mapRef.current?.zoomOut({ duration: reduceMapMotion() ? 0 : 240 })
          }}><Minus size={19} aria-hidden="true" /></button>
        </div>
      )}

      {isVisible && !isBootPlaceholderVisible && !isMapUnavailable && mappedProjectsCount > 0 && (
        <ProjectMapDesktopDock projects={dockProjects} isReady={isMapReady}
          selection={selectedFeature} expanded={isDockExpanded} onOpen={toggleDockExpanded}
          onSelect={focusProjectOnMap} onClose={collapseDock} onBack={returnToMapProjects} />
      )}
      {isVisible && isMapReady && mappedProjectsCount > 0 && (
        <p data-project-map-desktop-credit>© OpenFreeMap © OpenStreetMap contributors</p>
      )}

      {mappedProjectsCount > 0 && isMapUnavailable ? (
        <div data-mtc-map-fallback className="fixed inset-0 z-30 overflow-y-auto px-5 pb-24 pt-16 sm:pt-24">
          <div className="mx-auto w-full max-w-[34rem] rounded-3xl border border-border bg-card p-5 text-foreground shadow-2xl sm:p-8">
            <MapPin className="mb-4 h-6 w-6 text-primary" aria-hidden="true" />
            <h2 ref={unavailableTitle} tabIndex={-1} className="text-xl font-black tracking-tight focus:outline-none sm:text-2xl">
              {copy.unavailable}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.reason}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={handleShowCurrentView} className="min-h-11 rounded-full lz-map-primary px-4 text-sm font-bold  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {copy.showList}
              </button>
              <button type="button" onClick={retryMap} className="min-h-11 rounded-full border border-border px-4 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {copy.retry}
              </button>
            </div>
            <ul aria-label={copy.discover} className="mt-3 divide-y divide-border">
              {featureCollection.features.slice(0, 3).map(({ properties: project }) => (
                <li key={project.id}>
                  <Link href={`/projects/${project.slug}`} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline">
                    {project.name}<ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : mappedProjectsCount === 0 ? (
        isVisible && !isBootPlaceholderVisible && <MapEmptyState onShowCurrentView={handleShowCurrentView} />
      ) : (
        isVisible && !isBootPlaceholderVisible && (isMapReady ? (
          <ProjectMapMobileSheet locale={locale} projects={dockProjects} selected={selectedFeature}
            stackKey={activeStack ? stackKey : null} onClearStack={clearStack}
            level={sheetLevel} onLevel={setSheetLevel} onSelect={focusProjectOnMap} onClear={clearMobileSelection}
            onList={handleShowCurrentView} onPanelLayout={handleMobilePanelLayout} />
        ) : (
          <AnimatePresence initial={false}>
            <LoadingMapDock key="map-loading" locale={locale} dockLayoutId={dockLayoutId}
              dockTransition={dockTransition} onShowCurrentView={handleShowCurrentView} />
          </AnimatePresence>
        ))
      )}
    </motion.div>
  )
}

function MapPreparingCanvas({ isVisible }: { isVisible: boolean }) {
  return (
    <div hidden={!isVisible} className="pointer-events-none fixed inset-0 z-10 lz-map-preparing" aria-hidden="true">
      <MapLoadingPattern />
    </div>
  )
}

function LoadingMapDock({ locale, dockLayoutId, dockTransition, onShowCurrentView }: {
  locale: string
  dockLayoutId: string
  dockTransition: Transition
  onShowCurrentView: () => void
}) {
  const copy = mapLoadingCopy(locale)
  const [showSlowHint, setShowSlowHint] = useState(false)
  useEffect(() => {
    const timeoutId = window.setTimeout(() => setShowSlowHint(true), 4500)
    return () => window.clearTimeout(timeoutId)
  }, [])
  return (
    <motion.section layout layoutId={dockLayoutId} transition={dockTransition} initial={false}
      className="fixed inset-x-0 z-50 mx-auto w-fit max-w-[calc(100%-1.5rem)] overflow-hidden rounded-full border lz-map-mobile-panel p-1"
      data-mtc-map-dock>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={onShowCurrentView}
          className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-full lz-map-secondary px-4 text-[13px] font-bold"
          data-mtc-map-mobile-return aria-label={copy.returnToList}>
          <List className="h-4 w-4" aria-hidden="true" /><span>{copy.list}</span>
        </button>
        <MapLoadingStatus locale={locale} slow={showSlowHint} />
      </div>
    </motion.section>
  )
}

function MapEmptyState({ onShowCurrentView }: { onShowCurrentView: () => void }) {
  const t = illustratedEmptyCopy(useLocale())
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-6">
      <div className="pointer-events-auto w-full max-w-sm">
        <IllustratedEmptyState art="projets" title={t.noMap} description={t.mapDescription} compact>
          <button type="button" className={emptyActionClass} onClick={onShowCurrentView}>
            {t.backToProjects}
          </button>
        </IllustratedEmptyState>
      </div>
    </div>
  )
}

function getFeaturePointCoordinates(
  feature: MapGeoJSONFeature | undefined,
): [number, number] | null {
  if (!feature || feature.geometry.type !== 'Point') {
    return null
  }

  const [longitude, latitude] = feature.geometry.coordinates
  if (typeof longitude !== 'number' || typeof latitude !== 'number') {
    return null
  }

  return [longitude, latitude]
}

