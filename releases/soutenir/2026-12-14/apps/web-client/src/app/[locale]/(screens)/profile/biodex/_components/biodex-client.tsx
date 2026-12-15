'use client'

import { EmptyStateLink, IllustratedEmptyState, illustratedEmptyCopy, emptyActionClass } from '@/components/lisiaro/illustrated-empty-state'
import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from '@/i18n/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { matchesBiodexCatalogue, normalizeBiodexSearch, type BiodexCatalogueEntry, type BiodexCatalogueProject } from './biodex-catalogue'
import { getBiodexCatalogueCopy } from './biodex-catalogue-copy'
import { SpeciesCardEnhanced } from './species-card-enhanced'
import './biodex-catalogue.css'

export function BiodexClient({ species, projects, children, unavailable }: {
  species: BiodexCatalogueEntry[]
  projects: BiodexCatalogueProject[]
  children?: ReactNode
  unavailable?: boolean
}) {
  const t = useTranslations('marketing_pages.biodex')
  const locale = useLocale()
  const [titleVisible, setTitleVisible] = useState(false)
  const [query, setQuery] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const [projectSlug, setProjectSlug] = useState('')
  const desktopCopy = getBiodexCatalogueCopy(locale)
  const copy = locale === 'nl'
    ? { name: 'BioDex', intro: 'Ontdek de soorten die verbonden zijn met de projecten. Alle fiches zijn vrij toegankelijk.', images: 'Naturalistische illustraties' }
    : locale === 'en'
      ? { name: 'BioDex', intro: 'Explore the species connected to the projects. Every species page is free to read.', images: 'Natural history illustrations' }
      : { name: 'BioDex', intro: 'Explore les espèces liées aux projets. Toutes les fiches sont en accès libre.', images: 'Illustrations naturalistes' }

  const sortedSpecies = useMemo(
    () => [...species].sort((a, b) => a.name_default.localeCompare(b.name_default, locale)),
    [species, locale],
  )
  const sortedProjects = useMemo(() => [...projects].sort((a, b) => a.label.localeCompare(b.label, locale)), [projects, locale])
  const activeProject = sortedProjects.find(project => project.slug === projectSlug)
  const search = normalizeBiodexSearch(query)
  const visible = new Set(sortedSpecies.filter(item => matchesBiodexCatalogue(item, search, projectSlug)).map(item => item.id))
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setTitleVisible(e.currentTarget.scrollTop > 80)
  }, [])

  const screenHeader = (
    <div className="flex w-full items-center gap-2">
      <Link href="/profile" prefetch={false} aria-label={locale === 'en' ? 'Back to profile' : locale === 'nl' ? 'Terug naar profiel' : 'Retour au profil'}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-muted"
      >
        <ArrowLeft aria-hidden="true" className="h-5 w-5" />
      </Link>
      <span className="flex-1 text-center text-sm font-semibold text-foreground transition-opacity duration-200"
        aria-hidden={!titleVisible} style={{ opacity: titleVisible ? 1 : 0 }}
      >{copy.name}</span>
      <span aria-hidden className="h-11 w-11 shrink-0" />
    </div>
  )

  return (
    <Screen
      className="lz-biodex-shell"
      header={screenHeader}
      onScroll={handleScroll}
      desktopSection="profile"
      desktopBreadcrumb={{ title: copy.name, fallbackHref: '/profile' }}
    >
      <div data-mtc-wide-biodex-header className="lz-biodex-intro w-full px-6 pb-5 pt-6">
        <div>
          <p className="lz-biodex-desktop lz-biodex-kicker">{desktopCopy.kicker}</p>
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-foreground">{copy.name}</h1>
          <p className="lz-biodex-desktop lz-biodex-desktop-intro">{desktopCopy.intro}</p>
          <p className="lz-biodex-mobile-intro text-sm text-muted-foreground">{copy.intro}</p>
        </div>
        {sortedSpecies.length > 0 && <p className="mt-2 text-xs font-medium text-muted-foreground lz-biodex-image-note">{copy.images}</p>}
      </div>

      <div data-mtc-wide-biodex data-mtc-wide-content className="lz-biodex-catalogue w-full px-6 pb-36 pt-2">
        {sortedSpecies.length > 0 ? (
          <>
            <section className="lz-biodex-desktop lz-biodex-controls" aria-labelledby="lz-biodex-catalogue-title">
              <header>
                <h2 id="lz-biodex-catalogue-title">{desktopCopy.catalogue}</h2>
                <p>{desktopCopy.openAccess}</p>
                {sortedProjects.length > 0 && <p>{desktopCopy.context}</p>}
              </header>
              <div className="lz-biodex-controls-fields">
                <label>
                  {desktopCopy.search}
                  <input ref={searchInput} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={desktopCopy.placeholder} />
                </label>
                {sortedProjects.length > 0 && (
                  <label>
                    {desktopCopy.byProject}
                    <span className="lz-biodex-select">
                      <select value={projectSlug} onChange={(event) => setProjectSlug(event.target.value)}>
                        <option value="">{desktopCopy.allProjects}</option>
                        {sortedProjects.map(project => <option value={project.slug} key={project.slug}>{project.label}</option>)}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" />
                    </span>
                  </label>
                )}
              </div>
              <div className="lz-biodex-filter-summary">
                <p role="status">{desktopCopy.count(visible.size)}</p>
                {activeProject && (
                  <Link href={`/projects/${activeProject.slug}`} prefetch={false}>
                    {desktopCopy.viewProject} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </section>
            {visible.size === 0 && (
              <div className="lz-biodex-desktop lz-biodex-no-results">
                <IllustratedEmptyState art="produits" title={desktopCopy.noResults} compact heading="h3">
                  <button type="button" className={emptyActionClass} onClick={() => { setQuery(''); setProjectSlug(''); searchInput.current?.focus() }}>
                    {desktopCopy.reset}
                  </button>
                </IllustratedEmptyState>
              </div>
            )}
            <div data-mtc-wide-grid className="lz-biodex-grid grid grid-cols-2 gap-6">
              {sortedSpecies.map((item, index) => (
                <div key={item.id} data-biodex-taxon={item.id} data-biodex-filtered={!visible.has(item.id) || undefined}>
                  <SpeciesCardEnhanced
                    species={item}
                    imagePriority={index === 0 ? 'high' : index === 1 ? 'auto' : undefined}
                    relatedLabel={item.projectSlugs.length ? desktopCopy.related(item.projectSlugs.length) : undefined}
                  />
                </div>
              ))}
            </div>
          </>
        ) : (
          unavailable ? (
            <p role="status" className="rounded-2xl border border-border px-5 py-4 text-muted-foreground">
              {illustratedEmptyCopy(locale).unavailable}
            </p>
          ) : (
            <IllustratedEmptyState art="biodex" title={t('empty_title')} description={t('empty_description')}>
              <EmptyStateLink href="/projects">{illustratedEmptyCopy(locale).projects}</EmptyStateLink>
            </IllustratedEmptyState>
          )
        )}
        {children && (
          <aside
            className="lz-biodex-desktop lz-biodex-published"
            data-biodex-filtered={Boolean(search || projectSlug) || undefined}
            aria-label={desktopCopy.supplement}
          >
            {children}
          </aside>
        )}
      </div>
    </Screen>
  )
}
