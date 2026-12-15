import { journalStoryMetadata } from '../_features/journal-metadata'
import { FieldJournalArticle } from '../_features/field-journal'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { Locale } from '@make-the-change/core/i18n'
import { defaultLocale, isLocale } from '@make-the-change/core/i18n'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { ArticleShareButton } from '@/app/[locale]/(site)/blog/_features/blog-shell'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { getBlogPostBySlug } from '@/app/[locale]/(site)/blog/_features/blog-data'
import { RenderTipTapContent } from '@/app/[locale]/(site)/blog/_features/content/render-tiptap-content'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { MOCK_BLOG_POST_2_SLUG, MOCK_PROJECT_SARDINIA_SLUG } from '@/lib/mock/mock-ids'
import { formatDate, getLocalizedContent } from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug)

  if (!post) {
    return {}
  }

  const localeValue = await getLocale()
  const locale: Locale = isLocale(localeValue) ? localeValue : defaultLocale
  const localizedTitle = getLocalizedContent(post.titleI18n, locale, post.title)
  const localizedExcerpt = getLocalizedContent(post.excerptI18n, locale, post.excerpt)

  const copy = journalStoryMetadata(locale, localizedTitle, localizedExcerpt, isMockDataSource)

  return {
    ...copy,
    openGraph: {
      ...copy,
      images: post.coverImage ? [post.coverImage] : [],
    },
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const rawPost = await getBlogPostBySlug(slug)
  const t = await getTranslations('marketing_pages.blog_post')
  const localeValue = await getLocale()
  const locale: Locale = isLocale(localeValue) ? localeValue : defaultLocale

  if (!rawPost) {
    notFound()
  }

  const post = {
    ...rawPost,
    title: getLocalizedContent(rawPost.titleI18n, locale, rawPost.title),
    excerpt: getLocalizedContent(rawPost.excerptI18n, locale, rawPost.excerpt),
  }

  const relatedProject =
    post.slug === MOCK_BLOG_POST_2_SLUG
      ? {
          href: `/projects/${MOCK_PROJECT_SARDINIA_SLUG}`,
          label:
            locale === 'en'
              ? 'Explore the olive grove in Sardinia'
              : locale === 'nl'
                ? 'Bekijk het olijfgaardproject op Sardinië'
                : 'Voir le projet de l’oliveraie en Sardaigne',
        }
      : null

  const wordCount = post.rawContent.split(/\s+/).filter(Boolean).length
  const readingTime = Math.max(1, Math.ceil(wordCount / 200))
  const primaryTag = post.tags[0] ?? null
  const authorInitials = post.author?.name
    ? post.author.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'MT'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    image: post.coverImage ? [post.coverImage] : [],
    datePublished: post.publishedAt,
    dateModified: post.publishedAt, // Assuming no modified date available, fallback to published
    author: post.author
      ? [
          {
            '@type': 'Person',
            name: post.author.name,
            image: post.author.avatarUrl,
          },
        ]
      : undefined,
    description: post.excerpt,
  }

  if (process.env.MTC_LISIARO_PREVIEW === '1') return (
    <FieldJournalArticle locale={locale} post={post} readingTime={t('reading_time', { minutes: readingTime })}
      relatedProject={relatedProject} example={isMockDataSource} jsonLd={JSON.stringify(jsonLd).replaceAll('<', '\\u003c')} />
  )

  return (
    <FullScreenSlideModal
      title={post.title}
      fallbackHref="/blog"
      headerMode="dynamic"
      headerRight={<ArticleShareButton />}
      className="bg-[#0B0F15]"
      contentClassName="overflow-y-auto overscroll-contain text-white pb-24"
    >
      <script type="application/ld+json">{JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>

      <article className="mx-auto w-full max-w-[70rem] md:px-8 md:pt-20 lg:px-12">
        <div className="flex flex-col">
          <header className="mx-auto w-full max-w-[44rem] px-6 pb-5 pt-6 md:px-0 md:pb-7 md:pt-0">
            <div className="flex items-center gap-2 mb-4">
              {primaryTag ? (
                <span className="px-2.5 py-1 rounded-md bg-lime-400/10 text-lime-400 text-[10px] font-bold uppercase tracking-wider border border-lime-400/20">
                  {primaryTag}
                </span>
              ) : null}
              <span className="text-xs font-medium text-white/62">
                {t('reading_time', { minutes: readingTime })}
              </span>
            </div>

            <h1 className="mb-4 text-balance text-3xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>

            {/* Author + date */}
            <div className="flex items-center gap-3 py-4 border-y border-white/5">
              {post.author?.avatarUrl ? (
                // biome-ignore lint/performance/noImgElement: remote avatar
                <img
                  src={post.author.avatarUrl}
                  {...photoSrcSet(post.author.avatarUrl, 'newsThumb')}
                  alt=""
                  className="h-10 w-10 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-lime-400 to-green-600 flex items-center justify-center shrink-0">
                  <span aria-hidden="true" className="text-sm font-bold text-[#0B0F15]">{authorInitials}</span>
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white leading-none">
                  {post.author?.name ?? t('team_name')}
                </span>
                {post.publishedAt ? (
                  <time dateTime={post.publishedAt} className="mt-1 text-xs text-white/62">
                    {t('published_on', { date: formatDate(post.publishedAt, locale) })}
                  </time>
                ) : null}
              </div>
            </div>
            {relatedProject ? (
              <Link
                href={relatedProject.href}
                className="mt-4 inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-lime-400/25 bg-lime-400/10 px-3 py-2 text-sm font-semibold text-lime-300 hover:bg-lime-400/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
              >
                {relatedProject.label}
                <span aria-hidden="true">→</span>
              </Link>
            ) : null}
          </header>

          {/* Cover image */}
          <div className="order-first aspect-video w-full overflow-hidden bg-[#1A1F26] md:order-none md:rounded-2xl md:aspect-[2.4/1] lg:aspect-[3/1]">
            {post.coverImage ? (
              // biome-ignore lint/performance/noImgElement: remote cover image
              <img
                src={post.coverImage}
                {...photoSrcSet(post.coverImage, 'editorialHero')}
                fetchPriority="high"
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-lime-500/20 via-emerald-900/20 to-[#0B0F15]" />
            )}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[44rem] px-6 py-8 md:max-w-[66ch] md:px-0 md:pb-12">
          {post.excerpt ? (
            <p className="mb-8 border-l-2 border-lime-400/40 pl-4 text-pretty text-lg leading-relaxed text-white/82">
              {post.excerpt}
            </p>
          ) : null}

          {/* Drop cap on first paragraph via scoped CSS */}
          <style>{`.article-body>div>p:first-of-type::first-letter{font-size:3.5rem;font-weight:900;float:left;margin-right:0.35rem;margin-top:0.1rem;line-height:1;color:inherit}`}</style>
          <div className="article-body">
            <RenderTipTapContent
              content={post.content}
              className="max-w-none [&_p]:leading-relaxed [&_p]:text-inherit text-white/72"
            />
          </div>
        </div>
      </article>
    </FullScreenSlideModal>
  )
}
