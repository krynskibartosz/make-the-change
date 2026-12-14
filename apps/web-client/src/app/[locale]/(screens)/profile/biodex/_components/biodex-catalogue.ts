import type { SpeciesContext } from '@/types/species'

export type BiodexCatalogueEntry = Pick<SpeciesContext,
  'id' | 'name_default' | 'scientific_name' | 'conservation_status' | 'image_url'
> & { projectSlugs: string[] }

export type BiodexCatalogueProject = { slug: string; label: string }

type SourceProject = BiodexCatalogueProject & { id: string | null; speciesIds: string[] }

export function buildBiodexCatalogue(species: SpeciesContext[], projects: SourceProject[]) {
  const availableBySlug = new Map(projects.map(project => [project.slug, project]))
  const availableById = new Map(projects.flatMap(project => project.id ? [[project.id, project]] : []))
  const usedSlugs = new Set<string>()

  const entries = species.map(({ id, name_default, scientific_name, conservation_status, image_url, associated_projects }): BiodexCatalogueEntry => {
    const slugs = new Set<string>()
    for (const project of associated_projects ?? []) {
      const match = (project.slug ? availableBySlug.get(project.slug) : undefined) ?? availableById.get(project.id)
      if (match) slugs.add(match.slug)
    }
    for (const project of projects) {
      if (project.speciesIds.includes(id)) slugs.add(project.slug)
    }
    for (const slug of slugs) usedSlugs.add(slug)
    return { id, name_default, scientific_name, conservation_status, image_url, projectSlugs: [...slugs] }
  })

  return {
    entries,
    projects: projects.filter(project => usedSlugs.has(project.slug)).map(({ slug, label }) => ({ slug, label })),
  }
}

export function normalizeBiodexSearch(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function matchesBiodexCatalogue(entry: BiodexCatalogueEntry, search: string, project: string) {
  return (!project || entry.projectSlugs.includes(project))
    && (!search || normalizeBiodexSearch(`${entry.name_default} ${entry.scientific_name}`).includes(search))
}
