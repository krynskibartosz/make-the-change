import { LisiaroMarketingCompact } from '@/app/[locale]/(site)/(home)/lisiaro-marketing-compact'
import { EmptyArt } from '@/components/lisiaro/empty-art'
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react'
import type { PropsWithChildren } from 'react'
import { EditorialFooter, EditorialMast } from '@/app/[locale]/_components/editorial-desktop'
import { LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { formatDate } from '@/lib/utils'
import { ArticleShareButton } from './blog-shell'
import type { BlogPost } from './blog-types'
import { RenderTipTapContent } from './content/render-tiptap-content'
import './field-journal.css'

const localized = {
  fr: {
    nav: ['Projets', 'Le journal', 'À propos', 'Devenir partenaire', 'Contact'],
    navigation: 'Navigation du site', menu: 'Menu', kicker: 'Le journal de Lisiaro',
    title: 'Carnets du vivant.', lead: 'Des récits et des repères pour comprendre les projets, les habitats et les gestes de celles et ceux qui y travaillent.',
    themes: 'Thèmes', all: 'Tous les articles', featured: 'À la une', read: 'Lire l’article', archive: 'À lire aussi',
    results: 'Articles par thème', noMatch: 'Aucun article dans ce thème', noMatchLead: 'Choisissez un autre thème pour poursuivre la lecture.',
    empty: 'Les carnets s’écrivent', emptyLead: 'Les articles apparaîtront ici une fois publiés.',
    back: 'Revenir au journal', share: 'Partager cet article', projects: 'Découvrir les projets',
    exampleLabel: 'Récit d’exemple',
    editorialNote: 'Récit d’exemple : il ne constitue pas un compte rendu de terrain ni une mesure d’impact de Lisiaro.',
    exploreTopic: 'Revenir aux articles sur le thème', about: 'À propos de Lisiaro', privacy: 'Confidentialité', footer: 'Liens du journal',
  },
  en: {
    nav: ['Projects', 'Journal', 'About', 'Become a partner', 'Contact'],
    navigation: 'Site navigation', menu: 'Menu', kicker: 'The Lisiaro journal',
    title: 'Notes from the field.', lead: 'Stories and insights about the projects, habitats and people doing the work.',
    themes: 'Topics', all: 'All articles', featured: 'Featured', read: 'Read the article', archive: 'More to read',
    results: 'Articles by topic', noMatch: 'No articles in this topic', noMatchLead: 'Choose another topic to keep reading.',
    empty: 'Notes in the making', emptyLead: 'Articles will appear here when published.',
    back: 'Back to the journal', share: 'Share this article', projects: 'Explore projects',
    exampleLabel: 'Example story',
    editorialNote: 'An example story, not a field report or a measurement of Lisiaro’s impact.',
    exploreTopic: 'Back to articles about', about: 'About Lisiaro', privacy: 'Privacy', footer: 'Journal links',
  },
  nl: {
    nav: ['Projecten', 'Dagboek', 'Over ons', 'Partner worden', 'Contact'],
    navigation: 'Sitenavigatie', menu: 'Menu', kicker: 'Het dagboek van Lisiaro',
    title: 'Veldnotities.', lead: 'Verhalen en inzichten over projecten, leefgebieden en de mensen die er werken.',
    themes: 'Thema’s', all: 'Alle artikelen', featured: 'Uitgelicht', read: 'Lees het artikel', archive: 'Lees ook',
    results: 'Artikelen per thema', noMatch: 'Geen artikelen in dit thema', noMatchLead: 'Kies een ander thema om verder te lezen.',
    empty: 'Veldnotities in de maak', emptyLead: 'Hier verschijnen artikelen zodra ze gepubliceerd zijn.',
    back: 'Terug naar het dagboek', share: 'Deel dit artikel', projects: 'Ontdek de projecten',
    exampleLabel: 'Voorbeeldverhaal',
    editorialNote: 'Een voorbeeldverhaal, geen veldverslag of meting van de impact van Lisiaro.',
    exploreTopic: 'Terug naar artikelen over', about: 'Over Lisiaro', privacy: 'Privacy', footer: 'Dagboeklinks',
  },
} as const

const hrefs = ['/projects', '/blog', '/about', '/partners', '/contact'] as const
const labels = (locale: string) => localized[locale === 'en' || locale === 'nl' ? locale : 'fr']

function JournalFrame({ locale, children, article = false }: PropsWithChildren<{ locale: string; article?: boolean }>) {
  const t = labels(locale)
  const links = hrefs.map((href, i) => <li key={href}><Link href={href} aria-current={href === '/blog' && !article ? 'page' : undefined}>{t.nav[i]}</Link></li>)
  return (
    <div className="lz-journal" data-lisiaro-field-journal="" data-lisiaro-editorial="journal">
      <EditorialMast active="blog" locale={locale} nested={article} />
      <header className="lz-journal-mast" data-lisiaro-editorial-mobile="">
        <div className="lz-journal-wrap lz-journal-bar">
          <Link className="lz-journal-brand" href="/" aria-label="Lisiaro"><span aria-hidden="true"><LisiaroSupportHeaderBrand /></span></Link>
          <nav className="lz-journal-nav" aria-label={t.navigation}><ul>{links}</ul></nav>
          <LisiaroMarketingCompact locale={locale} active="/blog" nested={article} />
        </div>
      </header>
      {children}
      <footer className="lz-journal-footer" data-lisiaro-editorial-mobile="">
        <div className="lz-journal-wrap">
          <Link className="lz-journal-brand" href="/" aria-label="Lisiaro"><span aria-hidden="true"><LisiaroSupportHeaderBrand /></span></Link>
          <nav aria-label={t.footer}><ul><li><Link href="/about">{t.about}</Link></li><li><Link href="/projects">{t.projects}</Link></li><li><Link href="/privacy">{t.privacy}</Link></li></ul></nav>
        </div>
      </footer>
      <EditorialFooter locale={locale} />
    </div>
  )
}

function JournalImage({ image, kind }: { image: string | null; kind: 'featured' | 'card' | 'article' }) {
  const sizes = {
    featured: '(max-width: 720px) calc(100vw - 40px), (max-width: 1400px) 52vw, 710px',
    card: '(max-width: 540px) calc(100vw - 40px), (max-width: 1120px) 45vw, 418px',
    article: '(max-width: 900px) calc(100vw - 40px), 880px',
  }[kind]
  return (
    <div className="lz-journal-photo" data-photo={kind}>
      {image ? (
        // biome-ignore lint/performance/noImgElement: existing local responsive optimizations and remote blog photos
        <img src={image} {...photoSrcSet(image, 'editorialHero')} sizes={sizes} loading={kind === 'card' ? 'lazy' : undefined} fetchPriority={kind === 'card' ? undefined : 'high'} decoding="async" alt="" />
      ) : <BookOpen size={44} strokeWidth={1} aria-hidden="true" />}
    </div>
  )
}

export function FieldJournalIndex({ locale, categories, active, featured, articles, example = false }: {
  locale: string; categories: string[]; active: string; featured?: BlogPost; articles: BlogPost[]; example?: boolean
}) {
  const t = labels(locale)
  const all = active === 'all'
  const filtered = !all && featured ? [featured, ...articles] : articles
  const activeCategory = categories.find(category => category.toLowerCase() === active)
  const toCategory = (category: string) => `/blog?category=${encodeURIComponent(category)}` as const
  return (
    <JournalFrame locale={locale}>
      <section className="lz-journal-wrap lz-journal-opening" aria-labelledby="lz-journal-title">
        <header><p className="lz-journal-kicker">{t.kicker}</p><h1 id="lz-journal-title">{t.title}</h1></header>
        <p className="lz-journal-lead">{t.lead}</p>
      </section>
      {categories.length > 0 && (
        <nav className="lz-journal-wrap lz-journal-filters" aria-label={t.themes}>
          <div className="lz-journal-kicker" aria-hidden="true">{t.themes}</div>
          <ul>
            <li><Link href="/blog" aria-current={all ? 'page' : undefined} scroll={false}>{t.all}</Link></li>
            {categories.map(category => <li key={category}><Link href={toCategory(category)} aria-current={active === category.toLowerCase() ? 'page' : undefined} scroll={false}>{category}</Link></li>)}
          </ul>
        </nav>
      )}
      {all && featured && (
        <div className="lz-journal-wrap">
          <article className="lz-journal-hero">
            <Link href={`/blog/${featured.slug}`}>
              <JournalImage image={featured.coverImage} kind="featured" />
              <div className="lz-journal-hero-copy">
                <p className="lz-journal-kicker">{t.featured}{featured.tags[0] && ` · ${featured.tags[0]}`}</p>
                {example && <span className="lz-journal-example">{t.exampleLabel}</span>}
                <h2>{featured.title}</h2>
                {featured.excerpt && <p className="lz-journal-excerpt">{featured.excerpt}</p>}
                {featured.publishedAt && <time className="lz-journal-feature-date" dateTime={featured.publishedAt} data-lisiaro-editorial-only="">{formatDate(featured.publishedAt, locale)}</time>}
                <span className="lz-journal-read" aria-hidden="true">{t.read}<ArrowUpRight size={17} /></span>
              </div>
            </Link>
          </article>
        </div>
      )}
      {filtered.length > 0 ? (
        <section className="lz-journal-wrap lz-journal-archive" aria-labelledby="lz-journal-archive-title">
          <h2 id="lz-journal-archive-title">{all ? t.archive : activeCategory ?? t.results}</h2>
          <ul>
            {filtered.map(post => (
              <li key={post.id}>
                <article className="lz-journal-card">
                  <Link href={`/blog/${post.slug}`}>
                    <JournalImage image={post.coverImage} kind="card" />
                    <div className="lz-journal-card-copy">
                      <div className="lz-journal-kicker">{(activeCategory ?? post.tags[0]) && <span>{activeCategory ?? post.tags[0]}</span>}{post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>}</div>
                      {example && <span className="lz-journal-example">{t.exampleLabel}</span>}
                      <h3>{post.title}</h3>
                      <ArrowUpRight size={19} aria-hidden="true" />
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : !featured && (
        <section className="lz-journal-wrap lz-journal-empty" aria-labelledby="lz-journal-empty-title">
          {!all && <EmptyArt kind="produits" compact />}
          <h2 id="lz-journal-empty-title">{all ? t.empty : t.noMatch}</h2>
          <p>{all ? t.emptyLead : t.noMatchLead}</p>
          {!all && <Link href="/blog">{t.all}<ArrowUpRight aria-hidden="true" size={17} /></Link>}
        </section>
      )}
    </JournalFrame>
  )
}

export function FieldJournalArticle({ locale, post, readingTime, relatedProject, jsonLd, example = false }: {
  locale: string; post: BlogPost; readingTime: string; relatedProject: { href: string; label: string } | null; jsonLd: string; example?: boolean
}) {
  const t = labels(locale)
  return (
    <JournalFrame locale={locale} article>
      <script type="application/ld+json">{jsonLd}</script>
      <article className="lz-journal-wrap lz-journal-reading">
        <div className="lz-journal-reader-toolbar">
          <Link href="/blog"><ArrowLeft size={17} aria-hidden="true" />{t.back}</Link>
          <ArticleShareButton label={t.share} className="lz-journal-share" />
        </div>
        <header className="lz-journal-article-heading">
          <p className="lz-journal-kicker">{post.tags[0] ?? t.kicker} · {readingTime}</p>
          <h1>{post.title}</h1>
          {post.excerpt && <p className="lz-journal-lead">{post.excerpt}</p>}
          <div className="lz-journal-byline">
            {post.author && <span>{post.author.name}</span>}
            {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, locale)}</time>}
          </div>
        </header>
        {example && <p className="lz-journal-evidence">{t.editorialNote}</p>}
        {post.coverImage && <JournalImage image={post.coverImage} kind="article" />}
        <div className="lz-journal-article-body">
          <RenderTipTapContent content={post.content} className="lz-journal-prose" />
          {relatedProject && <Link className="lz-journal-related" href={relatedProject.href}>{relatedProject.label}<ArrowUpRight size={17} aria-hidden="true" /></Link>}
          {post.tags[0] && <p className="lz-journal-topic" data-lisiaro-editorial-only="">
            <Link href={`/blog?category=${encodeURIComponent(post.tags[0])}`}>{t.exploreTopic} « {post.tags[0]} »<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </p>}
        </div>
      </article>
    </JournalFrame>
  )
}
