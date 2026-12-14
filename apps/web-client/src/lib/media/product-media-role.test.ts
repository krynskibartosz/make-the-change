import {describe, expect, it} from 'vitest'
import {botanicalProductImage, indicativeVisualLabel, isIndicativeHoneyPackshot, knownRewardImage} from './product-media-role'

describe('Product and reward image integrity', () => {
  it('labels official flowers as botanical context and rejects similarly named non-partner assets', () => {
    expect(botanicalProductImage('https://www.ilanga-nature.com/web/image/product.image/1733/image_1024/flower.webp','fr')).toBe('Fleurs d’eucalyptus')
    expect(botanicalProductImage('https://www.ilanga-nature.com/web/image/product.image/1734/image_1024/flower.webp','nl')).toBe('Lycheebloemen')
    expect(botanicalProductImage('https://unknown.example/web/image/product.image/1733/image_1024/flower.webp','fr')).toBeUndefined()
    expect(botanicalProductImage('/images/lisiaro/media/produits-ilanga/litchi-140.webp','fr')).toBeUndefined()
  })
  it('keeps the qualified box image out of any unrelated pack', () => {
    const box = {id:'box-miel',rewardType:'physical',rewardLabel:'Box miel Ilanga'}
    expect(knownRewardImage('miellerie-manakara-ilanga-nature',box)).toContain('collection-3-miels')
    expect(knownRewardImage('miellerie-manakara-ilanga-nature',{...box,id:'pack-producteur'})).toBeNull()
    expect(knownRewardImage('habeebee-belgique',box)).toBeNull()
  })
  it('keeps the unresolved 250 g examples indicative, not the exact 140 g', () => {
    expect(isIndicativeHoneyPackshot('/new-product-img-to-integrate/ilanga-miel-litchi.webp')).toBe(true)
    expect(isIndicativeHoneyPackshot('/images/lisiaro/media/produits-ilanga/litchi-140.webp')).toBe(false)
    expect(indicativeVisualLabel('en')).toBe('Illustrative image')
  })
})
