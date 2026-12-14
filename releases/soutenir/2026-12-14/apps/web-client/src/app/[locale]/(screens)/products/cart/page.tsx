import { isMockDataSource } from '@/lib/mock/data-source'
import { ArrowLeft } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getCurrentMockCart } from '@/lib/mock/mock-commerce-server'
import { getSimulationRules } from '@/lib/lisiaro/lisiaro-data'
import { fixtureRules, toSimulationQuoteProduct } from '@/lib/lisiaro/simulation-quote'
import { getCurrentSimulationQuote } from '@/lib/lisiaro/simulation-quote-server'
import { getMockProductById } from '../_features/mock-products'
import { getCartSuggestionProductIds } from '@/lib/mock/mock-commerce'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { ProductCartClient } from './product-cart-client'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function ProductCartPage({ params }: Props) {
  const { locale } = await params
  const session = await getMockViewerSession()
  const [cart, quote, rules] = await Promise.all([
    getCurrentMockCart(), getCurrentSimulationQuote(session?.viewerId ?? null), getSimulationRules(),
  ])
  const suggestedProducts = getCartSuggestionProductIds(cart).flatMap(id => {
    const item = getMockProductById(id)
    return item ? [toSimulationQuoteProduct(item, rules ?? fixtureRules)] : []
  })

  return (
    <Screen
      header={
        <div className="flex w-full items-center gap-3">
          <Link
            href="/products"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white"
            aria-label="Retour à la boutique"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div>
            <p className="text-[10px] font-black uppercase text-white/35">Boutique partenaire</p>
            <p className="text-sm font-black text-white">Panier et simulation</p>
          </div>
        </div>
      }
      className="bg-[#0B0F15]"
      headerClassName="bg-[#0B0F15]/90"
    >
      <ProductCartClient
        initialCart={cart}
        quote={quote}
        suggestedProducts={suggestedProducts}
        simulationWithoutDetails={isMockDataSource}
        isConnected={Boolean(session)}
        locale={locale}
      />
    </Screen>
  )
}
