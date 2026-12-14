import type { ProjectMapFeature } from './project-map-data'

type Site = {
  projects: ProjectMapFeature[]
  point: {
    type: 'Feature'
    geometry: ProjectMapFeature['geometry']
    properties: {
      site_key: string
      site_size: number
      impactKind: ProjectMapFeature['properties']['impactKind']
    }
  }
}

/** Exact canonical coordinates only: no rounding, distance threshold, or moved points. */
export function projectMapSiteKey([longitude, latitude]: [number, number]) {
  return `${longitude},${latitude}`
}

export function buildProjectMapSites(projects: readonly ProjectMapFeature[]) {
  const sites = new Map<string, Site>()
  for (const project of projects) {
    const key = projectMapSiteKey(project.geometry.coordinates)
    const existing = sites.get(key)
    if (existing) {
      existing.projects.push(project)
      existing.point.properties.site_size += 1
    } else {
      sites.set(key, {
        projects: [project],
        point: {
          type: 'Feature',
          geometry: project.geometry,
          properties: { site_key: key, site_size: 1, impactKind: project.properties.impactKind },
        },
      })
    }
  }
  return {
    sites,
    source: { type: 'FeatureCollection' as const, features: [...sites.values()].map(({ point }) => point) },
  }
}
