import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { SupportRewardVisual } from './support-reward-visual'

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

const olive = { id: 'huile-olive', rewardType: 'physical', rewardLabel: 'Bouteille d’huile d’olive' }
const pack = { id: 'pack-oliveraie', rewardType: 'physical', rewardLabel: 'Pack oliveraie' }
const honey = { id: 'box-miel', rewardType: 'physical', rewardLabel: 'Box miel Ilanga' }

describe('Visuels des contreparties Soutien', () => {
  it('ne réserve aucun emplacement pour un soutien libre, un palier sans contrepartie ou un retrait', () => {
    expect(renderToStaticMarkup(<SupportRewardVisual slug="oliviers-sardaigne" locale="fr" />)).toBe('')
    expect(renderToStaticMarkup(<SupportRewardVisual slug="oliviers-sardaigne" locale="fr" reward={{id:'soutien-oliveraie',rewardType:'none'}} />)).toBe('')
    expect(renderToStaticMarkup(<SupportRewardVisual slug="oliviers-sardaigne" locale="fr" reward={olive} included={false} />)).toBe('')
  })

  it('distingue bouteille et pack dans la fiche et le choix sans inventer de photo', () => {
    for (const locale of ['fr','en','nl']) {
      const bottle = renderToStaticMarkup(<SupportRewardVisual slug="oliviers-sardaigne" locale={locale} reward={olive} variant="catalogue" />)
      const box = renderToStaticMarkup(<SupportRewardVisual slug="oliviers-sardaigne" locale={locale} reward={pack} />)
      expect(bottle).toContain('data-support-reward-visual="bottle"')
      expect(bottle).toContain(locale === 'nl' ? 'Illustratie' : 'Illustration')
      expect(box).toContain('data-support-reward-visual="pack"')
      expect(bottle).not.toContain('<img')
      expect(box).not.toContain('<img')
    }
  })

  it('affiche la vraie photo connue du coffret Ilanga uniquement sur les trois projets identifiés', () => {
    for (const slug of ['ruchers-apiculteurs-independants-antsirabe','miellerie-manakara-ilanga-nature','mielleries-mobile-ilanga-nature']) {
      expect(renderToStaticMarkup(<SupportRewardVisual slug={slug} locale="fr" reward={honey} />))
        .toContain('/new-product-img-to-integrate/ilanga-collection-3-miels.webp')
    }
    expect(renderToStaticMarkup(<SupportRewardVisual slug="ruchers-apiculteurs-independants-antsirabe" locale="fr" reward={{...honey,rewardLabel:'Autre coffret'}} />))
      .not.toContain('<img')
    expect(renderToStaticMarkup(<SupportRewardVisual slug="oliviers-sardaigne" locale="fr" reward={honey} />))
      .not.toContain('<img')
  })

  it('distingue aussi les expériences et les contreparties numériques sans visuel produit fictif', () => {
    for (const kind of ['digital','experience']) {
      const html = renderToStaticMarkup(<SupportRewardVisual slug="projet-exemple" locale="en" reward={{id:kind,rewardType:kind,rewardLabel:kind}} />)
      expect(html).toContain('data-support-reward-visual="'+kind+'"')
      expect(html).not.toContain('<img')
    }
  })
})
