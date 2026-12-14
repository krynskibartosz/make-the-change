export const fieldLanguages = {
  fr: {
    observe:'Observer', ecology:'Comprendre son milieu', links:'Sur Lisiaro', references:'Sources et limites',
    nav:'Dans cette fiche', habitat:'Habitat', fragile:'Ce qui la fragilise', about:'Visuel de la fiche',
    format:'Illustration générée · représentation pédagogique, pas une photo de terrain.', scope:'Liens éditoriaux : ils ne prouvent ni présence sur le site, ni bénéfice pour l’espèce.',
    noSources:'Pas de référence scientifique vérifiée pour cette fiche. Les informations sont des repères éditoriaux, pas un relevé de terrain ni une clé d’identification.',
    project:'Voir le projet', partner:'Voir le partenaire', visual:'Repères visuels', taxon:'Taxonomie', nutrition:'Nutrition', group:'Groupe',
  },
  en: {
    observe:'Observe', ecology:'Understand its habitat', links:'On Lisiaro', references:'Sources and limitations',
    nav:'In this profile', habitat:'Habitat', fragile:'Pressures', about:'About the image',
    format:'Generated illustration · educational depiction, not a field photograph.', scope:'Editorial links do not establish local presence or benefits for the species.',
    noSources:'No verified scientific reference for this profile. These are editorial notes, not a field record or an identification key.',
    project:'View project', partner:'View partner', visual:'Features to look for', taxon:'Taxonomy', nutrition:'Nutrition', group:'Group',
  },
  nl: {
    observe:'Observeren', ecology:'Het leefgebied begrijpen', links:'Op Lisiaro', references:'Bronnen en beperkingen',
    nav:'In deze fiche', habitat:'Leefgebied', fragile:'Bedreigingen', about:'Over het beeld',
    format:'Gegenereerde illustratie · educatieve weergave, geen veldfoto.', scope:'Redactionele verbanden bewijzen geen aanwezigheid of voordeel voor de soort.',
    noSources:'Geen geverifieerde wetenschappelijke bron bij deze fiche. Dit zijn redactionele notities, geen veldwaarneming of determinatiesleutel.',
    project:'Bekijk het project', partner:'Bekijk de partner', visual:'Herkenningskenmerken', taxon:'Taxonomie', nutrition:'Voeding', group:'Groep',
  },
} as const

const acropora = {
  fr: {
    intro:'Un corail ramifié qui participe à la construction du récif.',
    habitat:'Pentes récifales et lagons',
    group:'Corail dur',
    nutrition:'Symbiose avec des microalgues',
    compare:'Des branches cylindriques, souvent plus claires aux extrémités. Leur espacement varie selon les conditions ; la forme seule ne suffit pas à identifier l’espèce.',
    ecology:'Les branches bâtissent une structure en trois dimensions. Comme d’autres coraux constructeurs de récifs, celui-ci vit en symbiose avec des microalgues : elles lui fournissent une partie de son énergie. Un stress, notamment thermique, peut rompre cette association et provoquer le blanchissement.',
    sourceNote:'Les sources décrivent le taxon et sa biologie générale. Elles ne confirment pas sa présence sur le site d’un projet Lisiaro.',
  },
  en: {
    intro:'A branching coral that helps build the reef.',
    habitat:'Reef slopes and lagoons',
    group:'Stony coral',
    nutrition:'Symbiosis with microalgae',
    compare:'Cylindrical branches, often lighter at the tips. Their spacing varies with local conditions; shape alone is not enough for identification.',
    ecology:'The branches form a three-dimensional structure. Like other reef-building corals, this species lives with symbiotic microalgae that provide part of its energy. Stress, notably heat, can disrupt that association and cause bleaching.',
    sourceNote:'These sources describe general biology and taxonomy. They do not confirm presence at a Lisiaro project site.',
  },
  nl: {
    intro:'Een vertakt koraal dat bijdraagt aan de opbouw van het rif.',
    habitat:'Rifhellingen en lagunes',
    group:'Steenkoraal',
    nutrition:'Symbiose met microalgen',
    compare:'Cilindrische takken, vaak lichter aan de uiteinden. De afstand tussen de takken varieert; de vorm alleen volstaat niet voor identificatie.',
    ecology:'De takken vormen een driedimensionale structuur. Zoals andere rifbouwende koralen leeft deze soort samen met microalgen die een deel van zijn energie leveren. Stress, zoals hitte, kan deze symbiose verstoren en verbleking veroorzaken.',
    sourceNote:'Deze bronnen beschrijven taxonomie en algemene biologie. Ze bevestigen geen aanwezigheid op een Lisiaro-projectlocatie.',
  },
} as const
export const fieldLanguage = (locale: string) => locale === 'en' || locale === 'nl' ? locale : 'fr'
export const acroporaNote = (taxon: string | null, locale: string) =>
  taxon?.trim().toLowerCase() === 'acropora muricata' ? acropora[fieldLanguage(locale)] : null
