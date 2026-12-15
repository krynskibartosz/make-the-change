import { FieldTriptych } from '@/components/lisiaro/field-triptych'
import './producer-support-plan.css'

const plans = {
  'ruchers-apiculteurs-independants-antsirabe': {
    kind: 'hives',
    fr: {
      steps: [
        ['Équiper les apiculteurs', 'Fournir le matériel nécessaire au travail au rucher.'],
        ['Observer les colonies', 'Examiner les cadres et suivre l’état des colonies dans le temps.'],
        ['Valoriser le miel', 'Accompagner la collecte, la préparation et la vente du miel local.'],
      ],
      goal: 'Améliorer les conditions de travail et aider les apiculteurs à mieux valoriser leur miel.',
    },
    en: {
      steps: [
        ['Equip beekeepers', 'Provide equipment for working at the apiary.'],
        ['Observe colonies', 'Inspect the frames and monitor the condition of the colonies over time.'],
        ['Find outlets for honey', 'Support the collection, preparation and sale of local honey.'],
      ],
      goal: 'Improve working conditions and help beekeepers get more value from their honey.',
    },
    nl: {
      steps: [
        ['Imkers uitrusten', 'Materiaal voorzien voor het werk bij de bijenkasten.'],
        ['Volken observeren', 'De ramen bekijken en de toestand van de volken opvolgen.'],
        ['Honing valoriseren', 'De inzameling, verwerking en verkoop van lokale honing ondersteunen.'],
      ],
      goal: 'De werkomstandigheden verbeteren en imkers helpen meer waarde uit hun honing te halen.',
    },
  },
  'oliviers-sardaigne': {
    kind: 'orchard',
    fr: {
      steps: [
        ['Entretenir les oliviers', 'Financer les soins aux arbres et l’entretien des parcelles.'],
        ['Récolter et presser', 'Soutenir la récolte des olives et leur transformation sur place.'],
        ['Suivre le verger', 'Documenter les interventions et l’évolution des parcelles.'],
      ],
      goal: 'Préserver le verger et soutenir le travail des producteurs dans la durée.',
    },
    en: {
      steps: [
        ['Care for olive trees', 'Fund tree care and upkeep of the plots.'],
        ['Harvest and press', 'Support the olive harvest and on-site processing.'],
        ['Monitor the grove', 'Record the work carried out and how the plots change over time.'],
      ],
      goal: 'Preserve the grove and support producers’ work over the long term.',
    },
    nl: {
      steps: [
        ['Olijfbomen verzorgen', 'De verzorging van de bomen en het onderhoud van de percelen financieren.'],
        ['Oogsten en persen', 'De olijvenoogst en de verwerking ter plaatse ondersteunen.'],
        ['De boomgaard opvolgen', 'Het werk en de ontwikkeling van de percelen documenteren.'],
      ],
      goal: 'De boomgaard behouden en het werk van de producenten op lange termijn ondersteunen.',
    },
  },
  'miellerie-manakara-ilanga-nature': {
    kind: 'manakara',
    fr: {
      steps: [['Recevoir la récolte', 'La miellerie offre un point de collecte aux apiculteurs partenaires.'], ['Extraire le miel', 'Le miel est extrait puis contrôlé à la miellerie.'], ['Mettre en pot', 'Le conditionnement prépare le miel à la distribution.']],
      goal: 'Offrir un lieu de transformation aux apiculteurs de la région de Manakara.',
    },
    en: {
      steps: [['Receive the harvest', 'The honey house gives partner beekeepers a collection point.'], ['Extract the honey', 'Honey is extracted and checked at the honey house.'], ['Fill the jars', 'Bottling prepares the honey for distribution.']],
      goal: 'Give beekeepers in the Manakara area a place to process their honey.',
    },
    nl: {
      steps: [['De oogst ontvangen', 'De imkerij biedt aangesloten imkers een inzamelpunt.'], ['Honing winnen', 'In de imkerij wordt de honing gewonnen en gecontroleerd.'], ['Potten vullen', 'De honing wordt verpakt voor distributie.']],
      goal: 'Imkers uit de regio Manakara een plek bieden om hun honing te verwerken.',
    },
  },
  'mielleries-mobile-ilanga-nature': {
    kind: 'mobiles',
    fr: {
      steps: [['Rejoindre les ruchers', 'Un camion aménagé se rend auprès des apiculteurs dans les zones difficiles d’accès.'], ['Extraire sur place', 'Le matériel embarqué permet de récolter et de filtrer le miel auprès des ruchers.'], ['Préparer le transport', 'Le miel brut est stocké à bord jusqu’à la miellerie.']],
      goal: 'Rapprocher le matériel d’extraction des apiculteurs qui travaillent loin des ateliers.',
    },
    en: {
      steps: [['Reach the apiaries', 'An adapted truck reaches beekeepers in hard-to-access areas.'], ['Extract on site', 'Equipment on board allows honey to be collected and filtered close to the hives.'], ['Prepare for transport', 'Raw honey is stored on board until it reaches the honey house.']],
      goal: 'Bring extraction equipment closer to beekeepers who work far from processing facilities.',
    },
    nl: {
      steps: [['Naar de bijenstanden rijden', 'Een aangepaste vrachtwagen bereikt imkers in moeilijk toegankelijke gebieden.'], ['Ter plaatse honing winnen', 'Met het materiaal aan boord wordt de honing bij de bijenkasten gewonnen en gefilterd.'], ['Het vervoer voorbereiden', 'De ruwe honing blijft aan boord bewaard tot aan de imkerij.']],
      goal: 'Materiaal voor de honingwinning dichter brengen bij imkers die ver van verwerkingslocaties werken.',
    },
  },
  'habeebee-belgique': {
    kind: 'habeebee',
    fr: {
      steps: [['Accueillir les ruches', 'Le projet installe des ruches dans des zones urbaines et périurbaines.'], ['Travailler les matières de la ruche', 'L’atelier transforme des matières issues de la ruche.'], ['Fabriquer des soins', 'Le savoir-faire se prolonge dans des savons et des soins solides.']],
      goal: 'Faire découvrir l’apiculture urbaine et le savoir-faire de l’atelier.',
    },
    en: {
      steps: [['Host the hives', 'The project places hives in urban and suburban areas.'], ['Work with hive materials', 'The workshop processes materials from the hive.'], ['Make care products', 'The same craft continues in soaps and solid care products.']],
      goal: 'Introduce people to urban beekeeping and the workshop’s craft.',
    },
    nl: {
      steps: [['Bijenkasten plaatsen', 'Het project plaatst bijenkasten in stedelijke en randstedelijke gebieden.'], ['Materialen uit de kast verwerken', 'Het atelier verwerkt materialen uit de bijenkast.'], ['Verzorgingsproducten maken', 'Diezelfde vakkennis komt terug in zeep en vaste verzorgingsproducten.']],
      goal: 'Mensen laten kennismaken met stadsimkerij en het vakmanschap van het atelier.',
    },
  },
} as const

