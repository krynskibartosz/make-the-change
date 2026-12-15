import { CommerceFlowHeader } from '../_components/commerce-flow-header'
// apps/web-client/src/app/[locale]/(screens)/products/checkout/infos/page.tsx
import { isMockDataSource } from '@/lib/mock/data-source'
import { redirect } from 'next/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getCurrentMockCart } from '@/lib/mock/mock-commerce-server'
import { getCurrentCheckoutSession } from '@/lib/mock/mock-checkout-session-server'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import {
  getCurrentMockAddresses,
} from '@/lib/mock/mock-addresses-server'
import { getUserAddresses, getDefaultAddress } from '@/lib/mock/mock-addresses'
import { InfosClient } from './infos-client'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function CheckoutInfosPage({ params }: Props) {
  const { locale } = await params
  if (isMockDataSource) redirect(`/${locale}/products/checkout/paiement`)
  const [cart, session, viewerSession, allAddresses] = await Promise.all([
    getCurrentMockCart(),
    getCurrentCheckoutSession(),
    getMockViewerSession(),
    getCurrentMockAddresses(),
  ])

  if (cart.lines.length === 0) {
    redirect(`/${locale}/products/cart`)
  }

  const userId = viewerSession?.viewerId ?? null
  const savedAddresses = userId ? getUserAddresses(allAddresses, userId) : []
  const defaultAddress = userId ? getDefaultAddress(allAddresses, userId) : undefined

  // Pre-fill checkout customer from default address if the session customer is empty
  const customer = session.customer
  const hasFilledCustomer = Boolean(customer.street)
  const initialCustomer =
    !hasFilledCustomer && defaultAddress
      ? {
          ...customer,
          street: defaultAddress.street,
          postalCode: defaultAddress.postalCode,
          city: defaultAddress.city,
          country: defaultAddress.country,
        }
      : customer

  return (
    <Screen className="bg-background" contentClassName="lz-commerce-flow">
      <CommerceFlowHeader locale={locale} stage="info" back="cart" />
      <InfosClient
        initialCustomer={initialCustomer}
        isConnected={Boolean(viewerSession)}
        savedAddresses={savedAddresses}
        locale={locale}
      />
    </Screen>
  )
}
