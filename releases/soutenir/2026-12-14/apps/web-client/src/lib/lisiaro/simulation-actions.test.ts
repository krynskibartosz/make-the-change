import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MOCK_PRODUCT_ILANGA_COLLECTION_ID } from '@/lib/mock/mock-ids'
import type { SimulationRules } from './simulation-quote'

const fn = vi.hoisted(()=>({
  readCart:vi.fn(),writeCart:vi.fn(),clearCart:vi.fn(),events:vi.fn(),writeEvents:vi.fn(),unlocked:vi.fn(),
  rules:vi.fn(),session:vi.fn(),balance:vi.fn(),order:vi.fn(),
}))
vi.mock('server-only',()=>({}))
vi.mock('./lisiaro-data',()=>({getSimulationRules:fn.rules}))
vi.mock('@/lib/mock/mock-commerce-server',()=>({
  getCurrentMockCart:fn.readCart,setCurrentMockCart:fn.writeCart,clearCurrentMockCart:fn.clearCart,
  getCurrentMockCommerceEvents:fn.events,setCurrentMockCommerceEvents:fn.writeEvents,
  getCurrentUnlockedAdvantageIds:fn.unlocked,
}))
vi.mock('@/lib/mock/mock-session-server',()=>({getMockViewerSession:fn.session}))
vi.mock('@/lib/mock/mock-member-data-server',()=>({getCurrentMockImpactCreditsBalance:fn.balance}))
vi.mock('@/lib/mock/mock-order-history-server',()=>({persistCurrentMockOrder:fn.order}))

import { addProductToCartAction, completeMockCheckoutAction, redeemAdvantageAction, updateCartLineAction } from '@/app/[locale]/(screens)/products/_features/mock-commerce-actions'
import { getCurrentSimulationQuote } from './simulation-quote-server'
const productId=MOCK_PRODUCT_ILANGA_COLLECTION_ID
const customer={email:'test@example.invalid',name:'A B',street:'Test',postalCode:'1000',city:'Test',country:'BE'}
const rules:SimulationRules={revision:1,products:[{slug:'collection-3-miels-ilanga',priceCents:4321,stock:1}],benefits:[
  {id:'code-ilanga-coffret-10',creditCost:123,productSlug:'collection-3-miels-ilanga',discountBps:1750},
]}

describe('simulation cart and checkout actions',()=>{
  beforeEach(()=>{
    vi.resetAllMocks()
    fn.readCart.mockResolvedValue({lines:[{productId,quantity:1}]})
    fn.rules.mockResolvedValue(rules);fn.session.mockResolvedValue({viewerId:'fixture', faction:null})
    fn.balance.mockResolvedValue(999);fn.events.mockResolvedValue([]);fn.unlocked.mockResolvedValue(['code-ilanga-coffret-10'])
  })
  it('rejects sold-out quantities and bad mutations without changing the cart',async()=>{
    expect(await addProductToCartAction(productId)).toEqual({ok:false,reason:'unavailable'})
    expect((await updateCartLineAction(productId,1.5)).ok).toBe(false)
    expect(fn.writeCart).not.toHaveBeenCalled()
  })
  it('requires review after re-pricing and never writes an order or consumes an advantage',async()=>{
    const original=await getCurrentSimulationQuote('fixture')
    fn.rules.mockResolvedValue({...rules,revision:2,products:[{...rules.products[0]!,priceCents:1234}]})
    expect(await completeMockCheckoutAction(customer,original.fingerprint)).toEqual({ok:false,error:'quote_changed'})
    expect(fn.writeEvents).not.toHaveBeenCalled()
    expect(fn.order).not.toHaveBeenCalled()
    expect(fn.clearCart).not.toHaveBeenCalled()
  })
  it('persists exactly the reviewed simulation amount and SKU price snapshot, never a paid order',async()=>{
    const quote=await getCurrentSimulationQuote('fixture')
    expect(await completeMockCheckoutAction(customer,quote.fingerprint)).toMatchObject({ok:true,totalEur:quote.summary.totalEur})
    expect(fn.order).toHaveBeenCalledWith('fixture',expect.objectContaining({
      status:'simulated',total_euros:quote.summary.totalEur,
      items:[expect.objectContaining({product_snapshot:expect.objectContaining({priceEuros:43.21})})],
    }))
  })
  it('rejects stale credit cost and rate before any debit',async()=>{
    expect(await redeemAdvantageAction('code-ilanga-coffret-10',200,1000)).toEqual({ok:false,error:'changed'})
    expect(fn.writeEvents).not.toHaveBeenCalled()
    expect(await redeemAdvantageAction('code-ilanga-coffret-10',123,1750)).toEqual({ok:true,balance:876})
  })
})
