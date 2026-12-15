import type { Metadata, ResolvingMetadata } from 'next'
import { lisiaroEditorialMetadata } from './_features/journal-metadata'
import { FieldJournalIndex } from './_features/field-journal'
import { isMockDataSource } from '@/lib/mock/data-source'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { Locale } from '@make-the-change/core/i18n'
import { defaultLocale, isLocale } from '@make-the-change/core/i18n'
import { getLocale, getTranslations } from 'next-intl/server'
import { getBlogPosts } from '@/app/[locale]/(site)/blog/_features/blog-data'
import { BlogShell } from '@/app/[locale]/(site)/blog/_features/blog-shell'
import { Link } from '@/i18n/navigation'
import { cn, formatDate, getLocalizedContent } from '@/lib/utils'

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const copy = lisiaroEditorialMetadata('journal', await getLocale())
  const { openGraph } = await parent
  return {
    ...copy,
    openGraph: { ...copy, images: openGraph?.images ?? [] },
  }
}

interface BlogPageProps {
  searchParams: Promise<{
    category?: string | string[]
  }>
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const t = await getTranslations('marketing_pages.blog_list')
  const localeValue = await getLocale()
  const locale: Locale = isLocale(localeValue) ? localeValue : defaultLocale
  const params = await searchParams
  const editorial = process.env.MTC_LISIARO_PREVIEW === '1'

  const rawPosts = await getBlogPosts()
  const posts = rawPosts.map((post) => ({
    ...post,
    title: getLocalizedContent(post.titleI18n, locale, post.title),
    excerpt: getLocalizedContent(post.excerptI18n, locale, post.excerpt),
  }))

  const categoryParam = Array.isArray(params.category) ? params.category[0] : params.category
  const selectedCategory = categoryParam?.trim() || 'all'
  const normalizedCategory = selectedCategory.toLowerCase()

  const categories = Array.from(
    new Set(
      posts
        .flatMap((post) => post.tags)
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
    ),
  ).sort((first, second) => first.localeCompare(second))

  const filteredPosts =
    normalizedCategory === 'all'
      ? posts
      : posts.filter((post) => post.tags.some((tag) => tag.trim().toLowerCase() === normalizedCategory))

  const featuredPost = filteredPosts.find((post) => post.featured) || filteredPosts[0]
  const otherPosts = filteredPosts.filter((post) => post.id !== featuredPost?.id)

  if (editorial) return <FieldJournalIndex locale={locale} categories={categories} active={normalizedCategory} featured={featuredPost} articles={otherPosts} example={isMockDataSource} />

