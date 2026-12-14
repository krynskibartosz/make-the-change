'use server'

import { isMockDataSource } from '@/lib/mock/data-source'
import { createEmptyCheckoutSession } from '@/lib/mock/mock-checkout-session'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { completeMockCheckoutAction } from '@/app/[locale]/(screens)/products/_features/mock-commerce-actions'
import type { MockCheckoutCustomer } from '@/lib/mock/mock-checkout-session'
import {
  clearCurrentCheckoutSession,
  getCurrentCheckoutSession,
  setCurrentCheckoutSession,
} from '@/lib/mock/mock-checkout-session-server'
import { addAddress } from '@/lib/mock/mock-addresses'
import {
  getCurrentMockAddresses,
  setCurrentMockAddresses,
} from '@/lib/mock/mock-addresses-server'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'

export async function saveCheckoutCustomerAction(customer: MockCheckoutCustomer): Promise<void> {
  const session = await getCurrentCheckoutSession()
  await setCurrentCheckoutSession({ ...session, customer })
}

export async function completeCheckoutAction(
  locale: string, expectedQuote: string,
): Promise<{ ok: false; error: 'empty_cart' | 'no_customer' | 'quote_changed' | 'unavailable' }> {
  const checkoutSession = await getCurrentCheckoutSession()
  const customer = isMockDataSource ? createEmptyCheckoutSession().customer : checkoutSession.customer

  if (!isMockDataSource && (!customer.email || !customer.name || !customer.street || !customer.postalCode || !customer.city)) {
    return { ok: false, error: 'no_customer' }
  }

  const result = await completeMockCheckoutAction(customer, expectedQuote)
  if (!result.ok) return { ok:false,error:result.error }

  await setCurrentCheckoutSession({
    customer,
    completedOrder: {
      orderId: result.orderId,
      totalEur: result.totalEur,
      partnerOrders: result.partnerOrders,
    },
  })

  redirect(`/${locale}/products/checkout/confirmation`)
}

export async function clearCheckoutSessionAction(): Promise<void> {
  await clearCurrentCheckoutSession()
}

export async function saveAddressAction(address: {
  street: string
  postalCode: string
  city: string
  country: string
}): Promise<{ ok: boolean }> {
  const viewerSession = await getMockViewerSession()
  if (!viewerSession) return { ok: false }

  const addresses = await getCurrentMockAddresses()
  const updated = addAddress(addresses, {
    userId: viewerSession.viewerId,
    ...address,
  })
  await setCurrentMockAddresses(updated)
  revalidatePath('/profile/settings/addresses')
  return { ok: true }
}
