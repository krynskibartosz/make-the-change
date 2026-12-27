import { CommerceFlowHeader } from '../checkout/_components/commerce-flow-header'
import { CommerceFlowMobileFrame } from '../checkout/_components/commerce-flow-mobile-frame'
import { isMockDataSource } from '@/lib/mock/data-source'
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
    <Screen className="bg-background" contentClassName="lz-commerce-flow">
      <CommerceFlowMobileFrame stage="cart" locale={locale} header={<CommerceFlowHeader locale={locale} stage="cart" back="shop" />}>
        <ProductCartClient
          initialCart={cart}
          quote={quote}
          suggestedProducts={suggestedProducts}
          simulationWithoutDetails={isMockDataSource}
          isConnected={Boolean(session)}
          locale={locale}
        />
      </CommerceFlowMobileFrame>
    </Screen>
  )
}
