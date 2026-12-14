import { getMockProductById, type MockProductSeed } from '@/app/[locale]/(screens)/products/_features/mock-products'
import { getSellerShippingProfile, type CartSummary, type MockCart } from '@/lib/mock/mock-commerce'

export type SimulationRules = {
  revision: number
  products: { slug: string; priceCents: number; stock: number }[]
  benefits: { id: string; creditCost: number; productSlug: string; discountBps: number }[]
}
export const fixtureRules: SimulationRules = { revision: 0, products: [], benefits: [] }
export const ILANGA_BENEFIT = 'code-ilanga-coffret-10'
const ILANGA_COLLECTION = 'collection-3-miels-ilanga'
const MAX_CART_LINES = 30
export const MAX_SIMULATED_QUANTITY = 999

export function simulationBenefitFor(id: string, rules: SimulationRules) {
  if (id !== ILANGA_BENEFIT) return null
  return rules.benefits.find(rule => rule.id === id && rule.productSlug === ILANGA_COLLECTION)
    ?? { id, creditCost: 200, productSlug: ILANGA_COLLECTION, discountBps: 1000 }
}

export function simulationProduct<T extends Pick<MockProductSeed, 'slug' | 'price_eur_equivalent' | 'stock_quantity' | 'variants'>>(product: T, rules: SimulationRules): T {
  const values = (slug: string) => {
    const row = rules.products.find(rule => rule.slug === slug)
    return row ? { price_eur_equivalent: row.priceCents / 100, stock_quantity: row.stock } : {}
  }
  return {
    ...product, ...values(product.slug),
    ...(product.variants ? { variants: product.variants.map(sku => ({ ...sku, ...values(sku.slug ?? product.slug) })) } : {}),
  }
}

export function simulationQuantityAllowed(productId: string, quantity: number, rules: SimulationRules) {
  const product = getMockProductById(productId)
  return Boolean(product && Number.isSafeInteger(quantity) && quantity >= 0 &&
    (quantity === 0 || quantity <= Math.min(MAX_SIMULATED_QUANTITY, simulationProduct(product, rules).stock_quantity)))
}

export type SimulationQuoteProduct = Pick<MockProductSeed,
  'id' | 'slug' | 'name_default' | 'image_url' | 'price_eur_equivalent' | 'stock_quantity' | 'producer_id'
> & { producer: { name_default: string } }

export function toSimulationQuoteProduct(product: MockProductSeed, rules: SimulationRules): SimulationQuoteProduct {
  const {id,slug,name_default,image_url,price_eur_equivalent,stock_quantity,producer_id,producer} = simulationProduct(product,rules)
  return {id,slug,name_default,image_url,price_eur_equivalent,stock_quantity,producer_id,producer:{name_default:producer.name_default}}
}

export type SimulationQuote = {
  revision: number
  available: boolean
  unappliedCostlierDiscount: boolean
  lines: Array<{ product: SimulationQuoteProduct; productId: string; quantity: number; lineCents: number }>
  summary: CartSummary
}

export function buildSimulationQuote(cart: MockCart, rules: SimulationRules | null, unlockedAdvantageIds: string[]): SimulationQuote {
  const current = rules ?? fixtureRules
  let available = rules !== null && cart.lines.length <= MAX_CART_LINES
  const seen = new Set<string>()
  const lines: SimulationQuote['lines'] = []
  for (const line of cart.lines) {
    const seed = getMockProductById(line.productId)
    if (!seed || line.quantity < 1 || seen.has(line.productId) || !simulationQuantityAllowed(line.productId, line.quantity, current)) available = false
    if (!seed || seen.has(line.productId) || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_SIMULATED_QUANTITY) continue
    seen.add(line.productId)
    const product = toSimulationQuoteProduct(seed, current)
    lines.push({ ...line, product, lineCents: Math.round(product.price_eur_equivalent * 100) * line.quantity })
  }
  const discount = simulationBenefitFor(ILANGA_BENEFIT, current)
  let unappliedCostlierDiscount = false
  const sellerGroups = Array.from(new Set(lines.map(line => line.product.producer_id))).map(sellerId => {
    const sellerLines = lines.filter(line => line.product.producer_id === sellerId)
    const subtotal = sellerLines.reduce((sum, line) => sum + line.lineCents, 0)
    const eligible = discount && unlockedAdvantageIds.includes(discount.id)
      ? sellerLines.filter(line => line.product.slug === discount.productSlug).reduce((sum, line) => sum + line.lineCents, 0) : 0
    const requestedDeduction = Math.min(subtotal, Math.max(0, Math.round(eligible * (discount?.discountBps ?? 0) / 10_000)))
    const profile = getSellerShippingProfile(sellerId)
    const threshold = Math.round((profile?.freeThresholdEur ?? 0) * 100)
    const postage = (amount: number) => profile && amount < threshold ? Math.round(profile.standardFeeEur * 100) : 0
    const netWithDiscount = subtotal - requestedDeduction
    const costlier = requestedDeduction > 0 && netWithDiscount + postage(netWithDiscount) > subtotal + postage(subtotal)
    if (costlier) unappliedCostlierDiscount = true
    const deduction = costlier ? 0 : requestedDeduction
    const net = subtotal - deduction
    const shipping = postage(net)
    return {
      sellerId, subtotalEur: subtotal / 100, discountEur: deduction / 100, discountedSubtotalEur: net / 100,
      shippingEur: shipping / 100, totalEur: (net + shipping) / 100,
      amountUntilFreeShippingEur: Math.max(0, threshold - net) / 100,
      appliedAdvantageId: deduction > 0 ? discount?.id ?? null : null,
    }
  })
  const total = (key: 'subtotalEur' | 'discountEur' | 'discountedSubtotalEur' | 'shippingEur' | 'totalEur' | 'amountUntilFreeShippingEur') =>
    sellerGroups.reduce((sum, group) => sum + Math.round(group[key] * 100), 0) / 100
  return { revision: current.revision, available, unappliedCostlierDiscount, lines, summary: {
    sellerGroups, subtotalEur: total('subtotalEur'), discountEur: total('discountEur'),
    discountedSubtotalEur: total('discountedSubtotalEur'), shippingEur: total('shippingEur'),
    totalEur: total('totalEur'), amountUntilFreeShippingEur: total('amountUntilFreeShippingEur'),
    appliedAdvantageId: sellerGroups.find(group => group.appliedAdvantageId)?.appliedAdvantageId ?? null,
  } }
}
