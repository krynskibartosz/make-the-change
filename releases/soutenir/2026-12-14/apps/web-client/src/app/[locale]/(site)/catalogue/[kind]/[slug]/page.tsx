import { localizeCatalogueCopy } from '@/lib/lisiaro/localized-catalogue'
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { PublishedCatalogueFiche } from '@/components/lisiaro/published-catalogue'
import { isCatalogueKind } from '@/lib/lisiaro/catalogue-navigation'
import { publishedLisiaroItem } from '@/lib/lisiaro/lisiaro-data'

type Props = { params: Promise<{ locale: string; kind: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind, slug, locale } = await params
  const item = isCatalogueKind(kind) ? await publishedLisiaroItem(kind, slug) : null
  if (!item) return {}
  const {title,summary}=localizeCatalogueCopy(item,locale)
  return {title, description: summary, robots: { index: false, follow: false }}
}

export default async function CatalogueFichePage({ params }: Props) {
  const { locale, kind, slug } = await params
  if (!isCatalogueKind(kind)) notFound()
  const item = await publishedLisiaroItem(kind, slug)
  if (!item) notFound()
  if (kind === 'project') redirect(`/${locale}/projects/${item.slug}`)
  return <PublishedCatalogueFiche item={item} locale={locale} />
}
