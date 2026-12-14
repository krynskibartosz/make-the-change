const fr = {
  kicker: 'Carnet naturaliste',
  intro: 'Des planches pour reconnaître les espèces et comprendre leurs liens avec les projets de terrain.',
  catalogue: 'Catalogue des espèces',
  search: 'Rechercher une espèce',
  placeholder: 'Nom commun ou scientifique',
  byProject: 'Explorer par projet',
  allProjects: 'Tous les projets',
  viewProject: 'Voir le projet',
  openAccess: 'Toutes les fiches sont accessibles sans soutien préalable.',
  context: 'Les liens indiquent les projets associés à chaque espèce, pas un historique personnel.',
  supplement: 'Autres fiches publiées',
  noResults: 'Aucune espèce ne correspond à ces filtres.',
  reset: 'Effacer les filtres',
  count: (count: number) => `${count} ${count === 1 ? 'espèce' : 'espèces'}`,
  related: (count: number) => `${count} ${count === 1 ? 'projet associé' : 'projets associés'}`,
}

const en: typeof fr = {
  kicker: 'Nature field guide',
  intro: 'Illustrated profiles to recognise species and see how they relate to the projects.',
  catalogue: 'Species catalogue',
  search: 'Find a species',
  placeholder: 'Common or scientific name',
  byProject: 'Explore by project',
  allProjects: 'All projects',
  viewProject: 'View project',
  openAccess: 'All species profiles are open to read, whether or not you have supported a project.',
  context: 'Project links show how each species is connected to the work, not your personal history.',
  supplement: 'Other published profiles',
  noResults: 'No species match these filters.',
  reset: 'Clear filters',
  count: count => `${count} ${count === 1 ? 'species profile' : 'species profiles'}`,
  related: count => `${count} related ${count === 1 ? 'project' : 'projects'}`,
}

const nl: typeof fr = {
  kicker: 'Natuurgids',
  intro: 'Geïllustreerde fiches om soorten te herkennen en hun verband met de projecten te ontdekken.',
  catalogue: 'Soortencatalogus',
  search: 'Een soort zoeken',
  placeholder: 'Gewone of wetenschappelijke naam',
  byProject: 'Ontdek per project',
  allProjects: 'Alle projecten',
  viewProject: 'Bekijk het project',
  openAccess: 'Alle soortenfiches zijn vrij toegankelijk, ook zonder een project te steunen.',
  context: 'De links tonen projecten die met de soort verbonden zijn, niet uw persoonlijke geschiedenis.',
  supplement: 'Andere gepubliceerde soortenfiches',
  noResults: 'Geen enkele soort voldoet aan deze filters.',
  reset: 'Filters wissen',
  count: count => `${count} ${count === 1 ? 'soort' : 'soorten'}`,
  related: count => `${count} ${count === 1 ? 'verwant project' : 'verwante projecten'}`,
}

export function getBiodexCatalogueCopy(locale: string) {
  return locale === 'en' ? en : locale === 'nl' ? nl : fr
}
