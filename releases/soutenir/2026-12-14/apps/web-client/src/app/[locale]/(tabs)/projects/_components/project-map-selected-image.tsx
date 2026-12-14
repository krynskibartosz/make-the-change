'use client'

import { Marker, type MapRef } from '@vis.gl/react-maplibre'
import { useEffect, useState, type RefObject } from 'react'
import { sanitizeImageUrl } from '@/lib/image-url'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { ProjectMapFeature } from '../_features/project-map-data'
import './project-map-selected-image.css'

/** One decorative preview. The marker and sheet remain the interactive controls. */
export function ProjectMapSelectedImage({
  mapRef, project, layoutKey,
}: {
  mapRef: RefObject<MapRef | null>
  project: ProjectMapFeature
  layoutKey: string
}) {
  const [visible, setVisible] = useState(false)
  const [lng, lat] = project.geometry.coordinates
  const image = sanitizeImageUrl(project.properties.imageUrl)

  useEffect(() => {
    const map = mapRef.current?.getMap()
    if (!map || !image || window.matchMedia('(max-height: 480px)').matches) return
    const hide = () => setVisible(false)
    const container = map.getContainer()
    const shell = container.closest('[data-project-map-shell]')
    const choose = () => {
      const panel = shell?.querySelector('[data-project-map-sheet]')
      if (!panel || map.isMoving() || panel.hasAttribute('data-sheet-dragging')) return hide()
      const bounds = container.getBoundingClientRect()
      const point = map.project([lng, lat])
      const upper = point.y - 72
      const lower = point.y - 18
      if (point.x < 43 || point.x > bounds.width - 43 || upper < 22 ||
          lower > panel.getBoundingClientRect().top - bounds.top - 10 ||
          (point.x > bounds.width - 76 && upper < 110)) return hide()

      // Respect rendered interactive symbols around the preview; never hide a pin to show a photo.
      const layers = map.getStyle()?.layers.filter(layer =>
        layer.id.startsWith('projects-map-') && layer.type === 'circle' && layer.id !== 'projects-map-selected'
      ).map(layer => layer.id)
      try {
        if (layers?.length && map.queryRenderedFeatures(
          [[point.x - 29, upper], [point.x + 29, lower - 5]], { layers },
        ).length) return hide()
      } catch { return hide() }
      setVisible(true)
    }
    let frame = 0
    const onSettle = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(choose)
    }
    hide()
    const timeout = window.setTimeout(choose, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240)
    map.on('movestart', hide)
    map.on('moveend', choose)
    map.on('resize', onSettle)
    return () => {
      window.clearTimeout(timeout)
      window.cancelAnimationFrame(frame)
      map.off('movestart', hide)
      map.off('moveend', choose)
      map.off('resize', onSettle)
    }
  }, [mapRef, lng, lat, image, layoutKey])

  if (!visible || !image) return null
  return (
    <Marker ref={(marker) => { marker?.getElement().setAttribute("aria-hidden", "true") }} anchor="bottom" longitude={lng} latitude={lat} offset={[0, -19]} style={{ pointerEvents: 'none' }}>
      <span data-lisiaro-map-active-thumbnail aria-hidden="true">
        <img src={image} {...photoSrcSet(image, 'small')} width={46} height={46} alt="" draggable={false} decoding="async" />
      </span>
    </Marker>
  )
}
