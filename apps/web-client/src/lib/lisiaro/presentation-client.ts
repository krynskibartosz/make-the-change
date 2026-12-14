type Scenario = 'boutique' | 'producteur' | 'terrain'

const STORAGE = 'lisiaro-presentation-v2'
const LIFETIME_MS = 60 * 60 * 1_000

// The opt-in is initiated only on /fr/presentation, lives in one tab and
// contains scenario/fixture choices exclusively. No contact or payment data.
export function openPresentationCheckout(
  kind: Scenario,
  selection?: { format?: '140' | '250'; tier?: string },
): boolean {
  if (typeof window === 'undefined') return false
  try {
    const current = JSON.parse(window.sessionStorage.getItem(STORAGE) ?? 'null')
    if (!current || current.kind !== kind || !Number.isSafeInteger(current.since) ||
        current.since > Date.now() || Date.now() - current.since > LIFETIME_MS) return false
    const format = selection?.format === '140' ? '140' : '250'
    const tier = selection?.tier === 'huile-olive' ? 'bouteille'
      : selection?.tier === 'pack-oliveraie' ? 'coffret' : 'libre'
    window.sessionStorage.setItem(STORAGE, JSON.stringify({
      kind, since: current.since, status: 'checkout', format, tier,
    }))
  } catch {
    return false
  }
  window.location.assign('/fr/presentation?continuer=1')
  return true
}
