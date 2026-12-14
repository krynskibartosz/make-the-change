import {publishedLisiaroItem} from '@/lib/lisiaro/lisiaro-data'
import {PublishedEditorialDetails} from '@/components/lisiaro/published-editorial-details'
import { getSimulationRules } from '@/lib/lisiaro/lisiaro-data'
import { fixtureRules, simulationProduct } from '@/lib/lisiaro/simulation-quote'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { buildPublicAppUrl } from '@/lib/public-url'
import { getLocalizedContent } from '@/lib/utils'
import { getMockProducts } from '../_features/mock-products'
import { getPublicProductById } from './product-detail-data'
import { ProductQuickView } from './product-quick-view'

type ProductDetailPageProps = {
  params: Promise<{
    id: string
  }>
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getPublicProductById(id)

  if (!product) {
    return {}
  }

  const locale=await getLocale()
  const title=getLocalizedContent(product.name_i18n,locale,product.name_default)
  const description=getLocalizedContent(product.description_i18n,locale,product.description_default)
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.image_url ? [product.image_url] : [],
    },
  }
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params
  const locale = await getLocale()
  const product = await getPublicProductById(id)

  if (!product) {
    notFound()
  }

  const published=locale==='fr'&&product.slug?await publishedLisiaroItem('product',product.slug):null
  const rules = await getSimulationRules()
  const relatedProducts = getMockProducts().map(item => simulationProduct(item, rules ?? fixtureRules))
    .filter(
      (p) =>
        p.producer_id === product.producer_id &&
        p.id !== product.id &&
        !p.variants?.some((v) => v.id === product.id),
    )
    .slice(0, 4)

  const productName = getLocalizedContent(product.name_i18n, locale, product.name_default || '')

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    description: product.description_default,
    image: product.image_url ? [product.image_url] : [],
    sku: product.id,
    ...(product.availabilityStatus === 'confirmation_required'
      ? {}
      : {
          offers: {
            '@type': 'Offer',
            url: buildPublicAppUrl(`/products/${product.id}`),
            priceCurrency: 'EUR',
            price: product.price_eur_equivalent ?? 0,
            availability:
              (product.stock_quantity ?? 0) > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        }),
  }
  const structuredDataJson = JSON.stringify(structuredData).replace(/</g, '\\u003c')

  return (
    <>
      <FullScreenSlideModal
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      title={productName}
        fallbackHref="/products"
        headerMode="dynamic"
        asPage
      >
        <ProductQuickView product={product} relatedProducts={relatedProducts} />
        {published?.editorial && <div className="mx-auto max-w-5xl px-5 py-5"><PublishedEditorialDetails kind="product" fields={published.editorial} locale={locale} /></div>}
      </FullScreenSlideModal>
      <script type="application/ld+json">{structuredDataJson}</script>
    </>
  )
}
