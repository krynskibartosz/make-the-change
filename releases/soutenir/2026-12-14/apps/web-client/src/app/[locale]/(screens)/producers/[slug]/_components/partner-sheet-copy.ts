const words = {
  fr: {
    close: 'Fermer', mission: 'Mission', proof: 'Repère de terrain', source: 'Source :', empty: 'Aucun détail supplémentaire n’est publié pour ce repère.',
    caution: 'À garder en tête', notes: 'Repères utiles', field: 'Repères de terrain',
    programme: 'Cadre du programme', method: 'Ce que le suivi documente',
    group: 'Repères complémentaires', groupTrigger: 'Voir tous les repères',
    groupLimit: 'Ces repères décrivent les méthodes du partenaire. Ils ne constituent pas une mesure d’impact.',
    highlights: 'Points clés', relevance: 'Pourquoi c’est important',
    certification: 'Certifications et qualité', field_operation: 'Terrain et infrastructures',
    partner: 'Partenariats', location: 'Localisation', other: 'Autres repères', methods: 'Formation et méthodes',
  },
  en: {
    close: 'Close', mission: 'Mission', proof: 'Field note', source: 'Source:', empty: 'No further details have been published for this item.',
    caution: 'Keep in mind', notes: 'Key details', field: 'Site details',
    programme: 'About the programme', method: 'What the monitoring documents',
    group: 'Additional details', groupTrigger: 'View all details',
    groupLimit: 'These details describe the partner’s methods. They do not measure impact.',
    highlights: 'Key points', relevance: 'Why it matters',
    certification: 'Certification and quality', field_operation: 'Fieldwork and infrastructure',
    partner: 'Partnerships', location: 'Location', other: 'Other details', methods: 'Training and methods',
  },
  nl: {
    close: 'Sluiten', mission: 'Missie', proof: 'Terreinnotitie', source: 'Bron:', empty: 'Voor dit onderdeel is geen extra informatie gepubliceerd.',
    caution: 'Goed om te weten', notes: 'Nuttige informatie', field: 'Informatie over de locatie',
    programme: 'Over het programma', method: 'Wat de monitoring in kaart brengt',
    group: 'Aanvullende informatie', groupTrigger: 'Bekijk alle informatie',
    groupLimit: 'Deze informatie beschrijft de werkwijze van de partner. Ze meet geen impact.',
    highlights: 'Belangrijkste punten', relevance: 'Waarom dit belangrijk is',
    certification: 'Certificering en kwaliteit', field_operation: 'Terreinwerk en infrastructuur',
    partner: 'Partnerschappen', location: 'Locatie', other: 'Overige informatie', methods: 'Opleiding en werkwijzen',
  },
}

export function partnerSheetWords(locale: string) {
  return words[locale === 'en' || locale === 'nl' ? locale : 'fr']
}
