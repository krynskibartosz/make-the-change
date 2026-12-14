import { IllustratedEmptyState, illustratedEmptyCopy, EmptyStateLink } from '@/components/lisiaro/illustrated-empty-state'
import { PublishedEditorialDetails } from './published-editorial-details'
import { localizeCatalogueCopy } from '@/lib/lisiaro/localized-catalogue'
import { isStudioPublicMedia } from '@/lib/media/studio-media'
import Image from 'next/image'
import { cache } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { catalogueHref, catalogueKinds, relatedCatalogueItems, type CatalogueKind } from '@/lib/lisiaro/catalogue-navigation'
import { getMockProjects } from '@/app/[locale]/(tabs)/projects/_features/mock-projects'
import { publishedLisiaroCatalogue, publishedLisiaroItem, type CatalogueItem } from '@/lib/lisiaro/lisiaro-data'

const copy = {
  fr: { directory: 'Catalogue du vivant', back: 'Tout le catalogue', home: 'Accueil', linked: 'Fiches liées au projet', project: 'Projet associé', empty: 'Aucune fiche publiée pour le moment.', updates: 'Nouvelles du terrain', kinds: { project: 'Projets', product: 'Produits', benefit: 'Avantages', species: 'Espèces', category: 'Catégories' } },
  en: { directory: 'Explore the catalogue', back: 'Back to the catalogue', home: 'Home', linked: 'Related to this project', project: 'Related project', empty: 'No entries have been published yet.', updates: 'Field updates', kinds: { project: 'Projects', product: 'Products', benefit: 'Benefits', species: 'Species', category: 'Categories' } },
  nl: { directory: 'Ontdek de catalogus', back: 'Terug naar de catalogus', home: 'Start', linked: 'Bij dit project', project: 'Bijbehorend project', empty: 'Er zijn nog geen fiches gepubliceerd.', updates: 'Nieuws uit het veld', kinds: { project: 'Projecten', product: 'Producten', benefit: 'Voordelen', species: 'Soorten', category: 'Categorieën' } },
} as const
export const catalogueLanguage = (locale: string) => locale === 'en' || locale === 'nl' ? locale : 'fr'
type Language = ReturnType<typeof catalogueLanguage>
const groups = cache(async () => Promise.all(catalogueKinds.map(async kind => ({ kind, entries: await publishedLisiaroCatalogue(kind) }))))
const wrap = 'mx-auto w-full max-w-6xl px-5 py-10 md:px-10 md:py-16'
const knownProjects = new Set(getMockProjects().map(project => project.slug))
// Keep the full silhouette on transparent species illustrations and product cutouts;
// leave photographic editorial imagery full-bleed without altering its colours.
const isCutout = (item: CatalogueItem) =>
  Boolean(item.imagePath && /\/(?:transparent|cutouts)\//i.test(item.imagePath))

const action = 'inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4'

function CatalogueGrid({ entries, lang }: { entries: CatalogueItem[]; lang: Language }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map(item => {const localized=localizeCatalogueCopy(item,lang);return (
        <li key={item.kind + ':' + item.slug}>
          <Link href={catalogueHref(item)} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
            {item.imagePath && <div className="relative aspect-[16/10] bg-muted"><Image src={item.imagePath} unoptimized={isStudioPublicMedia(item.imagePath)} alt="" fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 350px" className={isCutout(item) ? 'object-contain p-4 md:p-6' : 'object-cover group-hover:opacity-90'} /></div>}
            <div className="flex flex-1 flex-col items-start gap-2 p-5">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{copy[lang].kinds[item.kind]}</span>
              <span className="flex w-full items-start justify-between gap-3 text-lg font-semibold">{localized.title}<ArrowUpRight size={18} aria-hidden className="shrink-0" /></span>
              <p className="line-clamp-3 text-sm text-muted-foreground">{localized.summary}</p>
            </div>
          </Link>
        </li>
      )})}
    </ul>
  )
}

