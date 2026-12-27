import { CommerceFlowHeader } from '../_components/commerce-flow-header'
import { CommerceFlowMobileFrame } from '../_components/commerce-flow-mobile-frame'
import { isMockDataSource } from '@/lib/mock/data-source'
import { redirect } from 'next/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getCurrentSimulationQuote } from '@/lib/lisiaro/simulation-quote-server'
import { getCurrentMockCart } from '@/lib/mock/mock-commerce-server'
import { getCurrentCheckoutSession } from '@/lib/mock/mock-checkout-session-server'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { PaiementClient } from './paiement-client'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function CheckoutPaiementPage({ params }: Props) {
  const { locale } = await params
  const viewerSession = await getMockViewerSession()
  const [cart, checkoutSession, quote] = await Promise.all([
    getCurrentMockCart(),
    getCurrentCheckoutSession(),
    getCurrentSimulationQuote(viewerSession?.viewerId ?? null),
  ])

  if (cart.lines.length === 0) {
    redirect(`/${locale}/products/cart`)
  }
  if (!isMockDataSource && !checkoutSession.customer.email) {
    redirect(`/${locale}/products/checkout/infos`)
  }

  return (
    <Screen className="bg-background" contentClassName="lz-commerce-flow">
      <CommerceFlowMobileFrame stage="review" locale={locale} header={<CommerceFlowHeader locale={locale} stage="review" back={isMockDataSource ? "cart" : "info"} />}>
        <PaiementClient
          quote={quote}
          simulationWithoutDetails={isMockDataSource}
          customer={checkoutSession.customer}
          isConnected={Boolean(viewerSession)}
          locale={locale}
        />
      </CommerceFlowMobileFrame>
    </Screen>
  )
}
