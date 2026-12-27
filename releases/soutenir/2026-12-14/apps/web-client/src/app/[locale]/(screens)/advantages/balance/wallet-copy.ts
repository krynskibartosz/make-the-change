const copies = {
  fr: {
    title: 'Crédits Impact', wallet: 'Portefeuille', intro: 'Retrouve ton solde et les avantages que tes crédits peuvent débloquer.',
    simulation: 'Simulation', notMoney: 'Ce n’est pas de l’argent', restricted: 'Les crédits ne sont ni transférables ni convertibles en euros.',
    demoNote: 'Aucun crédit réel n’est émis et aucun paiement n’est effectué ici.',
    balance: 'Solde de simulation', units: 'crédits', unknownDate: 'Date indisponible', guestTitle: 'Ton solde, ici.', guestNote: 'Connecte-toi pour voir ton solde et les usages enregistrés dans ce navigateur.',
    signIn: 'Se connecter', benefits: 'Voir les avantages', follow: 'Ouvrir Mon suivi',
    offers: 'Avantages partenaires', offersNote: 'Découvre les avantages que tes crédits peuvent débloquer.', soon: 'À venir', eligible: 'Selon les conditions', insufficient: 'Solde simulé insuffisant', used: 'Déjà utilisé dans ce navigateur', unlocked: 'Débloqué dans ce navigateur', reserved: 'Essai enregistré dans ce navigateur', discount: 'Réduction', experience: 'Expérience', emptyOffers: 'Aucun avantage à afficher pour le moment.',
    start: 'Solde de départ illustratif', spent: 'Utilisés dans ce navigateur', arithmetic: 'Le solde de départ est un exemple, pas un crédit reçu.',
    usage: 'Utilisations de crédits', usageNote: 'Opérations simulées enregistrées dans ce navigateur, pas un relevé de compte.',
    empty: 'Aucun crédit utilisé dans ce navigateur.', redemption: 'Avantage débloqué', reservation: 'Essai enregistré', noLive: 'Le solde n’est pas disponible pour le moment.',
    how: 'À quoi servent les crédits ?', use: 'Selon l’offre, ils peuvent débloquer une réduction ou une expérience proposée par un partenaire.',
  },
  en: {
    title: 'Impact Credits', wallet: 'Wallet', intro: 'See your balance and the rewards your credits can unlock.',
    simulation: 'Simulation', notMoney: 'Not money', restricted: 'Credits can’t be transferred or converted to euros.',
    demoNote: 'No real credits are issued and no payment is made here.',
    balance: 'Simulation balance', units: 'credits', unknownDate: 'Date unavailable', guestTitle: 'Your balance goes here.', guestNote: 'Sign in to see your balance and credit use recorded in this browser.',
    signIn: 'Sign in', benefits: 'Explore rewards', follow: 'Open My Activity',
    offers: 'Partner rewards', offersNote: 'Discover the rewards your credits can unlock.', soon: 'Coming soon', eligible: 'Conditions apply', insufficient: 'Insufficient simulation balance', used: 'Already used in this browser', unlocked: 'Unlocked in this browser', reserved: 'Trial recorded in this browser', discount: 'Discount', experience: 'Experience', emptyOffers: 'There are no rewards to show right now.',
    start: 'Illustrative opening balance', spent: 'Used in this browser', arithmetic: 'The opening balance is an example, not credits you received.',
    usage: 'Credit use', usageNote: 'Simulated activity recorded in this browser, not an account statement.',
    empty: 'No credits used in this browser.', redemption: 'Reward unlocked', reservation: 'Trial recorded', noLive: 'Your balance is currently unavailable.',
    how: 'What are credits for?', use: 'Depending on the offer, they can unlock a partner discount or experience.',
  },
  nl: {
    title: 'Impactcredits', wallet: 'Portemonnee', intro: 'Bekijk je saldo en welke voordelen je met je credits kunt ontgrendelen.',
    simulation: 'Simulatie', notMoney: 'Geen geld', restricted: 'Credits kunnen niet worden overgedragen of omgezet in euro’s.',
    demoNote: 'Hier worden geen echte credits uitgegeven en wordt niets betaald.',
    balance: 'Simulatiesaldo', units: 'credits', unknownDate: 'Datum onbekend', guestTitle: 'Hier staat je saldo.', guestNote: 'Log in om je saldo en het gebruik in deze browser te bekijken.',
    signIn: 'Inloggen', benefits: 'Bekijk de voordelen', follow: 'Open Mijn opvolging',
    offers: 'Partnervoordelen', offersNote: 'Ontdek welke voordelen je met je credits kunt ontgrendelen.', soon: 'Binnenkort', eligible: 'Voorwaarden van toepassing', insufficient: 'Onvoldoende simulatiesaldo', used: 'Al gebruikt in deze browser', unlocked: 'Ontgrendeld in deze browser', reserved: 'Proef opgeslagen in deze browser', discount: 'Korting', experience: 'Ervaring', emptyOffers: 'Er zijn momenteel geen voordelen om te tonen.',
    start: 'Voorbeeld van een beginsaldo', spent: 'Gebruikt in deze browser', arithmetic: 'Het beginsaldo is een voorbeeld, geen ontvangen credits.',
    usage: 'Gebruikte credits', usageNote: 'Gesimuleerde handelingen in deze browser, geen rekeningoverzicht.',
    empty: 'Er zijn geen credits gebruikt in deze browser.', redemption: 'Voordeel ontgrendeld', reservation: 'Proef opgeslagen', noLive: 'Je saldo is momenteel niet beschikbaar.',
    how: 'Waarvoor dienen credits?', use: 'Afhankelijk van het aanbod ontgrendel je er korting of een ervaring bij een partner mee.',
  },
} as const

export function walletCopy(locale: string) {
  return locale === 'en' ? copies.en : locale === 'nl' ? copies.nl : copies.fr
}
