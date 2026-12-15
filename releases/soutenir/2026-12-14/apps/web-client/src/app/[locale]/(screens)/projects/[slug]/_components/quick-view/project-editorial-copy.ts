export type ProjectEditorial = {
  kind: 'olive' | 'reef' | 'apiary'
  title: string
  locale: string
  image?: string
}

const copy = {
  fr: {
    controls: { title: 'Comprendre ce projet', expand: 'Agrandir le panneau', more: 'Lire le détail', collapse: 'Revenir au résumé', close: 'Fermer', field: 'Sur le terrain', limits: 'Ce que ces informations permettent de dire' },
    olive: {
      lead: 'En Sardaigne, des producteurs cultivent des oliviers de variétés toscanes. Ils pressent les olives sur place, au moulin du domaine.',
      factLabel: '10 000 oliviers',
      fact: 'C’est la taille de l’exploitation, pas un nombre d’arbres accompagnés par Lisiaro.',
      steps: [['Cultiver le verger', 'Le domaine cultive notamment du Leccino, du Frantoio et du Leccio del Corno.'], ['Récolter les olives', 'Les fruits sont récoltés avant d’être amenés au moulin.'], ['Presser sur place', 'Le moulin du domaine permet de presser les olives après la récolte.']],
      limits: 'La fiche décrit l’exploitation. Elle ne permet pas de déduire le nombre d’arbres soutenus ni un résultat écologique mesuré.',
    },
    reef: {
      lead: 'À Cilik, Trilogy Ocean Restoration documente ses actions de restauration du récif et l’observation des fragments de corail.',
      factLabel: 'Suivi de terrain',
      fact: 'Une action documentée ne suffit pas à chiffrer le rétablissement du récif.',
      steps: [['Installer les fragments', 'Des fragments de corail sont implantés sur des structures sous-marines.'], ['Revenir observer', 'L’équipe revient sur les sites pour suivre les fragments. Les sorties dépendent des conditions en mer.']],
      limits: 'Les nouvelles rendent compte des observations disponibles. Elles ne garantissent pas la survie des coraux et ne quantifient pas un résultat global.',
    },
  },
  en: {
    controls: { title: 'Understand this project', expand: 'Expand panel', more: 'Read more', collapse: 'Back to summary', close: 'Close', field: 'In the field', limits: 'What this information can tell us' },
    olive: {
      lead: 'In Sardinia, growers cultivate Tuscan olive varieties. They press their olives on site at the estate mill.',
      factLabel: '10,000 olive trees',
      fact: 'This is the size of the estate, not the number of trees supported by Lisiaro.',
      steps: [['Tend the grove', 'The estate grows varieties including Leccino, Frantoio and Leccio del Corno.'], ['Harvest the olives', 'The olives are picked and taken to the mill.'], ['Press on site', 'The estate mill allows olives to be pressed after harvest.']],
      limits: 'This page describes the estate. It does not show how many trees were supported or any measured ecological outcome.',
    },
    reef: {
      lead: 'At Cilik, Trilogy Ocean Restoration documents its reef restoration work and observations of coral fragments.',
      factLabel: 'Field monitoring',
      fact: 'A documented action alone does not quantify reef recovery.',
      steps: [['Place the fragments', 'Coral fragments are attached to underwater structures.'], ['Return to observe', 'The team revisits the sites to track the fragments. Trips depend on sea conditions.']],
      limits: 'Field updates report the observations available. They do not guarantee coral survival or quantify the overall outcome.',
    },
  },
  nl: {
    controls: { title: 'Dit project begrijpen', expand: 'Paneel vergroten', more: 'Lees de details', collapse: 'Terug naar de samenvatting', close: 'Sluiten', field: 'Op het terrein', limits: 'Wat deze informatie ons kan vertellen' },
    olive: {
      lead: 'Op Sardinië telen producenten Toscaanse olijfrassen. Ze persen de olijven ter plaatse in de molen van het domein.',
      factLabel: '10.000 olijfbomen',
      fact: 'Dit is de omvang van het domein, niet het aantal bomen dat Lisiaro ondersteunt.',
      steps: [['De boomgaard verzorgen', 'Het domein teelt onder meer Leccino, Frantoio en Leccio del Corno.'], ['De olijven oogsten', 'Na de oogst worden de olijven naar de molen gebracht.'], ['Ter plaatse persen', 'In de molen van het domein worden de olijven na de oogst geperst.']],
      limits: 'Deze fiche beschrijft het domein. Ze toont niet hoeveel bomen steun kregen of welk ecologisch resultaat is gemeten.',
    },
    reef: {
      lead: 'Bij Cilik documenteert Trilogy Ocean Restoration het rifherstel en de waarnemingen van koraalfragmenten.',
      factLabel: 'Opvolging op het terrein',
      fact: 'Uit één gedocumenteerde actie kun je niet afleiden in welke mate het rif herstelt.',
      steps: [['Fragmenten plaatsen', 'Koraalfragmenten worden aan onderwaterstructuren bevestigd.'], ['Terugkeren om te observeren', 'Het team volgt de fragmenten op dezelfde locaties op. De uitstappen hangen af van de omstandigheden op zee.']],
      limits: 'De veldnotities geven de beschikbare waarnemingen weer. Ze garanderen geen overleving van het koraal en geven geen cijfer voor het algemene resultaat.',
    },
  },
} as const

