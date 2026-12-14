import 'server-only'
import type { Advantage } from '../../_features/mock-advantages'
import { fixtureRules, simulationBenefitFor } from '@/lib/lisiaro/simulation-quote'

/** An unset DB override falls back to the same explicit fixture as redemption. */
export function resolveDiscountTerms(advantage: Advantage): Advantage {
  if (advantage.type !== 'discount' || advantage.simulationDiscountBps !== undefined) return advantage
  const fixture = simulationBenefitFor(advantage.id, fixtureRules)
  if (!fixture || fixture.productSlug !== advantage.productSlug || fixture.creditCost !== advantage.priceCredits) return advantage
  return { ...advantage, simulationDiscountBps: fixture.discountBps }
}
