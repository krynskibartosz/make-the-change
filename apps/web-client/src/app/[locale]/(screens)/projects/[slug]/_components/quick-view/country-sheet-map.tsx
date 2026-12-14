'use client'

import { Map as MapLibreMap, Marker, type MapRef } from '@vis.gl/react-maplibre'
import { useTheme } from 'next-themes'
import { useRef } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'

const MAP_STYLE_URLS = {
  light: '/maps/lisiaro-projects-light.json',
  dark: '/maps/lisiaro-projects-dark.json',
} as const

const MADAGASCAR_BOUNDS: [[number, number], [number, number]] = [[43, -26], [51, -11.5]]

export type CountryMapCanvasProps = {
  latitude: number
  longitude: number
  city?: string | null
  atlas: boolean
  status: 'loading' | 'ready' | 'unavailable'
  onReady: () => void
  onUnavailable: () => void
}

export function CountryMapCanvas({
  latitude, longitude, city, atlas, status, onReady, onUnavailable,
}: CountryMapCanvasProps) {
  const { forcedTheme, resolvedTheme } = useTheme()
  const theme = (forcedTheme ?? resolvedTheme) === 'dark' ? 'dark' : 'light'
  const mapRef = useRef<MapRef>(null)
  const hasTile = useRef(false)
  const view = atlas
    ? { bounds: MADAGASCAR_BOUNDS, fitBoundsOptions: { padding: { top: 16, right: 24, bottom: 16, left: 24 }, maxZoom: 6 } }
    : { longitude, latitude, zoom: 8 }

  return (
    <div className="pc-location-map__canvas" aria-hidden="true" inert>
      <MapLibreMap
        ref={mapRef}
        initialViewState={view}
        mapStyle={MAP_STYLE_URLS[theme]}
        interactive={false}
        attributionControl={false}
        renderWorldCopies={false}
        style={{ width: '100%', height: '100%' }}
        onSourceData={(event) => {
          if (event.sourceId === 'openmaptiles' && event.tile) hasTile.current = true
        }}
        onRender={() => { if (status === 'loading' && hasTile.current) onReady() }}
        onError={() => { if (!mapRef.current) onUnavailable() }}
      >
        {status === 'ready' && (
          <Marker latitude={latitude} longitude={longitude}>
            <span className="pc-location-map__pin">
              {city && <span className="pc-location-map__city">{city}</span>}
            </span>
          </Marker>
        )}
      </MapLibreMap>
    </div>
  )
}
