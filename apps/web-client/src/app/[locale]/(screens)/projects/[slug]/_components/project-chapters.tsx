import { ArrowDownRight, ArrowUpRight, ChevronDown, ClipboardList } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { DocumentNavigationLink } from '@/components/lisiaro/navigation-pending'
import type { ProjectDetailTabId } from './project-detail-tabs'
import type { ProjectImpactItem } from '../_utils/build-project-impact-items'

const chapterCopy = {
  fr: {
    overview: ['Le contexte', 'Une action, un lieu.', 'Le projet en clair : ce que le soutien financerait et qui agit sur place.'],
    impact: ['Les repères', 'Lire les estimations.', 'Des ordres de grandeur pour comprendre l’action, pas des résultats constatés sur le terrain.'],
    producer: ['Le porteur', 'Les personnes derrière le projet.', 'Identité et rôle du partenaire présenté sur la fiche.'],
    rewards: ['Les options', 'Choisir la forme du soutien.', 'Comparez les options, ce qu’elles comprennent et les conditions associées.'],
    updates: ['Le carnet de terrain', 'Ce qui évolue, dans le temps.', 'La date de publication, la date d’observation et le prochain suivi sont des informations distinctes.'],
    faq: ['Les questions fréquentes', 'Avant de se décider.', 'Les réponses utiles pour comprendre cette fiche et la suite du parcours.'],
    method: 'Méthode et limites', source: 'Méthode', limits: 'Limite de lecture',
    simulated: 'Estimations du scénario de soutien',
    noEstimates: 'Aucun indicateur estimé n’est disponible pour ce projet.',
    profile: 'Voir la fiche du partenaire',
    help: 'Consulter l’aide Lisiaro',
  },
  en: {
    overview: ['Context', 'An action, a place.', 'The project at a glance: what support could fund and who does the work.'],
    impact: ['The figures', 'Reading the estimates.', 'Indicative figures to understand the work, not observed field results.'],
    producer: ['Project lead', 'The people behind the project.', 'The identity and role of the partner listed on this project.'],
    rewards: ['The options', 'Choose how to support.', 'Compare options, what each includes and any conditions.'],
    updates: ['Field journal', 'What changes over time.', 'When an update was published, when it was observed and what happens next are distinct.'],
    faq: ['Common questions', 'Before you decide.', 'Useful answers about this project and what happens next.'],
    method: 'Method and limits', source: 'Method', limits: 'How to interpret',
    simulated: 'Estimates for the simulated support scenario',
    noEstimates: 'No estimate is available for this project.',
    profile: 'View the partner profile',
    help: 'Read Lisiaro’s help',
  },
  nl: {
    overview: ['De context', 'Een actie, een plek.', 'Het project in één oogopslag: wat steun kan financieren en wie het werk doet.'],
    impact: ['De cijfers', 'De schattingen lezen.', 'Grootteordes om het werk te begrijpen, geen gemeten resultaten uit het veld.'],
    producer: ['De projectleider', 'De mensen achter het project.', 'De identiteit en rol van de partner die op deze fiche staat.'],
    rewards: ['De opties', 'Kies hoe je steunt.', 'Vergelijk de opties, wat ze omvatten en de bijbehorende voorwaarden.'],
    updates: ['Veldnotities', 'Wat in de tijd verandert.', 'Publicatiedatum, waarnemingsdatum en volgende opvolging zijn verschillende gegevens.'],
    faq: ['Veelgestelde vragen', 'Voor je beslist.', 'Nuttige antwoorden over dit project en de volgende stappen.'],
    method: 'Methode en grenzen', source: 'Methode', limits: 'Hoe te lezen',
    simulated: 'Schattingen voor het gesimuleerde steuntraject',
    noEstimates: 'Er zijn geen schattingen beschikbaar voor dit project.',
    profile: 'Bekijk het partnerprofiel',
    help: 'Bekijk de hulp van Lisiaro',
  },
} as const