export async function PublishedDirectory({ locale }: { locale: string }) {
  const lang = catalogueLanguage(locale), t = copy[lang]
  const discover = lang === 'fr' ? 'Découvrir les projets' : lang === 'nl' ? 'Ontdek de projecten' : 'Explore projects'
  const groupResults = await groups()
  const available = groupResults.flatMap(group => group.entries?.length ? [{ ...group, entries: group.entries }] : [])
  const unavailable = groupResults.some(group => group.entries === null)
  return (
    <div className={wrap} data-lz-published-directory>
      <Link href="/" className={action}><ArrowLeft size={16} aria-hidden />{t.home}</Link>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">{t.directory}</h1>
      {available.length ? (
        <div className="mt-8 space-y-12">
          <nav className="flex flex-wrap gap-4" aria-label={t.directory}>
            {available.map(group => <a key={group.kind} href={'#' + group.kind} className={action}>{t.kinds[group.kind]}<ArrowDownRight size={15} aria-hidden /></a>)}
          </nav>
          {available.map(group => <section key={group.kind} id={group.kind} className="scroll-mt-20 space-y-4" aria-labelledby={'title-' + group.kind}><h2 id={'title-' + group.kind} className="text-2xl font-semibold">{t.kinds[group.kind]}</h2><CatalogueGrid entries={group.entries} lang={lang} /></section>)}
        </div>
      ) : (
        <div className="mt-8" data-lz-catalogue-empty>
          {unavailable ? (
            <p className="mb-3 text-muted-foreground">{illustratedEmptyCopy(locale).unavailable}</p>
          ) : (
            <IllustratedEmptyState art="biodex" title={t.empty}>
              <EmptyStateLink href="/projects">{discover}</EmptyStateLink>
            </IllustratedEmptyState>
          )}
          {unavailable && <EmptyStateLink href="/projects">{discover}</EmptyStateLink>}
        </div>
      )}
    </div>
  )
}

export async function PublishedCatalogueTeaser({ kind, locale, knownSlugs }: {
  kind: CatalogueKind; locale: string; knownSlugs?: ReadonlySet<string>
}) {
  const lang = catalogueLanguage(locale), t = copy[lang]
  const entries = (await publishedLisiaroCatalogue(kind) ?? []).filter(item => !knownSlugs?.has(item.slug))
  if (!entries.length) return null
  return <section className={wrap + ' space-y-4'} aria-label={t.directory}>
    <h2 className="text-2xl font-semibold">{t.directory}</h2>
    <CatalogueGrid entries={entries.slice(0, 6)} lang={lang} />
    <Link href={'/catalogue#' + kind} className={action}>{t.back}<ArrowUpRight size={16} aria-hidden /></Link>
  </section>
}

export async function PublishedProjectRelations({ slug, locale }: { slug: string; locale: string }) {
  const lang = catalogueLanguage(locale), t = copy[lang]
  const entries = relatedCatalogueItems((await groups()).flatMap(group => group.entries ?? []), slug)
  if (!entries.length) return null
  return <section className="space-y-4" aria-label={t.linked}><h2 className="text-2xl font-semibold">{t.linked}</h2><CatalogueGrid entries={entries} lang={lang} /></section>
}

export async function PublishedCatalogueFiche({ item, locale, children }: { item: CatalogueItem; locale: string; children?: React.ReactNode }) {
  const t = copy[catalogueLanguage(locale)]
  const localized=localizeCatalogueCopy(item,locale)
  const parent = item.kind !== 'project' && item.projectSlug && (knownProjects.has(item.projectSlug) || await publishedLisiaroItem('project', item.projectSlug))
  return <div className={wrap}>
    <Link href={'/catalogue#' + item.kind} className={action}><ArrowLeft size={16} aria-hidden />{t.back}</Link>
    <article className="my-8 grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.kinds[item.kind]}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">{localized.title}</h1>
        <p className="mt-5 max-w-prose whitespace-pre-wrap text-lg leading-relaxed text-muted-foreground">{localized.summary}</p>
        {parent && <Link href={'/projects/' + item.projectSlug} className={action + ' mt-5'}>{t.project}<ArrowUpRight size={16} aria-hidden /></Link>}
      </div>
      {item.imagePath && <figure className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted"><Image src={item.imagePath} unoptimized={isStudioPublicMedia(item.imagePath)} alt="" fill sizes="(max-width: 768px) 90vw, 45vw" className={isCutout(item) ? 'object-contain p-7 md:p-12' : 'object-cover'} /></figure>}
    </article>
    <div className="space-y-10"><PublishedEditorialDetails kind={item.kind} fields={item.editorial} locale={locale} />{children}</div>
  </div>
}
