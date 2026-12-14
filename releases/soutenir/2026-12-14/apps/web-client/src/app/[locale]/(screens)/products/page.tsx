import { PublishedCatalogueTeaser } from '@/components/lisiaro/published-catalogue'
import { Suspense } from 'react'
import { publishedLisiaroCatalogue } from '@/lib/lisiaro/lisiaro-data'
import { getMockProducts } from './_features/mock-products'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { parseProductsQueryState } from '@/app/[locale]/(screens)/products/_features/query-state'
import { Link } from '@/i18n/navigation'
import { getCurrentMockCart } from '@/lib/mock/mock-commerce-server'
import { getLocalizedContent } from '@/lib/utils'
import { getProducts } from './_features/get-products'
import { shopCopy } from './_features/shop-copy'
import { type Product, ProductsClient } from './products-client'

type ProductsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(): Promise<Metadata> {
  const title = shopCopy(await getLocale()).title
  return { title, openGraph: { title } }
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const locale = await getLocale()
  const copy = shopCopy(locale)
  const params = await searchParams
  const queryState = parseProductsQueryState(params)

  const [{ products: productsList, pagination, resolvedCategory, simulationAvailable }, cart, categoryRows] = await Promise.all([
    getProducts(queryState),
    getCurrentMockCart(),
    publishedLisiaroCatalogue('category'),
  ])

  const products: Product[] = productsList.map((product) => ({
    ...product,
    name_default: getLocalizedContent(product.name_i18n, locale, product.name_default),
    short_description_default: getLocalizedContent(
      product.short_description_i18n,
      locale,
      product.short_description_default || '',
    ),
    description_default: getLocalizedContent(
      product.description_i18n,
      locale,
      product.description_default || '',
    ),
    price: product.price,
  }))

  return (
    <Screen
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      desktopBreadcrumb={{ title: copy.title, fallbackHref: '/advantages' }}
      header={
        <div className="flex w-full items-center gap-3">
          <Link
            href="/advantages"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-colors active:bg-white/10"
            aria-label={copy.back}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <h1 className="truncate text-sm font-black text-white">{copy.title}</h1>
        </div>
      }
      className="bg-[#0B0F15] lz-partner-shop-screen"
      headerClassName="bg-[#0B0F15]/90"
    >
      <section data-lz-shop-section className="pb-12 pt-0 md:pb-16 md:pt-2">
        <ProductsClient
          products={products}
          pagination={pagination}
          simulationAvailable={simulationAvailable}
          initialQueryState={{
            ...queryState,
            category: resolvedCategory,
            page: pagination.currentPage,
          }}
          categoryLabels={Object.fromEntries((categoryRows ?? []).map(item => [item.slug, item.title]))}
          cartCount={cart.lines.reduce((sum, line) => sum + line.quantity, 0)}
        />
      </section>
      {!queryState.search && !queryState.category && !queryState.producer && !queryState.tag && <Suspense fallback={null}><PublishedCatalogueTeaser kind="product" locale={locale} knownSlugs={new Set(getMockProducts().map(item => item.slug))} /></Suspense>}
    </Screen>
  )
}
