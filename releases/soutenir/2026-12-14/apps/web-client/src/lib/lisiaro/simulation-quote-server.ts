import 'server-only'
import { createHash } from 'node:crypto'
import { getCurrentMockCart, getCurrentUnlockedAdvantageIds } from '@/lib/mock/mock-commerce-server'
import { getSimulationRules } from './lisiaro-data'
import { buildSimulationQuote } from './simulation-quote'

export async function getCurrentSimulationQuote(userId: string | null) {
  const [cart, rules, unlocked] = await Promise.all([
    getCurrentMockCart(), getSimulationRules(), getCurrentUnlockedAdvantageIds(userId),
  ])
  const quote = buildSimulationQuote(cart, rules, unlocked)
  const fingerprint = createHash('sha256').update(JSON.stringify([
    quote.revision,
    quote.lines.map(({productId,quantity,lineCents,product}) => [productId,quantity,lineCents,product.stock_quantity]),
    quote.summary,
  ])).digest('hex')
  return { ...quote, fingerprint }
}