function copy(locale: string) {
  return chapterCopy[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

const reefHeadings = {
  fr: { impact: ['Le suivi', 'Observer, puis comparer.', 'Ce chapitre décrit une méthode possible, sans annoncer de résultats.'], rewards: ['Les options', 'Essayer un soutien.', 'Explorez le parcours, sans paiement ni contrepartie.'] },
  en: { impact: ['Monitoring', 'Observe, then compare.', 'This chapter describes a possible method rather than claiming results.'], rewards: ['The options', 'Try a contribution.', 'Explore the journey without paying or claiming a reward.'] },
  nl: { impact: ['Opvolging', 'Waarnemen en vergelijken.', 'Dit hoofdstuk beschrijft een mogelijke methode, geen resultaten.'], rewards: ['De opties', 'Probeer steun.', 'Verken het traject zonder betaling of beloning.'] },
} as const

export function ProjectChapterHeading({ id, index, locale, fieldNotebook = false }: { id: ProjectDetailTabId; index: number; locale: string; fieldNotebook?: boolean }) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const replacement = fieldNotebook && (id === 'impact' || id === 'rewards') ? reefHeadings[language][id] : null
  const [kicker, title, lead] = replacement ?? copy(locale)[id]
  return (
    <header data-project-chapter-wide data-project-chapter-heading>
      <p><span aria-hidden="true">{String(index + 1).padStart(2, '0')} / </span>{kicker}</p>
      <h2>{title}</h2>
      <p>{lead}</p>
    </header>
  )
}

export function DesktopImpactChapter({ items, locale, isMock }: { items: ProjectImpactItem[]; locale: string; isMock: boolean }) {
  const t = copy(locale)
  return items.length > 0 ? (
    <>
    {isMock ? <p data-project-chapter-wide data-project-simulated-estimate>{t.simulated}</p> : null}
    <dl data-project-chapter-wide data-project-metric-ledger data-mtc-impact-provenance="estimate">
      {items.map(item => (
        <div key={item.id} data-project-metric={item.main ? 'primary' : 'secondary'}>
          <dt><span>{item.group}</span>{item.label}</dt>
          <dd><span>{item.prefix ? <small>{item.prefix}</small> : null}<strong>{item.value}</strong>{item.unit ? <small> {item.unit}</small> : null}</span>
            <p>{item.meaning}</p>
            <details><summary>{t.method}<ChevronDown size={16} aria-hidden="true" /></summary>
              <dl><div><dt>{t.source}</dt><dd>{item.estimate}</dd></div><div><dt>{t.limits}</dt><dd>{item.caution}</dd></div></dl>
            </details>
          </dd>
        </div>
      ))}
    </dl>
    </>
  ) : (
    <p data-project-chapter-wide data-project-editorial-empty><ClipboardList size={22} aria-hidden="true" />{t.noEstimates}</p>
  )
}

const faqCopy = {
  fr: {
    funding: 'Que financerait le soutien ?', fundingFallback: 'La fiche décrit l’usage prévu du soutien, avant de choisir un montant.',
    project: 'Voir le projet', follow: 'Où voir l’avancement ?', followAction: 'Voir le suivi et les nouvelles',
    followAnswer: 'Les nouvelles du partenaire paraissent ici lorsqu’elles sont publiées.', reefFollow: 'Le carnet sépare les nouvelles publiées de l’exemple pédagogique.',
    rewards: 'Puis-je soutenir sans contrepartie ?', options: 'Voir les options de soutien',
    rewardAnswer: 'Oui. Choisissez un soutien libre ou décochez « Recevoir la contrepartie » sur une option qui en propose une.',
    noReward: 'Les montants proposés soutiennent le projet sans produit ni réservation.',
    evidence: 'Les estimations sont-elles des résultats ?', evidenceAnswer: 'Non. Les estimations donnent un ordre de grandeur. Les observations et nouvelles de terrain sont présentées séparément.',
    reefEvidence: 'Que pourrait-on observer sur le récif ?', reefEvidenceAnswer: 'Des photos reprises aux mêmes endroits pourraient permettre de comparer l’évolution des fragments. Ce n’est pas un résultat déjà mesuré.',
    reefFunding: 'Le scénario prévoit la préparation des supports sous l’eau, la fixation de fragments et des visites de suivi aux mêmes endroits.',
    hivesFunding: 'Le scénario prévoit du matériel apicole et le suivi des colonies du partenaire à Bruxelles.',
    demo: 'C’est un essai : aucun prélèvement, envoi ni réservation.',
    rewardNone: 'Sans contrepartie', rewardPhysical: 'Produit à livrer', rewardExperience: 'Expérience · sans livraison',
    rewardIntroDemo: 'Essayez un soutien libre ou une option avec contrepartie. Vous pouvez la désélectionner pendant l’essai. Aucun prélèvement, envoi ni réservation.',
    rewardIntro: 'Choisissez un soutien libre ou une option avec contrepartie. Vous pouvez la désélectionner avant de confirmer.',
    rewardShippingDemo: 'Aucune adresse demandée pendant l’essai', rewardShipping: 'Adresse de livraison requise',
    rewardWaiverDemo: 'Contrepartie désactivable dans l’essai', rewardWaiver: 'Contrepartie facultative',
  },
  en: {
    funding: 'What would support fund?', fundingFallback: 'The project page explains the planned use of support before you choose an amount.',
    project: 'Explore the project', follow: 'Where can I see progress?', followAction: 'See monitoring and updates',
    followAnswer: 'The partner’s updates appear here when published.', reefFollow: 'The field notebook keeps published updates separate from the illustrated example.',
    rewards: 'Can I support without a reward?', options: 'See support options',
    rewardAnswer: 'Yes. Choose an open contribution or untick “Receive the reward” on an option that includes one.',
    noReward: 'The amounts shown support the project without a product or reservation.',
    evidence: 'Are the estimates field results?', evidenceAnswer: 'No. The estimates are indicative. Field observations and updates are presented separately.',
    reefEvidence: 'What could be observed on the reef?', reefEvidenceAnswer: 'Taking photos again at the same locations could help compare how fragments develop. That is not a measured result.',
    reefFunding: 'The scenario illustrates preparing underwater supports, attaching fragments and returning to monitor the same locations.',
    hivesFunding: 'The scenario illustrates beekeeping equipment and monitoring the partner’s colonies in Brussels.',
    demo: 'This is a trial. Nothing is charged, shipped or booked.',
    rewardNone: 'No reward', rewardPhysical: 'Product for delivery', rewardExperience: 'Experience · no delivery',
    rewardIntroDemo: 'Try an open contribution or an option with a reward. You can opt out of the reward during the trial. Nothing is charged, shipped or booked.',
    rewardIntro: 'Choose an open contribution or an option with a reward. You can opt out before confirming.',
    rewardShippingDemo: 'No address needed during the trial', rewardShipping: 'Delivery address required',
    rewardWaiverDemo: 'Reward can be declined in the trial', rewardWaiver: 'Optional reward',
  },
  nl: {
    funding: 'Wat zou de steun financieren?', fundingFallback: 'Op de projectfiche staat waarvoor de steun bedoeld is, voordat je een bedrag kiest.',
    project: 'Bekijk het project', follow: 'Waar kan ik de voortgang volgen?', followAction: 'Bekijk de opvolging en het nieuws',
    followAnswer: 'Hier verschijnen de berichten van de partner zodra ze zijn gepubliceerd.', reefFollow: 'De veldnotities houden gepubliceerd nieuws en het educatieve voorbeeld apart.',
    rewards: 'Kan ik steunen zonder tegenprestatie?', options: 'Bekijk de steunopties',
    rewardAnswer: 'Ja. Kies vrije steun of vink ‘Tegenprestatie ontvangen’ uit bij een optie die er een aanbiedt.',
    noReward: 'Met de voorgestelde bedragen steun je het project zonder product of reservering.',
    evidence: 'Zijn de schattingen resultaten uit het veld?', evidenceAnswer: 'Nee. De schattingen geven een grootteorde aan. Waarnemingen en nieuws uit het veld staan apart.',
    reefEvidence: 'Wat zou je op het rif kunnen waarnemen?', reefEvidenceAnswer: 'Door opnieuw op dezelfde plekken te fotograferen, zou je de ontwikkeling van de fragmenten kunnen vergelijken. Dat is geen gemeten resultaat.',
    reefFunding: 'Het scenario toont hoe dragers onder water worden voorbereid, fragmenten worden bevestigd en dezelfde plekken later worden opgevolgd.',
    hivesFunding: 'Het scenario toont hoe materiaal voor bijenteelt en de opvolging van kolonies van de partner in Brussel steun zouden kunnen krijgen.',
    demo: 'Dit is een proef. Er wordt niets afgeschreven, verzonden of gereserveerd.',
    rewardNone: 'Zonder tegenprestatie', rewardPhysical: 'Product voor levering', rewardExperience: 'Ervaring · geen levering',
    rewardIntroDemo: 'Probeer vrije steun of een optie met een tegenprestatie. Je kunt de tegenprestatie tijdens de proef uitvinken. Er wordt niets afgeschreven, verzonden of gereserveerd.',
    rewardIntro: 'Kies vrije steun of een optie met een tegenprestatie. Je kunt de tegenprestatie uitvinken voordat je bevestigt.',
    rewardShippingDemo: 'Geen adres nodig tijdens de proef', rewardShipping: 'Leveringsadres vereist',
    rewardWaiverDemo: 'Tegenprestatie uit te vinken in de proef', rewardWaiver: 'Optionele tegenprestatie',
  },
} as const

export function projectFaqCopy(locale: string) {
  return faqCopy[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

export function DesktopProjectFaq({
  fieldNotebook, fundingPurpose, hasRewardOptions, isMock, locale, projectSlug, supportOpen,
}: {
  fieldNotebook: boolean
  fundingPurpose?: string
  hasRewardOptions: boolean
  isMock: boolean
  locale: string
  projectSlug: string
  supportOpen: boolean
}) {
  const t = projectFaqCopy(locale)
  const fundingAnswer = fieldNotebook ? t.reefFunding
    : projectSlug === 'habeebee-belgique' && isMock ? t.hivesFunding
      : fundingPurpose?.trim() || t.fundingFallback
  const questions = [
    { id: 'funding', q: t.funding, answer: fundingAnswer, action: { href: '#projet', label: t.project } },
    ...(supportOpen && !fieldNotebook ? [{
      id: 'rewards', q: t.rewards, answer: hasRewardOptions ? t.rewardAnswer : t.noReward,
      action: { href: '#contreparties', label: t.options },
    }] : []),
    { id: 'follow', q: t.follow, answer: fieldNotebook ? t.reefFollow : t.followAnswer,
      action: { href: '#suivi', label: t.followAction } },
    ...(fieldNotebook ? [{ id: 'evidence', q: t.reefEvidence, answer: t.reefEvidenceAnswer }]
      : []),
  ]
  return (
    <div data-project-chapter-wide>
      {isMock ? <p data-project-faq-demo>{t.demo}</p> : null}
      <div data-project-faq-list>
        {questions.map(({ id, q, answer, ...question }) => (
          <details key={id}>
            <summary><span>{q}</span><ChevronDown size={17} aria-hidden="true" /></summary>
            <p>{answer}</p>
            {'action' in question && question.action ? (
              <a data-project-faq-jump href={question.action.href}>{question.action.label} <ArrowDownRight size={14} aria-hidden="true" /></a>
            ) : null}
          </details>
        ))}
        <Link href="/faq">{copy(locale).help}<ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </div>
  )
}

export function ProducerProfileLink({ href, locale }: { href: string; locale: string }) {
  return <DocumentNavigationLink href={href} data-project-partner-profile>{copy(locale).profile}<ArrowDownRight size={17} aria-hidden="true" /></DocumentNavigationLink>
}