  return (
    <BlogShell title="Blog">
      {/* Halo lumineux */}
      <div data-lisiaro-mag-glow="" className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-lime-500/5 blur-[100px] pointer-events-none z-0" aria-hidden="true" />

      {/* HERO éditorial */}
      <header data-mtc-mag-heading className="relative z-10 px-6 pt-24 pb-6 flex flex-col items-start">
        <p className="text-[10px] font-bold tracking-[0.25em] text-lime-400 uppercase mb-3 m-0">
          {t('badge')}
        </p>
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-balance text-white hyphens-none leading-[1.1]">
          {t('title')}
        </h1>
        <p className="text-base font-light leading-relaxed text-pretty text-gray-400">
          {t('description')}
        </p>
      </header>

      {/* Chips catégories scrollables */}
      {categories.length > 0 ? (
        <nav data-mtc-mag-filters aria-label="Catégories du blog" className="relative z-10 w-full overflow-x-auto pb-2 mb-6 pt-2 px-6" style={{ scrollbarWidth: 'none' }}>
          <ul className="flex gap-2 m-0 p-0 list-none items-center">
            <li>
              <Link
                href="/blog"
                aria-current={normalizedCategory === "all" ? "page" : undefined}
                className={cn(
                  'whitespace-nowrap px-4 py-2 rounded-full text-sm block',
                  normalizedCategory === 'all'
                    ? 'bg-lime-400 text-[#0B0F15] font-bold'
                    : 'border border-white/10 bg-white/5 text-gray-400',
                )}
              >
                {t('categories.all')}
              </Link>
            </li>
            {categories.map((category) => {
              const isActive = normalizedCategory === category.toLowerCase()
              return (
                <li key={category}>
                  <Link
                    href={`/blog?category=${encodeURIComponent(category)}`}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      'whitespace-nowrap px-4 py-2 rounded-full text-sm block',
                      isActive
                        ? 'bg-lime-400 text-[#0B0F15] font-bold'
                        : 'border border-white/10 bg-white/5 text-gray-400',
                    )}
                  >
                    {category}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      ) : null}

      {/* Hero Card : article à la une */}
      {featuredPost ? (
        <Link
          href={`/blog/${featuredPost.slug}`}
          data-mtc-mag-feature
          className="relative z-10 mx-6 mb-8 block overflow-hidden rounded-3xl aspect-[4/5] sm:aspect-video border border-white/5 shadow-2xl bg-[#1A1F26] group"
        >
          <article className="h-full w-full">
          {featuredPost.coverImage ? (
            // biome-ignore lint/performance/noImgElement: blog cover can be remote
            <img
              src={featuredPost.coverImage}
              {...photoSrcSet(featuredPost.coverImage, 'editorialHero')}
              fetchPriority="high"
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-lime-500/20 via-emerald-900/20 to-[#0B0F15]" />
          )}
          <div data-mtc-mag-scrim className="absolute inset-0 bg-gradient-to-t from-[#0B0F15] via-[#0B0F15]/80 to-transparent" />

          <div data-mtc-mag-feature-copy className="absolute bottom-0 left-0 w-full p-6 flex flex-col items-start">
            <p className="px-2.5 py-1 rounded-md bg-white/10 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider mb-3 m-0">
              {locale === 'en' ? 'Featured' : locale === 'nl' ? 'Uitgelicht' : 'À la une'}
            </p>
            <h2 className="text-2xl font-black text-white mb-2 leading-tight text-balance">
              {featuredPost.title}
            </h2>
            <p data-mtc-desktop>{featuredPost.excerpt}</p>
            {featuredPost.publishedAt ? (
              <time dateTime={String(featuredPost.publishedAt)} className="text-xs text-gray-300 font-medium">
                {formatDate(featuredPost.publishedAt)}
              </time>
            ) : null}
          </div>
          </article>
        </Link>
      ) : null}

      {/* Flux d'articles : liste compacte */}
      {otherPosts.length > 0 ? (
        <ul data-mtc-mag-list className="relative z-10 px-6 flex flex-col gap-6 mb-12 m-0 p-0 list-none">
          {otherPosts.map((post) => {
            const primaryTag = post.tags[0]
            return (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="block group cursor-pointer w-full hover:bg-white/[0.02] p-2 -mx-2 rounded-2xl transition-colors"
                >
                  <article className="flex items-center gap-4 w-full">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-white/5 bg-[#1A1F26]">
                  {post.coverImage ? (
                    // biome-ignore lint/performance/noImgElement: blog cover can be remote
                    <img
                      src={post.coverImage}
                      {...photoSrcSet(post.coverImage, 'newsThumb')}
                      loading="lazy"
                      decoding="async"
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1A1F26]" />
                  )}
                </div>
                <div className="flex flex-col justify-center flex-1 min-w-0 py-1">
                  {primaryTag ? (
                    <p className="text-[10px] font-bold text-lime-400 uppercase tracking-widest mb-1.5 m-0">
                      {primaryTag}
                    </p>
                  ) : null}
                  <h3 className="text-base font-bold text-white leading-snug line-clamp-2 mb-2 text-pretty">
                    {post.title}
                  </h3>
                  {post.publishedAt ? (
                    <time dateTime={String(post.publishedAt)} className="text-xs text-gray-500">
                      {formatDate(post.publishedAt)}
                    </time>
                  ) : null}
                </div>
                  </article>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <section aria-labelledby="empty-blog-title" className="relative z-10 mx-6 flex flex-col items-center rounded-3xl border border-white/[0.05] bg-gradient-to-b from-white/[0.05] to-transparent p-8 text-center">
          <h2 id="empty-blog-title" className="mb-2 text-base font-bold text-white">{t('empty_title')}</h2>
          <p className="text-sm text-gray-400 text-pretty">{t('empty_description')}</p>
        </section>
      )}
    </BlogShell>
  )
}
