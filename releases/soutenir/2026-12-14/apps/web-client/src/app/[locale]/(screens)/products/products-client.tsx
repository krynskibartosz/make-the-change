'use client'

import '@/styles/soutenir-commerce-desktop.css'
import './shop-editorial.css'

import { Package, ShoppingBag } from 'lucide-react'
import { EmptyArt } from '@/components/lisiaro/empty-art'
import { useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useCallback, useRef, useTransition } from 'react'
import { ProductsPagination } from '@/app/[locale]/(screens)/products/_features/products-pagination'
import type { ProductsPaginationData } from '@/app/[locale]/(screens)/products/_features/products-query'
import {
  buildProductsSearchParams,
  DEFAULT_PRODUCTS_QUERY_STATE,
  type ProductsQueryState,
} from '@/app/[locale]/(screens)/products/_features/query-state'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { shopCopy } from './_features/shop-copy'
import { ClientCatalogProductCard } from './_components/client-catalog-product-card'

export type Product = {
  id: string
  slug: string
  name_default: string
  short_description_default?: string | null
  price: number
  stock_quantity?: number | null
  featured?: boolean | null
  category_id?: string | null
  cardFormat?: string | null
  confirmationRequired?: boolean
  producer_name?: string | null
  image_url?: string | null
  images?: string[] | null
  isTemporaryVisual?: boolean
  created_at: string
}

type Props = {
  products: Product[]
  pagination: ProductsPaginationData
  initialQueryState: ProductsQueryState
  categoryLabels?: Readonly<Record<string, string>>
  cartCount: number
  simulationAvailable: boolean
}

const CATEGORIES = ['', 'coffrets', 'miels', 'soins'] as const

const CART_DOCK_BOTTOM = 'calc(env(safe-area-inset-bottom) + 0.5rem + var(--lz-netlify-badge-clearance, 0rem))'

export function ProductsClient({ products, pagination, initialQueryState, cartCount, categoryLabels, simulationAvailable }: Props) {
  const tProducts = useTranslations('products')
  const tNavigation = useTranslations('navigation')
  const locale = useLocale()
  const copy = shopCopy(locale)
  const hasFilters = Boolean(initialQueryState.search || initialQueryState.category || initialQueryState.producer || initialQueryState.tag)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const allCategory = useRef<HTMLButtonElement>(null)

  const updateQuery = useCallback(
    (patch: Partial<ProductsQueryState>, options?: { resetPage?: boolean }) => {
      const nextState = { ...DEFAULT_PRODUCTS_QUERY_STATE, ...initialQueryState, ...patch }
      if ((options?.resetPage ?? true) && patch.page === undefined) nextState.page = 1
      const query = buildProductsSearchParams(nextState).toString()
      if (query === searchParams.toString()) return
      startTransition(() => router.push(query ? `${pathname}?${query}` : pathname, { scroll: false }))
    },
    [initialQueryState, pathname, router, searchParams],
  )

  return (
    <>
      <div data-lz-commerce-shop-bar>
        <div>
          <h1>{copy.title}</h1>
          <p data-lz-shop-intro>{copy.note}</p>
        </div>
        <div data-lz-shop-dock>
          <p><strong>{copy.trial}</strong><br />{copy.rules}</p>
          <Link href="/products/cart" data-lz-commerce-outline aria-label={copy.openCart(cartCount)}>
            <ShoppingBag size={17} aria-hidden="true" />
            <span>{tNavigation('cart')}</span>{cartCount > 0 && <span className="lz-commerce-count" aria-hidden="true">{cartCount}</span>}
          </Link>
        </div>
      </div>
      {!simulationAvailable && <p data-lz-shop-unavailable role="status">{copy.paused}</p>}
      <nav data-mtc-wide-shop-filter aria-label={copy.browse}>
        <div data-lz-shop-options className="no-scrollbar flex gap-2 overflow-x-auto">
        {CATEGORIES.map((category, index) => (
          <button
            key={category || 'all'}
            ref={category === '' ? allCategory : undefined}
            type="button"
            aria-pressed={initialQueryState.category === category}
            onClick={() => updateQuery({ category: category })}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${
              initialQueryState.category === category
                ? 'border-lime-300 bg-lime-300 text-[#0B0F15]'
                : 'border-white/10 bg-white/[0.03] text-white/60'
            }`}
          >
            {(locale === 'fr' ? categoryLabels?.[category] : undefined) ?? copy.categories[index]}
          </button>
        ))}
        </div>
        <p data-lz-shop-count role="status" aria-live="polite" aria-atomic="true">{isPending ? copy.loading : copy.count(pagination.totalItems)}</p>
      </nav>

      <div data-mtc-wide-shop data-mtc-wide-content aria-busy={isPending} className="w-full px-4 pb-28">
        {products.length === 0 ? (
          <div data-lz-commerce-empty className="flex min-h-[300px] flex-col items-center justify-center p-5 text-center">
            {simulationAvailable ? <EmptyArt kind="produits" compact /> : <Package className="mb-4 h-11 w-11 text-muted-foreground" aria-hidden="true" />}
            <p className="text-lg font-bold text-foreground">{hasFilters ? copy.empty : copy.emptyAll}</p>
            {hasFilters ? <div className="mt-4"><button type="button" onClick={() => { allCategory.current?.focus(); updateQuery(DEFAULT_PRODUCTS_QUERY_STATE) }} data-lz-commerce-outline>{copy.reset}</button></div>
              : simulationAvailable && <Link href="/advantages" className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">{copy.back}</Link>}
          </div>
        ) : (
          <ul data-mtc-wide-grid className="m-0 grid list-none grid-cols-2 gap-4 p-0">
            {products.map((product) => (
              <li key={product.id}>
                <ClientCatalogProductCard
                  product={product}
                  outOfStockLabel={tProducts('card.sold_out')}
                  showcase={{ confirmationLabel: copy.hold, mini: copy.mini }}
                />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8">
          <ProductsPagination
            pagination={pagination}
            isPending={isPending}
            onPageChange={(page) => updateQuery({ page }, { resetPage: false })}
            labels={{
              previous: tProducts('pagination.previous'),
              next: tProducts('pagination.next'),
              page: tProducts('pagination.page'),
              of: tProducts('pagination.of'),
              itemsCount: copy.count,
            }}
          />
        </div>
      </div>

      <div data-lz-commerce-mobile-dock
        className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4"
        style={{ bottom: CART_DOCK_BOTTOM }}
      >
        <Link
          href="/products/cart"
          aria-label={copy.openCart(cartCount)}
          className="pointer-events-auto flex h-12 items-center gap-2 rounded-full border border-white/10 bg-[#0B0F15]/92 px-4 text-sm font-black text-white shadow-[0_8px_30px_rgba(0,0,0,0.4)] backdrop-blur-xl transition active:scale-[0.98]"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{tNavigation('cart')}</span>
          {cartCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-lime-300 px-1.5 text-[10px] font-black text-[#0B0F15]">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </>
  )
}
