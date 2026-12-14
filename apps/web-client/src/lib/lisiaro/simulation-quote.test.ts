import { describe, expect, it } from 'vitest'
import { calculateCartSummary, type MockCart } from '@/lib/mock/mock-commerce'
import { MOCK_PRODUCT_EUCALYPTUS_140G_ID, MOCK_PRODUCT_EUCALYPTUS_ID, MOCK_PRODUCT_ILANGA_COLLECTION_ID } from '@/lib/mock/mock-ids'
import { buildSimulationQuote, fixtureRules, ILANGA_BENEFIT, simulationQuantityAllowed, type SimulationRules } from './simulation-quote'

const cart: MockCart = {lines:[{productId:MOCK_PRODUCT_ILANGA_COLLECTION_ID,quantity:2},{productId:MOCK_PRODUCT_EUCALYPTUS_140G_ID,quantity:1}]}
const rules: SimulationRules = {revision:42,products:[
  {slug:'collection-3-miels-ilanga',priceCents:3001,stock:2},
  {slug:'miel-eucalyptus-140g-ilanga',priceCents:510,stock:1},
],benefits:[{id:ILANGA_BENEFIT,creditCost:215,productSlug:'collection-3-miels-ilanga',discountBps:1250}]}

describe('server simulation quote',()=>{
  it('uses approved variant prices and rounds discounts in integer cents only on the eligible SKU',()=>{
    const quote=buildSimulationQuote(cart,rules,[ILANGA_BENEFIT])
    expect(quote.available).toBe(true)
    expect(quote.lines.map(line=>line.lineCents)).toEqual([6002,510])
    expect(quote.summary).toMatchObject({
      subtotalEur:65.12, discountEur:7.5, discountedSubtotalEur:57.62, shippingEur:6.5,
      totalEur:64.12, appliedAdvantageId:ILANGA_BENEFIT,
    })
  })
  it('does not apply the unlocked rate to an unrelated SKU',()=>{
    expect(buildSimulationQuote({lines:[{productId:MOCK_PRODUCT_EUCALYPTUS_140G_ID,quantity:1}]},rules,[ILANGA_BENEFIT]).summary.discountEur).toBe(0)
  })
  it('limits quantities per variant and rejects fractional, unsupported and duplicate inputs',()=>{
    expect(simulationQuantityAllowed(MOCK_PRODUCT_EUCALYPTUS_140G_ID,2,rules)).toBe(false)
    expect(simulationQuantityAllowed(MOCK_PRODUCT_EUCALYPTUS_ID,2,rules)).toBe(true)
    expect(simulationQuantityAllowed(MOCK_PRODUCT_ILANGA_COLLECTION_ID,1.5,rules)).toBe(false)
    expect(buildSimulationQuote({lines:[...cart.lines,...cart.lines]},rules,[]).available).toBe(false)
    expect(buildSimulationQuote({lines:[{productId:'unknown',quantity:1}]},rules,[]).available).toBe(false)
  })
  it('falls back only for known empty config, never authorizes checkout on an RPC failure',()=>{
    const unlockedAdvantageIds=[ILANGA_BENEFIT]
    expect(buildSimulationQuote(cart,fixtureRules,[]).summary).toEqual(calculateCartSummary(cart,{unlockedAdvantageIds:[]}))
    expect(buildSimulationQuote(cart,null,unlockedAdvantageIds).available).toBe(false)
  })
  it('keeps the lower delivered total when the discount would remove free shipping', () => {
    const singleSeller: MockCart = {lines:[{productId:MOCK_PRODUCT_ILANGA_COLLECTION_ID,quantity:2}]}
    const justAboveFreeShipping: SimulationRules = {...rules, benefits:[{...rules.benefits[0]!, discountBps:1000}]}
    const quote = buildSimulationQuote(singleSeller,justAboveFreeShipping,[ILANGA_BENEFIT])
    expect(quote.unappliedCostlierDiscount).toBe(true)
    expect(quote.summary).toMatchObject({totalEur:60.02, shippingEur:0, discountEur:0, appliedAdvantageId:null})
  })
  it('uses the post-discount balance for shipping and no inactive credits',()=>{
    const noDiscount=buildSimulationQuote(cart,rules,[])
    expect(noDiscount.summary.shippingEur).toBe(0)
    expect(noDiscount.summary.totalEur).toBe(65.12)
  })
})
