import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { getBiodexPortrait } from '@/lib/images/biodex-portrait'
import type { ProjectSpecies } from '@/app/[locale]/(screens)/projects/_types/project'
import styles from './project-biodex-bridge.module.css'

// An editorial link to the BioDex, not confirmation of a taxon at either site.
const madagascarBeekeepingContext = {
  id: 'species-abeille-noire',
  heading: { fr: 'Un repère dans le BioDex', en: 'A reference in the BioDex', nl: 'Een oriëntatiepunt in de BioDex' },
  name: { fr: 'Abeille mellifère malgache', en: 'Malagasy honey bee', nl: 'Malagassische honingbij' },
  label: { fr: 'Repère sur l’apiculture malgache', en: 'Context on Malagasy beekeeping', nl: 'Context bij de bijenteelt in Madagaskar' },
  detail: {
    fr: 'Cette fiche aide à comprendre l’apiculture malgache. Elle ne confirme pas que cette sous-espèce a été identifiée dans le cadre du projet.',
    en: 'This entry explains Malagasy beekeeping. It does not confirm that this subspecies has been identified as part of the project.',
    nl: 'Deze fiche geeft context bij de bijenteelt in Madagaskar. Ze bevestigt niet dat deze ondersoort bij het project werd vastgesteld.',
  },
} as const

const curatedEntries = {
  'miellerie-manakara-ilanga-nature': madagascarBeekeepingContext,
  'ruchers-apiculteurs-independants-antsirabe': madagascarBeekeepingContext,
  'recifs-coraux-karimunjawa': {
    id: 'species-acropora-corail-cerf',
    name: { fr: 'Acropora corne de cerf', en: 'Staghorn coral', nl: 'Hertshoornkoraal' },
    label: { fr: 'Exemple dans le carnet', en: 'Example in the field notebook', nl: 'Voorbeeld in het veldboek' },
    detail: {
      fr: 'Un exemple de corail pour comprendre le suivi des fragments. Cette fiche ne confirme pas qu’il a été observé sur le site.',
      en: 'An example coral to explain how fragments are monitored. This entry does not confirm a sighting at the site.',
      nl: 'Een voorbeeld van koraal om te begrijpen hoe fragmenten worden gevolgd. Deze fiche bevestigt geen waarneming op de locatie.',
    },
  },
  'oliviers-sardaigne': {
    id: 'species-olivier',
    name: { fr: 'Olivier', en: 'Olive tree', nl: 'Olijfboom' },
    label: { fr: 'Arbre cultivé dans le verger', en: 'Tree cultivated in the grove', nl: 'Boom die in de olijfgaard wordt geteeld' },
    detail: {
      fr: 'L’olivier est au cœur du travail dans le verger : les arbres sont entretenus pour la récolte de leurs olives.',
      en: 'The olive tree is central to the work in the grove: the trees are tended to harvest their olives.',
      nl: 'De olijfboom staat centraal in het werk in de olijfgaard: de bomen worden verzorgd voor de olijvenoogst.',
    },
  },
} as const

const copy = {
  fr: { heading: 'Le vivant lié au projet', link: 'Voir la fiche BioDex', visual: 'Visuel BioDex, pas une photo du site.' },
  en: { heading: 'Life linked to this project', link: 'View the BioDex entry', visual: 'BioDex image, not a photo from the site.' },
  nl: { heading: 'Het leven dat bij dit project hoort', link: 'Bekijk de BioDex-fiche', visual: 'BioDex-beeld, geen foto van de locatie.' },
}

export function selectProjectBiodexBridge(slug: string, species: ProjectSpecies[] | null, locale: string) {
  if (!Object.hasOwn(curatedEntries, slug)) return null
  const record = curatedEntries[slug as keyof typeof curatedEntries]
  const taxon = species?.find(item => item.id === record.id)
  if (!taxon) return null

  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  return {
    id: taxon.id,
    scientificName: taxon.scientificName,
    portrait: getBiodexPortrait(taxon.id, taxon.scientificName ?? undefined)?.thumbnail,
    name: record.name[language],
    relationship: record.label[language],
    detail: record.detail[language],
    copy: { ...copy[language], heading: 'heading' in record ? record.heading[language] : copy[language].heading },
  }
}

export function ProjectBiodexBridge({ entry }: { entry: NonNullable<ReturnType<typeof selectProjectBiodexBridge>> }) {
  return (
    <section aria-label={entry.copy.heading} data-project-biodex-bridge className={styles.section}>
      <h3 className={styles.heading}>{entry.copy.heading}</h3>
      <Link data-lz-pending-link="" href={`/profile/biodex/${entry.id}`} prefetch={false} className={styles.card} aria-label={`${entry.copy.link} : ${entry.name}`}>
        {entry.portrait && <img className={styles.portrait} src={entry.portrait} alt="" width={72} height={72} loading="lazy" decoding="async" />}
        <span className={styles.body}>
          <span className={styles.relation}>{entry.relationship}</span>
          <strong className={styles.name}>{entry.name}</strong>
          {entry.scientificName && <em className={styles.scientific}>{entry.scientificName}</em>}
          <span className={styles.detail}>{entry.detail}</span>
          <span data-lz-fiche-action className={styles.action}>{entry.copy.link}<ArrowRight size={16} aria-hidden="true" /></span>
        </span>
      <NavigationPending /></Link>
      {entry.portrait && <p className={styles.visual}>{entry.copy.visual}</p>}
    </section>
  )
}