const labels = {
  fr: { caption: '3 usages possibles du soutien', desktopCaption: 'Schéma de principe · 3 usages possibles du soutien', kicker: 'Sur le terrain', title: 'Ce que votre soutien pourrait financer', intent: 'Objectif du projet', follow: 'Voir le suivi et les nouvelles' },
  en: { caption: '3 possible uses of your support', desktopCaption: 'Illustrative diagram · 3 possible uses of your support', kicker: 'In the field', title: 'What your support could fund', intent: 'Project goal', follow: 'See field updates' },
  nl: { caption: '3 mogelijke toepassingen van je steun', desktopCaption: 'Schematische weergave · 3 mogelijke toepassingen van je steun', kicker: 'Op het terrein', title: 'Wat je steun kan financieren', intent: 'Doel van het project', follow: 'Bekijk opvolging en nieuws' },
} as const

const art = {
  hives: {
    fr: 'Un voile et des gants de protection, un cadre de ruche observé, puis du miel filtré dans un bocal.',
    en: 'A veil and protective gloves, a hive frame being inspected, and honey being strained into a jar.',
    nl: 'Een sluier en beschermende handschoenen, een kastframe dat wordt geïnspecteerd en honing die in een pot wordt gezeefd.',
  },
  orchard: {
    fr: 'Une branche d’olivier taillée, des olives récoltées et transformées, puis des notes sur le verger.',
    en: 'An olive branch being pruned, olives harvested and processed, and notes on the grove.',
    nl: 'Een olijftak die wordt gesnoeid, geoogste en verwerkte olijven, en notities over de boomgaard.',
  },
  manakara: {
    fr: 'Arrivée des rayons, extraction du miel, puis mise en pot à la miellerie.',
    en: 'Honeycomb arriving, honey extraction, and jars being filled at the honey house.',
    nl: 'Aankomst van de raten, honingwinning en het vullen van potten in de imkerij.',
  },
  mobiles: {
    fr: 'Camion sur une piste, cadres à l’entrée de l’atelier mobile, et récipients préparés pour le trajet.',
    en: 'A truck on a track, frames at the mobile workshop entrance, and containers ready for the trip.',
    nl: 'Een vrachtwagen op een landweg, ramen bij het mobiele atelier en vaten klaar voor het vervoer.',
  },
  habeebee: {
    fr: 'Ruche dans un jardin, travail de matières de la ruche à l’atelier, et soins solides.',
    en: 'A garden hive, hive materials being worked in a studio, and solid care products.',
    nl: 'Een bijenkast in een tuin, verwerking van materialen in een atelier en vaste verzorgingsproducten.',
  },
} as const

