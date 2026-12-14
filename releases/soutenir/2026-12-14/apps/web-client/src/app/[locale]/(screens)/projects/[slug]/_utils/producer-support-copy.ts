import type { SupportRewardTier } from '@/types/project'

const wording: Record<string, {fr: [string, string?]; en: [string, string?]; nl: [string, string?]}> = {
  'support-libre': {fr:['Coup de pouce'],en:['A helping hand'],nl:['Een steuntje in de rug']},
  'box-miel': {fr:['Box miel','Box miel Ilanga'],en:['Honey box','Ilanga honey box'],nl:['Honingbox','Ilanga-honingbox']},
  'pack-producteur': {fr:['Pack producteur','Pack producteur Ilanga'],en:['Producer pack','Ilanga producer pack'],nl:['Producentenpakket','Ilanga-producentenpakket']},
  'soutien-pollinisateurs': {fr:['Coup de pouce pollinisateurs'],en:['Support pollinators'],nl:['Steun voor bestuivers']},
  'box-habeebee': {fr:['Box Habeebee','Box Habeebee'],en:['Habeebee box','Habeebee box'],nl:['Habeebee-box','Habeebee-box']},
  'atelier-digital': {fr:['Atelier pollinisateurs','Atelier numérique sur les pollinisateurs'],en:['Pollinator workshop','Online pollinator workshop'],nl:['Workshop over bestuivers','Online workshop over bestuivers']},
  'soutien-oliveraie': {fr:['Soutien à l’oliveraie'],en:['Support the olive grove'],nl:['Steun voor de olijfgaard']},
  'huile-olive': {fr:['Bouteille d’huile','Bouteille d’huile d’olive'],en:['Bottle of olive oil','Bottle of olive oil'],nl:['Fles olijfolie','Fles olijfolie']},
  'pack-oliveraie': {fr:['Pack oliveraie','Pack oliveraie'],en:['Olive grove pack','Olive grove pack'],nl:['Olijfgaardpakket','Olijfgaardpakket']},
}

/** Known mock offers only: keep partner-entered content intact for other offers. */
export function producerSupportTierCopy(tier: SupportRewardTier, locale: string) {
  const lang = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const translated = wording[tier.id]?.[lang]
  return { title: translated?.[0] ?? tier.title, rewardLabel: translated?.[1] ?? tier.rewardLabel }
}
