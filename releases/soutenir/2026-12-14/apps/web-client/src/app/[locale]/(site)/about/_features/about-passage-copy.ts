const copy = {
  fr: {
    page: 'À propos', back: 'Retour à l’accueil', story: 'Notre histoire',
    kicker: 'Le collectif', title: 'Relier les gens au travail de terrain.',
    intro: 'Découvrir les projets pour le vivant, celles et ceux qui les mènent, et les nouvelles qu’ils partagent.',
    projects: 'Explorer les projets',
    artwork: 'Illustration d’un sentier traversant des feuillages et devenant un trait sur une page.',
    credit: 'Illustration éditoriale',
    origins: 'Les origines', originTitle: 'Une idée qui a pris le chemin du terrain.',
    origin: [
      'L’idée a commencé sous le nom Make the Change, avec des prototypes pour rapprocher l’apprentissage, le numérique et la biodiversité.',
      'Aujourd’hui, Lisiaro permet de découvrir les projets de terrain et les personnes qui les portent. Atlas, l’exploration autour de l’apprentissage, est en pause.',
    ],
    today: 'Aujourd’hui', how: 'Voir, comprendre, suivre.',
    steps: [
      ['Voir le projet', 'Un lieu, une équipe et une action à comprendre.'],
      ['Lire ce qui est connu', 'Distinguer ce que le soutien pourrait financer de ce qui a réellement été observé.'],
      ['Revenir aux nouvelles', 'Quand une équipe publie des nouvelles, retrouver les avancées et ce qui reste à confirmer.'],
    ],
    milestones: 'Repères', team: 'L’équipe', teamTitle: 'Les personnes derrière Lisiaro.',
    contact: 'Contacter Lisiaro', studio: 'Proposer un projet',
  },
  en: {
    page: 'About', back: 'Back to the home page', story: 'Our story',
    kicker: 'The collective', title: 'Connecting people to work in the field.',
    intro: 'Discover projects for nature, the people behind them and the updates they share.',
    projects: 'Explore the projects',
    artwork: 'Illustration of a path through trees continuing as a line on a paper page.',
    credit: 'Editorial illustration',
    origins: 'The origins', originTitle: 'An idea that took us into the field.',
    origin: [
      'The idea started as Make the Change, with prototypes that brought learning, digital tools and biodiversity together.',
      'Today, Lisiaro introduces field projects and the people behind them. Atlas, our exploration of learning, is on hold.',
    ],
    today: 'Today', how: 'Discover, understand, follow.',
    steps: [
      ['See the project', 'A place, a team and the work they plan to do.'],
      ['Read what is known', 'Distinguish what support could fund from what has actually been observed.'],
      ['Come back for updates', 'When a team publishes an update, see what has changed and what still needs confirmation.'],
    ],
    milestones: 'Milestones', team: 'The team', teamTitle: 'The people behind Lisiaro.',
    contact: 'Contact Lisiaro', studio: 'Propose a project',
  },
  nl: {
    page: 'Over ons', back: 'Terug naar de startpagina', story: 'Ons verhaal',
    kicker: 'Het collectief', title: 'Dichter bij het werk op het terrein.',
    intro: 'Ontdek natuurprojecten, de mensen erachter en het nieuws dat zij delen.',
    projects: 'Ontdek de projecten',
    artwork: 'Illustratie van een pad door bomen dat overgaat in een lijn op papier.',
    credit: 'Redactionele illustratie',
    origins: 'Het begin', originTitle: 'Een idee dat ons naar het terrein bracht.',
    origin: [
      'Het idee begon als Make the Change, met prototypes die leren, digitale hulpmiddelen en biodiversiteit samenbrachten.',
      'Vandaag laat Lisiaro je kennismaken met projecten op het terrein en de mensen erachter. Atlas, onze verkenning van leren, staat op pauze.',
    ],
    today: 'Vandaag', how: 'Ontdekken, begrijpen, volgen.',
    steps: [
      ['Bekijk het project', 'Een plek, een team en het werk dat zij willen doen.'],
      ['Lees wat bekend is', 'Maak onderscheid tussen wat steun kan bekostigen en wat daadwerkelijk is waargenomen.'],
      ['Kom terug voor nieuws', 'Lees bij nieuwe berichten wat er veranderd is en wat nog bevestigd moet worden.'],
    ],
    milestones: 'Mijlpalen', team: 'Het team', teamTitle: 'De mensen achter Lisiaro.',
    contact: 'Contact opnemen', studio: 'Een project voorstellen',
  },
} as const

export function aboutPassageCopy(locale: string) {
  return copy[locale === 'en' || locale === 'nl' ? locale : 'fr']
}