export function producerSupportPlan(slug: string, locale: string) {
  const plan = plans[slug as keyof typeof plans]
  if (!Object.hasOwn(plans, slug) || !plan) return undefined
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  return {
    kind: plan.kind, ...plan[language], ...labels[language],
    ...(plan.kind === 'hives' || plan.kind === 'orchard' ? {} : { caption: labels[language].desktopCaption }),
    art: art[plan.kind][language],
  }
}

type SupportPlan = Omit<NonNullable<ReturnType<typeof producerSupportPlan>>,'title'|'goal'|'steps'> & { title:string; goal:string; steps:readonly (readonly [string,string])[];customDiagram?:string;customDiagramCredit?:string }

export function ProjectProducerSupportPlan({ plan }: { plan: SupportPlan }) {
  return (
    <section className="pc-support-plan" data-producer-support-plan={plan.kind} aria-label={plan.title}>
      <p className="pc-kicker">{plan.kicker}</p>
      <h3>{plan.title}</h3>
      {plan.customDiagram ? <>
        <figure className="my-4 space-y-2"><img className="w-full max-h-[34rem] rounded-md object-contain" src={plan.customDiagram} alt={plan.customDiagramCredit||'Schéma illustratif du projet'} />
          {plan.customDiagramCredit&&<figcaption className="text-sm">{plan.customDiagramCredit}</figcaption>}</figure>
        <ol data-field-plate-steps className="grid gap-3 md:grid-cols-3">{plan.steps.map(([title,description],i)=><li className="border-t border-border pt-3" key={i}><strong>{title}</strong><p>{description}</p></li>)}</ol>
      </> : <FieldTriptych kind={plan.kind === 'hives' ? 'ruchers' : plan.kind === 'orchard' ? 'oliveraie' : plan.kind}
        caption={plan.caption} desktopCaption={plan.desktopCaption} alt={plan.art} steps={plan.steps} />}
      <div className="pc-plan-outcome">
        <p><strong>{plan.intent}</strong>{plan.goal}</p>
      </div>
    </section>
  )
}
