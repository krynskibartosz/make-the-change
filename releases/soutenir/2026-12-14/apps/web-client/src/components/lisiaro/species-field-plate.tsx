import { FieldPlate, type FieldArtwork } from './field-visual'
import styles from './field-visual.module.css'

// Exact scientific names: a localized label or a similar-sounding species is not a match.
const entries = {
  'apis mellifera unicolor': {
    asset: 'abeille-planche',
    fr: ['Le transport du pollen', 'Observe les pattes arrière : des pelotes de pollen peuvent y être transportées.'],
    en: ['Carrying pollen', 'Look at the hind legs: they can carry clumps of pollen.'],
    nl: ['Stuifmeel meenemen', 'Kijk naar de achterpoten: daar kunnen klompjes stuifmeel worden meegenomen.'],
  },
  'coccinella septempunctata': {
    asset: 'coccinelle-planche',
    fr: ['Sept points à repérer', 'Trois points sur chaque élytre et un point partagé près du haut du dos.'],
    en: ['Spot the seven markings', 'Three spots on each wing case and one shared spot at the top.'],
    nl: ['Zeven stippen herkennen', 'Drie stippen op elk dekschild en één gedeelde stip bovenaan.'],
  },
  'olea europaea': {
    asset: 'olivier-planche',
    fr: ['Feuilles et fruits', 'Observe la forme étroite des feuilles et la position des olives près des rameaux.'],
    en: ['Leaves and fruit', 'Look at the narrow leaves and where the olives grow near the twigs.'],
    nl: ['Bladeren en vruchten', 'Let op de smalle bladeren en de plek waar de olijven bij de twijgen groeien.'],
  },
} as const satisfies Record<string, { asset: FieldArtwork } & Record<'fr' | 'en' | 'nl', readonly [string, string]>>

export function SpeciesFieldPlate({ latin, locale }: { latin: string; locale: string }) {
  const key = latin.trim().toLowerCase()
  if (!Object.hasOwn(entries, key)) return null
  const entry = entries[key as keyof typeof entries]
  const lang = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const [title, caption] = entry[lang]
  const label = { fr: 'Planche naturaliste', en: 'Natural history plate', nl: 'Natuurillustratie' }[lang]
  return (
    <section className={styles.naturalist} data-lisiaro-species-plate aria-label={label}>
      <div><h2>{title}</h2><p>{caption}</p></div>
      <FieldPlate asset={entry.asset} alt="" caption={label} />
    </section>
  )
}
