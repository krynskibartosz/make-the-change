const questions = {
  fr: [
    ['Soutien', 'Est-ce que je paie dans cette démo ?', 'Non. La démo ne collecte pas d’argent, ne passe pas de commande et ne déclenche aucune livraison.'],
    ['Suivi', 'Comment suivre un projet ?', 'La fiche présente ce que le soutien finance et les nouvelles disponibles. Dans le pilote connecté, vous pouvez enregistrer une simulation dans Mon suivi, dans ce navigateur.'],
    ['Avantages', 'À quoi servent les avantages ?', 'Ils illustrent ce qu’un projet peut proposer en échange d’un soutien. Les seuils de la démo sont fictifs et ne donnent aucun droit réel.'],
    ['BioDex', 'Qu’est-ce que le BioDex ?', 'Le BioDex présente les espèces et leur lien avec les projets. Une fiche ou une illustration n’est pas une mesure d’impact.'],
  ],
  en: [
    ['Support', 'Will I pay anything in this demo?', 'No. The demo collects no money, places no orders and triggers no deliveries.'],
    ['Follow-up', 'How do I follow a project?', 'The project page explains what support funds and shows available updates. In the connected pilot, you can save a simulation to your history in this browser.'],
    ['Benefits', 'What are benefits for?', 'They show what a project could offer in return for support. Demo thresholds are fictional and do not grant any real entitlement.'],
    ['BioDex', 'What is BioDex?', 'BioDex introduces species and their connection to the projects. A species entry or illustration is not a measurement of impact.'],
  ],
  nl: [
    ['Steun', 'Betaal ik iets in deze demo?', 'Nee. De demo ontvangt geen geld, plaatst geen bestellingen en leidt niet tot leveringen.'],
    ['Opvolging', 'Hoe volg ik een project?', 'De projectfiche legt uit wat steun financiert en toont beschikbare updates. In de gekoppelde pilot kunt u een simulatie opslaan in deze browser.'],
    ['Voordelen', 'Waarvoor dienen de voordelen?', 'Ze tonen wat een project in ruil voor steun kan bieden. De drempels in de demo zijn fictief en geven geen echte rechten.'],
    ['BioDex', 'Wat is BioDex?', 'BioDex stelt soorten en hun relatie met projecten voor. Een fiche of illustratie meet geen impact.'],
  ],
} as const

export function demoFaq(locale: string) {
  return questions[locale === 'en' || locale === 'nl' ? locale : 'fr']
    .map(([category, q, a], index) => ({ id: String(index + 1).padStart(2, '0'), category, q, a }))
}
