// Stripe dashboard verifies the account sandbox, fixed amount and livemode=false before
// its exact public Payment Link can be committed here. No keys or request inputs.
const reviewedStripeTestUrl: string = 'https://buy.stripe.com/test_bJeeVeahmgnVf2Fasa7ok00'

export function stripeTestPaymentHref(raw: string = reviewedStripeTestUrl): string | undefined {
  const shape = /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/
  if (raw !== raw.trim() || !shape.test(raw)) return undefined
  return raw
}

export function stripeTestPaymentHrefForSoutenir(env: Record<string, string | undefined>) {
  if (
    env.MTC_APP_SURFACE !== 'support' ||
    env.MTC_LISIARO_PREVIEW !== '1' ||
    env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock'
  ) return undefined
  return stripeTestPaymentHref()
}
