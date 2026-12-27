import { CommerceFlowHeader } from '../_components/commerce-flow-header'
import { CommerceFlowMobileFrame } from '../_components/commerce-flow-mobile-frame'
import { isMockDataSource } from '@/lib/mock/data-source'
import { redirect } from 'next/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getCurrentCheckoutSession } from '@/lib/mock/mock-checkout-session-server'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { ConfirmationClient } from './confirmation-client'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function CheckoutConfirmationPage({ params }: Props) {
  const { locale } = await params
  const [checkoutSession, viewerSession] = await Promise.all([
    getCurrentCheckoutSession(),
    getMockViewerSession(),
  ])

  if (!checkoutSession.completedOrder) {
    redirect(`/${locale}/products/cart`)
  }

  return (
    <Screen className="bg-background" contentClassName="lz-commerce-flow">
      <CommerceFlowMobileFrame stage="done" locale={locale} header={<CommerceFlowHeader locale={locale} stage="done" back="shop" />}>
        <ConfirmationClient
          simulationWithoutDetails={isMockDataSource}
          completedOrder={checkoutSession.completedOrder}
          isConnected={Boolean(viewerSession)}
          locale={locale}
        />
      </CommerceFlowMobileFrame>
    </Screen>
  )
}
