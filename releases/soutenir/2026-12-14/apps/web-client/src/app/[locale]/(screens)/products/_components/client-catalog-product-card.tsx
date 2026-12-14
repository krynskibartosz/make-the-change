'use client'

import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { isLocalPackshot, photoSrcSet } from '@/lib/media/photo-srcset'
import { indicativeVisualLabel, isIndicativeHoneyPackshot } from '@/lib/media/product-media-role'
import { useLocale } from 'next-intl'
import { ArrowRight, Package } from 'lucide-react'
import { getProductPhotoTone } from '../[id]/product-photo-tone'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'

type ClientCatalogProduct = {
  id: string
  slug: string
  name_default: string
  price?: number
  stock_quantity?: number | null
  image_url?: string | null
  images?: string[] | null
  producer_name?: string | null
  isTemporaryVisual?: boolean
  category_id?: string | null
  cardFormat?: string | null
  confirmationRequired?: boolean
}

type Props = {
  product: ClientCatalogProduct
  outOfStockLabel: string
  showcase?: { confirmationLabel: string; mini: string }
}

const formatEuro = (value: number) =>
  new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(value)

export function ClientCatalogProductCard({ product, outOfStockLabel, showcase }: Props) {
  const locale = useLocale()
  const imageUrl =
    sanitizeImageUrl(product.image_url) ??
    (product.images?.length ? sanitizeImageUrl(product.images[0]) : undefined)
  const inStock = (product.stock_quantity ?? 0) > 0
  const price = product.price ?? 0
  const simplify = (s:string) => s.toLowerCase().replace(/\s/g,'')
  const format = showcase && product.cardFormat && !simplify(product.name_default).includes(simplify(product.cardFormat))
    ? product.cardFormat === '4 miniatures' ? showcase.mini : product.cardFormat
    : null

  return (
    <article data-lz-commerce-card="product" data-lz-shop-card={showcase ? true : undefined} itemScope itemType="https://schema.org/Product" className="h-full">
      <meta itemProp="name" content={product.name_default} />
      {!showcase && <div itemProp="offers" itemScope itemType="https://schema.org/Offer">
        <meta itemProp="price" content={price.toFixed(2)} />
        <meta itemProp="priceCurrency" content="EUR" />
      </div>}
      <Link data-lz-pending-link=""
        href={`/products/${product.slug}`}
        className="group flex h-full flex-col gap-2 active:scale-[0.98]"
      >
        <div data-lz-commerce-card-media data-lz-shop-matte={showcase ? getProductPhotoTone(product.category_id) : undefined} className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-zinc-800">
          {imageUrl ? (
            <img
              src={imageUrl}
              {...photoSrcSet(imageUrl, showcase ? 'shopEditorialCard' : 'productCard')}
              loading="lazy"
              decoding="async"
              data-mtc-photo-package={isLocalPackshot(imageUrl) || undefined}
              alt={showcase ? '' : product.name_default}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-white/[0.04]">
              <Package className="h-10 w-10 text-white/20" aria-hidden="true" />
            </div>
          )}
          {inStock && isIndicativeHoneyPackshot(imageUrl) && (
            <small data-lisiaro-indicative-image className="absolute left-2 top-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {indicativeVisualLabel(locale)}
            </small>
          )}
          {!inStock && (
            <div data-lz-commerce-unavailable className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="rounded-full bg-black/60 px-2 py-1 text-[10px] font-bold uppercase text-red-400">
                {outOfStockLabel}
              </span>
            </div>
          )}
        </div>
        <div data-lz-commerce-card-copy className="mt-1.5 flex flex-col gap-1">
          <span data-lz-shop-maker className="text-[11px] font-bold uppercase text-zinc-400">
            {product.producer_name}
            {format && <span data-lz-shop-format> <span aria-hidden="true">· </span>{format}</span>}
          </span>
          <h3 className="line-clamp-2 text-sm font-semibold text-white">{product.name_default}</h3>
          <div data-lz-shop-card-foot>
            <div>
              {inStock && <span data-lz-commerce-price className="text-sm font-black text-white">{formatEuro(price)}</span>}
              {inStock && showcase && product.confirmationRequired && <span data-lz-shop-confirmation>{showcase.confirmationLabel}</span>}
            </div>
            {showcase && <ArrowRight data-lz-shop-card-arrow size={18} aria-hidden="true" />}
          </div>
        </div><NavigationPending /></Link>
    </article>
  )
}
