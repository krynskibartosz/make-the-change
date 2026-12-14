export type SandboxLocale = 'fr' | 'en' | 'nl'
export type SandboxChoice =
  | { kind: 'cart'; amountCents: number; fingerprint: string }
  | { kind: 'producer' | 'reef'; amountCents: number; slug: string; selectionId?: string }

export const sandboxAccessPath = '/api/stripe-sandbox/access'
export const sandboxCheckoutPath = '/api/stripe-sandbox/checkout'

export function isSandboxLocale(value: unknown): value is SandboxLocale {
  return value === 'fr' || value === 'en' || value === 'nl'
}
export function isSlug(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,89}$/.test(value)
}
export function isValidCents(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 50 && value <= 1_000_000
}

export function parseSandboxChoice(value: unknown, nowMs: number) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const p = value as Record<string, unknown>
  const { amountCents, kind, slug, fingerprint, selectionId, locale, attempt, created } = p
  if (!isValidCents(amountCents) || !isSandboxLocale(locale) ||
      typeof attempt !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(attempt) ||
      typeof created !== 'number' || !Number.isSafeInteger(created) ||
      created < nowMs - 10 * 60_000 || created > nowMs + 30_000) return null
  const fields = ['amountCents', 'kind', 'locale', 'attempt', 'created']
  const validFields = (...extra: string[]) => Object.keys(p).every(k => fields.includes(k) || extra.includes(k))
  if (kind === 'cart' && validFields('fingerprint') && typeof fingerprint === 'string' && /^[a-f0-9]{64}$/.test(fingerprint)) {
    return { kind, amountCents, fingerprint, locale, attempt, created } as const
  }
  if (kind === 'producer' && validFields('slug', 'selectionId') && isSlug(slug) && (selectionId === undefined || isSlug(selectionId))) {
    return { kind, amountCents, slug, selectionId, locale, attempt, created } as const
  }
  if (kind === 'reef' && validFields('slug') && isSlug(slug) && amountCents % 100 === 0 && amountCents >= 100) {
    return { kind, amountCents, slug, selectionId: undefined, locale, attempt, created } as const
  }
  return null
}

export function validateTestKey(value: unknown): value is string {
  return typeof value === 'string' && /^(?:sk|rk|rkcs)_test_[A-Za-z0-9_]{20,220}$/.test(value)
}

export function isStripeHostedCheckout(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.origin === 'https://checkout.stripe.com' && !url.username && !url.password && /^\/(?:c|g)\/pay\/cs_test_[a-zA-Z0-9]{10,160}$/.test(url.pathname)
  } catch {
    return false
  }
}

export function sandboxCopy(locale: SandboxLocale) {
  if (locale === 'en') return {
    label: 'Open Stripe (test)', notice: 'No charge or shipment. Use test details only.',
    error: 'Stripe test checkout could not open. Try again.',
    changed: 'The amount or availability changed. Check your selection and reload this page.',
    access: 'Your test access expired. Open the Stripe test access page again.',
    title: 'Stripe test checkout', paid: 'Test payment confirmed', waiting: 'No test payment confirmed',
    end: 'No real charge, order, shipment or benefit was created.',
    back: 'Back to Lisiaro', cancelled: 'Test checkout cancelled', preserved: 'Your cart was not changed.',
  }
  if (locale === 'nl') return {
    label: 'Open Stripe (test)', notice: 'Geen afschrijving of verzending. Gebruik alleen testgegevens.',
    error: 'Stripe-testcheckout kon niet openen. Probeer het opnieuw.',
    changed: 'Het bedrag of de beschikbaarheid is gewijzigd. Controleer je keuze en herlaad de pagina.',
    access: 'Je testtoegang is verlopen. Open de pagina voor Stripe-testtoegang opnieuw.',
    title: 'Stripe-testcheckout', paid: 'Testbetaling bevestigd', waiting: 'Geen testbetaling bevestigd',
    end: 'Er is geen echte afschrijving, bestelling, verzending of voordeel aangemaakt.',
    back: 'Terug naar Lisiaro', cancelled: 'Testcheckout geannuleerd', preserved: 'Je winkelwagen is niet gewijzigd.',
  }
  return {
    label: 'Ouvrir Stripe (test)', notice: 'Aucun débit ni envoi. Utilisez uniquement des données fictives.',
    error: "Impossible d’ouvrir le paiement Stripe de test. Réessayez.",
    changed: 'Le montant ou la disponibilité a changé. Vérifiez votre choix et rechargez cette page.',
    access: 'L’accès de test a expiré. Rouvrez la page d’accès au test Stripe.',
    title: 'Paiement Stripe de test', paid: 'Paiement de test confirmé', waiting: 'Aucun paiement de test confirmé',
    end: 'Aucun débit, aucune commande, aucun envoi ni avantage réel.',
    back: 'Retour à Lisiaro', cancelled: 'Paiement de test annulé', preserved: 'Votre panier n’a pas été modifié.',
  }
}
