import { PublishedCatalogueTeaser } from '@/components/lisiaro/published-catalogue'
import { Suspense } from 'react'
import { getLocale } from 'next-intl/server'
import { getProjects } from '@/app/[locale]/(tabs)/projects/_features/get-projects'
import { getSpeciesContextList } from '@/lib/api/species-context.service'
import { getLocalizedContent } from '@/lib/utils'
import { BiodexClient } from './_components/biodex-client'
import { buildBiodexCatalogue } from './_components/biodex-catalogue'

export default async function BiodexPage() {
  const [speciesResult, projects, locale] = await Promise.all([getSpeciesContextList(undefined, { throwOnError: true }).catch(() => null), getProjects(), getLocale()])
  const species = speciesResult ?? []
  const catalogue = buildBiodexCatalogue(species, projects.flatMap(({ id, slug, name_default, name_i18n, species: projectSpecies }) => {
    const label = getLocalizedContent(name_i18n, locale, name_default ?? '')
    return slug && label ? [{ id, slug, label, speciesIds: projectSpecies?.map(item => item.id) ?? [] }] : []
  }))

  return (
    <BiodexClient species={catalogue.entries} projects={catalogue.projects} unavailable={speciesResult === null}>
      <Suspense fallback={null}><PublishedCatalogueTeaser kind="species" locale={locale} knownSlugs={new Set(species.map(item => item.id))} /></Suspense>
    </BiodexClient>
  )
}
