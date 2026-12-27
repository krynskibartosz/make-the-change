const fr = {
  kicker: 'Espace personnel',
  title: 'Confidentialité',
  settings: 'Paramètres',
  back: 'Retour aux paramètres',
  description: 'Les informations utilisées par Lisiaro pour le compte, les préférences et la navigation.',
  details: 'Données et fonctionnement',
  detailsDescription: 'Compte, cookies et préférences du navigateur.',
  contact: 'Contacter Lisiaro',
  contactDescription: 'Une question ou une demande concernant vos données.',
  dataTitle: 'Vos données dans Lisiaro',
  account: {
    title: 'Compte et connexion',
    text: 'Vous pouvez consulter les pages publiques sans vous connecter. L’adresse e-mail de votre compte sert à confirmer votre inscription et à vous connecter.',
  },
  browser: {
    title: 'Sessions et préférences',
    text: 'Le site utilise des cookies pour maintenir la session. Le thème choisi est enregistré dans le navigateur.',
  },
  requests: {
    title: 'Questions et demandes',
    text: 'Pour poser une question ou faire une demande relative à vos données, utilisez la page Contact. N’indiquez pas votre mot de passe dans votre message.',
  },
  documentNote: 'Cette page décrit le fonctionnement de Lisiaro. Une politique de confidentialité complète n’est pas encore publiée ici.',
}

const en: typeof fr = {
  kicker: 'Your space',
  title: 'Privacy',
  settings: 'Settings',
  back: 'Back to settings',
  description: 'The information Lisiaro uses for accounts, preferences and browsing.',
  details: 'How your data is used',
  detailsDescription: 'Accounts, cookies and browser preferences.',
  contact: 'Contact Lisiaro',
  contactDescription: 'Ask a question or make a request about your data.',
  dataTitle: 'Your data in Lisiaro',
  account: {
    title: 'Accounts and sign-in',
    text: 'You can browse public pages without signing in. Your account email is used to confirm your registration and sign in.',
  },
  browser: {
    title: 'Sessions and preferences',
    text: 'The site uses cookies to keep you signed in. Your chosen theme is saved in your browser.',
  },
  requests: {
    title: 'Questions and requests',
    text: 'Use the Contact page to ask a question or make a request about your data. Do not include your password in your message.',
  },
  documentNote: 'This page explains how Lisiaro works. A full privacy policy is not yet published here.',
}

const nl: typeof fr = {
  kicker: 'Persoonlijke omgeving',
  title: 'Privacy',
  settings: 'Instellingen',
  back: 'Terug naar instellingen',
  description: 'De informatie die Lisiaro gebruikt voor accounts, voorkeuren en navigatie.',
  details: 'Hoe uw gegevens worden gebruikt',
  detailsDescription: 'Accounts, cookies en browservoorkeuren.',
  contact: 'Contact opnemen met Lisiaro',
  contactDescription: 'Stel een vraag of dien een verzoek over uw gegevens in.',
  dataTitle: 'Uw gegevens in Lisiaro',
  account: {
    title: 'Account en aanmelden',
    text: 'U kunt openbare pagina’s bekijken zonder u aan te melden. Het e-mailadres van uw account wordt gebruikt om uw registratie te bevestigen en u aan te melden.',
  },
  browser: {
    title: 'Sessies en voorkeuren',
    text: 'De site gebruikt cookies om u aangemeld te houden. Uw gekozen thema wordt in de browser opgeslagen.',
  },
  requests: {
    title: 'Vragen en verzoeken',
    text: 'Gebruik de contactpagina voor vragen of verzoeken over uw gegevens. Vermeld uw wachtwoord niet in uw bericht.',
  },
  documentNote: 'Deze pagina legt uit hoe Lisiaro werkt. Een volledig privacybeleid is hier nog niet gepubliceerd.',
}

export function getPrivacyCopy(locale: string) {
  return locale === 'en' ? en : locale === 'nl' ? nl : fr
}
