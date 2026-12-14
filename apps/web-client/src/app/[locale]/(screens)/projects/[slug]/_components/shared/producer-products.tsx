import { ArrowUpRight, Package } from 'lucide-react'
import { getPublicProductById } from '@/app/[locale]/(screens)/products/[id]/product-detail-data'
import type { ProducerProduct } from '@/app/[locale]/(screens)/projects/_types/project'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { getLocalizedContent } from '@/lib/utils'
import { partnerOffersCopy } from './partner-offers-copy'
import './partner-offers.css'

interface Props {
  products: ProducerProduct[] | null
  locale?: string
}

export async function ProjectProducerProductsSection({ products, locale = 'fr' }: Props) {
  const productIds = [...new Set((products ?? []).map(({ id }) => id))]
  const records = await Promise.all(productIds.map((id) => getPublicProductById(id)))
  const shopProducts = records.filter((product) => product !== null)
  if (shopProducts.length === 0) return null

  const copy = partnerOffersCopy(locale)
  const euro = new Intl.NumberFormat(copy.numberLocale, { style: 'currency', currency: 'EUR' })
  return (
    <section className="pc-partner-shop w-full max-w-full">
      <h3 className="mb-1 text-xl font-bold text-white">{copy.shop}</h3>
      <p className="pc-partner-offers__intro mb-4 text-xs text-white/45">{copy.shopIntro}</p>
      <ul
        data-pc-shop-columns={shopProducts.length > 2 ? 3 : 2}
        className="pc-partner-shop__items relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pl-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {shopProducts.map((product) => {
          const title = getLocalizedContent(product.name_i18n, locale, product.name_default)
          const seller = getLocalizedContent(product.producer.name_i18n, locale, product.producer.name_default)
          const imageUrl = sanitizeImageUrl(product.image_url)
          const price = Number.isFinite(product.price_eur_equivalent) && product.price_eur_equivalent >= 0
            ? euro.format(product.price_eur_equivalent) : copy.pricePending
          return (
            <li className="pc-partner-shop__item w-44 shrink-0 snap-center" key={product.id}>
              <Link href={`/products/${product.slug}`} className="pc-partner-shop__card group flex flex-col">
                <div className="pc-partner-shop__media aspect-square overflow-hidden rounded-xl border border-white/5 bg-white/5">
                  {imageUrl ? (
                    <img src={imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="h-8 w-8 text-white/30" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="pc-partner-shop__content">
                  <h4 className="pc-partner-shop__title mt-3 text-sm font-bold text-white">{title}</h4>
                  {seller ? <p className="pc-partner-shop__seller mt-1 text-xs">{copy.seller} {seller}</p> : null}
                  <p className="pc-partner-shop__price mt-1 text-sm font-black text-white">{price}</p>
                  {product.availabilityStatus === 'confirmation_required' ? <p className="pc-partner-shop__availability mt-1 text-xs">{copy.availabilityPending}</p> : null}
                  <span className="pc-partner-offers__action">
                    {copy.product}<ArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