export function editorialSheetCopy(project: ProjectEditorial) {
  const language = copy[project.locale === 'en' || project.locale === 'nl' ? project.locale : 'fr']
  if (project.kind === 'apiary') {
    return { controls: language.controls, content: apiary[project.locale === 'en' || project.locale === 'nl' ? project.locale : 'fr'] }
  }
  return { controls: language.controls, content: language[project.kind] }
}

const apiary = {
  fr: {
    lead: 'Ilanga Nature accompagne des apiculteurs indépendants avec du matériel, de la formation et des débouchés pour leur miel.',
    factLabel: '45 ruches dans le récit',
    fact: 'C’est le nombre indiqué pour Andraina et son assistant, pas un nombre de ruches financées par Lisiaro. Le récit évoque Analamazoatra, alors que la fiche est repérée à Antsirabe.',
    steps: [['Équiper les apiculteurs', 'Ilanga Nature fournit des ruches et du matériel.'], ['Former et valoriser le miel', 'Le partenaire apporte de la formation et un accès aux circuits de valorisation du miel.']],
    limits: 'La réserve et les espèces citées donnent un contexte. Elles ne prouvent ni l’emplacement exact des 45 ruches ni un effet mesuré sur la biodiversité.',
    supportLabel: 'Soutien et nouvelles',
    support: 'Le parcours de soutien est une simulation : aucun débit. Les nouvelles de terrain dépendent des informations partagées par Ilanga Nature.',
    storyLabel: 'Récit de la fiche',
    speciesLabel: 'Espèces de contexte',
  },
  en: {
    lead: 'Ilanga Nature helps independent beekeepers with equipment, training and access to markets for their honey.',
    factLabel: '45 hives in the account',
    fact: 'This is the count given for Andraina and his assistant, not a count of hives funded by Lisiaro. The account mentions Analamazoatra, while the project page is marked in Antsirabe.',
    steps: [['Equip beekeepers', 'Ilanga Nature supplies hives and equipment.'], ['Train beekeepers and find markets for honey', 'The partner provides training and access to honey processing and distribution networks.']],
    limits: 'The reserve and the species mentioned provide context. They do not establish the exact location of the 45 hives or show a measured effect on biodiversity.',
    supportLabel: 'Support and field updates',
    support: 'The support flow is a simulation: no payment is taken. Field updates depend on the information Ilanga Nature shares.',
    storyLabel: 'The project page’s account',
    speciesLabel: 'Species mentioned for context',
  },
  nl: {
    lead: 'Ilanga Nature helpt onafhankelijke imkers met materiaal, opleiding en afzetmogelijkheden voor hun honing.',
    factLabel: '45 bijenkasten in het verhaal',
    fact: 'Dit is het aantal dat het verhaal noemt voor Andraina en zijn assistent, niet het aantal door Lisiaro gefinancierde kasten. Het verhaal noemt Analamazoatra, maar op de kaart staat het project bij Antsirabe.',
    steps: [['Imkers uitrusten', 'Ilanga Nature levert bijenkasten en materiaal.'], ['Imkers opleiden en honing helpen afzetten', 'De partner biedt opleiding en toegang tot netwerken voor de verwerking en verkoop van honing.']],
    limits: 'Het reservaat en de genoemde soorten geven context. Ze bewijzen niet waar de 45 bijenkasten precies staan of dat er een meetbaar effect op de biodiversiteit is.',
    supportLabel: 'Steun en nieuws van het terrein',
    support: 'Steunen is hier een simulatie: er wordt niets afgeschreven. Nieuws hangt af van wat Ilanga Nature deelt.',
    storyLabel: 'Het verhaal op de projectfiche',
    speciesLabel: 'Soorten als achtergrond',
    story: 'Andraina en zijn assistent beheren 45 bijenkasten op een terrein achter zijn woning, op een paar meter van het speciale reservaat Analamazoatra.\n\nDit tropische woud herbergt veel biodiversiteit: lemuren, waaronder de indri, kameleons, meer dan honderd vogelsoorten en diverse endemische amfibieën en planten.\n\nIlanga Nature levert de bijenkasten en ondersteunt duurzame lokale bijenteelt met materiaal, opleiding en toegang tot netwerken voor de verwerking en verkoop van honing.',
  },
} as const
