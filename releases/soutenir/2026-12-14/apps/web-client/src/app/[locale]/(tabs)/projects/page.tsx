import { PublishedCatalogueTeaser } from '@/components/lisiaro/published-catalogue'
import { Suspense } from 'react'
import { getMockProjects } from './_features/mock-projects'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { getProjects } from './_features/get-projects'
import { ProjectsClient } from './projects-client'

interface ProjectsPageProps {
  searchParams: Promise<{
    status?: string
    search?: string
    view?: string
    famille?: string
  }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('projects')
  return {
    title: t('title'),
    description: t('subtitle'),
    openGraph: {
      title: t('title'),
      description: t('subtitle'),
    },
  }
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams
  const status = params.status === 'active' || params.status === 'completed' ? params.status : 'all'
  const initialView: 'grid' | 'map' = params.view === 'map' ? 'map' : 'grid'

  const initialFamily = params.famille==='terrain'||params.famille==='producteurs'?params.famille:'all'
  const projects = await getProjects({
    status,
    ...(params.search !== undefined ? { search: params.search } : {}),
  })

  const hasDefaultListTeaser = status === 'all' && initialFamily === 'all' && !params.search
  const catalogueTeaser = initialView === 'grid' && hasDefaultListTeaser ? (
    <Suspense fallback={null}>
      <PublishedCatalogueTeaser kind="project" locale={await getLocale()} knownSlugs={new Set(getMockProjects().map(project => project.slug))} />
    </Suspense>
  ) : null

  return (
    <ProjectsClient
      projects={projects}
      initialFamily={initialFamily}
      catalogueTeaser={catalogueTeaser}
      needsListTeaserOnReturn={initialView === 'map' && hasDefaultListTeaser}
    />
  )
}
