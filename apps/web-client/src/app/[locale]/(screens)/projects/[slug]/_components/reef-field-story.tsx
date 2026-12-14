import { Suspense } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { hostedLisiaroEnabled } from '@/lib/lisiaro/lisiaro-data'
import { MOCK_PROJECT_CORAL_SLUG, MOCK_SPECIES_ACROPORA_ID } from '@/lib/mock/mock-ids'
import type { PublicProject } from '../project-detail-data'
import { ReefStudioNote } from './reef-studio-note'

export function hasReefFieldStory(project: Pick<PublicProject, 'slug' | 'is_mock'>) {
  return process.env.MTC_LISIARO_PREVIEW === '1' && project.is_mock === true && project.slug === MOCK_PROJECT_CORAL_SLUG
}

const copy = {
  fr: {
    journal: 'Carnet de terrain', supportTab: 'Soutien',
    desktopIntro: 'À Karimunjawa, le projet prévoit d’installer des fragments de corail sur des supports et de revenir sur les mêmes sites pour suivre leur évolution.',
    intro: 'Préparer des supports sous l’eau, y fixer des fragments de corail, puis revenir observer leur évolution. Découvrez le travail que ce soutien pourrait financer à Karimunjawa.',
    use: 'Matériel de restauration, plongées et suivi de l’évolution des fragments.',
    imageCaption: 'Visuel d’illustration, pas un relevé de terrain.',
    context: 'Trilogy Ocean Restoration travaille à la restauration des récifs de Karimunjawa. La fiche distingue ce qui pourrait être financé des nouvelles effectivement publiées.',
    phases: [['Préparer les supports', 'Le matériel sert à installer les structures destinées aux fragments.'], ['Installer les fragments', 'Une équipe de plongée pourrait fixer les fragments sur ces supports.'], ['Observer leur évolution', 'Une visite suivante permettrait de comparer les mêmes repères.']],
    example: 'Exemple de suivi · non observé sur place', noteTitle: 'Revenir sur le même site.',
    noteText: 'Une première visite servirait de point de départ. Lors de la suivante, l’équipe photographierait les mêmes repères et noterait quels fragments sont encore en place.',
    evidence: 'Ce qu’une vraie mise à jour devrait montrer', evidenceFields: 'Une date, un lieu, le nom de la personne qui a observé le site et des photos comparables.',
    species: 'Voir l’acropore dans le BioDex',
    impactLabel: 'Ce qui pourrait être mesuré', impact: 'Le suivi pourrait comparer la présence et l’évolution des fragments à partir de photos prises aux mêmes endroits. Ce sont des objectifs de suivi, pas des résultats mesurés.',
    supportLabel: 'Essayer un soutien', supportDetail: 'Explorez les montants sans paiement. Aucune contrepartie produit, observation ni protection de corail n’est promise.',
    noReward: 'Il n’y a ni colis ni récompense. Ce parcours n’entraîne aucun prélèvement.',
  },
  en: {
    journal: 'Field notebook', supportTab: 'Support',
    desktopIntro: 'In Karimunjawa, the project plans to attach coral fragments to supports and return to the same sites to see how they change.',
    intro: 'Prepare the underwater supports, attach coral fragments, then return to see how they fare. Explore the work this support could fund in Karimunjawa.',
    use: 'Restoration equipment, dives and monitoring the coral fragments.',
    imageCaption: 'Illustrative image, not a field survey.',
    context: 'Trilogy Ocean Restoration works on reef restoration in Karimunjawa. The project separates what could be funded from updates that have actually been published.',
    phases: [['Prepare the reef supports', 'Equipment is needed to install structures for the fragments.'], ['Attach the fragments', 'A dive team could attach the fragments to the supports.'], ['Observe their progress', 'A follow-up visit could compare the same reference points.']],
    example: 'Example update · not an observation', noteTitle: 'Back to the same site.',
    noteText: 'The first visit would set a baseline. On the next, the dive team would photograph the same markers and record which fragments are still in place.',
    evidence: 'What a real update should show', evidenceFields: 'A date, a location, the observer’s name, and photos that can be compared over time.',
    species: 'See staghorn coral in the BioDex',
    impactLabel: 'What could be measured', impact: 'Monitoring could compare the presence and development of fragments in photographs taken at the same locations. These are monitoring goals, not measured results.',
    supportLabel: 'Try a contribution', supportDetail: 'Explore the amounts without paying. No product, field observation or coral protection is promised.',
    noReward: 'There is no product or reward. No payment is taken.',
  },
  nl: {
    journal: 'Veldnotities', supportTab: 'Steun',
    desktopIntro: 'In Karimunjawa wil het project koraalfragmenten op dragers bevestigen en naar dezelfde plekken terugkeren om hun ontwikkeling te volgen.',
    intro: 'Onder water dragers voorbereiden, koraalfragmenten vastmaken en terugkomen om hun ontwikkeling te volgen. Ontdek welk werk deze steun in Karimunjawa zou kunnen financieren.',
    use: 'Herstelmateriaal, duiken en opvolging van de koraalfragmenten.',
    imageCaption: 'Illustratief beeld, geen veldmeting.',
    context: 'Trilogy Ocean Restoration werkt aan rifherstel in Karimunjawa. Het project maakt onderscheid tussen wat gefinancierd zou kunnen worden en wat echt gepubliceerd is.',
    phases: [['Dragers voorbereiden', 'Materiaal dient om structuren voor de fragmenten te plaatsen.'], ['Fragmenten vastmaken', 'Een duikteam zou de fragmenten aan de dragers kunnen bevestigen.'], ['Ontwikkeling volgen', 'Bij een volgend bezoek kunnen dezelfde herkenningspunten worden vergeleken.']],
    example: 'Voorbeeld van opvolging · geen waarneming', noteTitle: 'Terug naar dezelfde plek.',
    noteText: 'Het eerste bezoek zou een referentie bieden. Bij het volgende bezoek zou het team dezelfde punten fotograferen en noteren welke fragmenten nog op hun plek zijn.',
    evidence: 'Wat hoort in een echte update', evidenceFields: 'Een datum, locatie, de naam van de waarnemer en vergelijkbare foto’s.',
    species: 'Bekijk het hertshoornkoraal in de BioDex',
    impactLabel: 'Wat gemeten zou kunnen worden', impact: 'De opvolging kan de aanwezigheid en groei van fragmenten vergelijken op foto’s van dezelfde plaatsen. Dit zijn doelen, geen gemeten resultaten.',
    supportLabel: 'Probeer een bijdrage', supportDetail: 'Bekijk de bedragen zonder betaling. Er wordt geen product, veldwaarneming of bescherming van koralen beloofd.',
    noReward: 'Er is geen product of tegenprestatie. Er wordt niets afgeschreven.',
  },
} as const

export function reefFieldCopy(locale: string) {
  return copy[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

export function ReefFieldNotebook({ locale }: { locale: string }) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = reefFieldCopy(language)
  return (
    <div data-reef-notebook className="space-y-6">
      <section id="reef-field-note" aria-labelledby="reef-field-note-heading" tabIndex={-1}
        className="scroll-mt-24 space-y-4 rounded-lg border border-border bg-background/45 p-5 sm:p-6">
        <p data-reef-example className="text-sm font-semibold text-muted-foreground">{t.example}</p>
        <h3 id="reef-field-note-heading" className="text-2xl font-semibold text-foreground">{t.noteTitle}</h3>
        <p className="text-sm leading-relaxed text-foreground">{t.noteText}</p>
        <div className="space-y-2 border-t border-border pt-4">
          <h4 className="font-semibold text-foreground">{t.evidence}</h4>
          <p className="text-sm leading-relaxed text-muted-foreground">{t.evidenceFields}</p>
          <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4" href={`/profile/biodex/${MOCK_SPECIES_ACROPORA_ID}`}>{t.species}<ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
      {!hostedLisiaroEnabled() && <Suspense fallback={null}><ReefStudioNote language={language} /></Suspense>}
    </div>
  )
}
