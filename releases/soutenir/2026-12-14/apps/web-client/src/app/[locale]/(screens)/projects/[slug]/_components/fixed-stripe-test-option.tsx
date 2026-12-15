const copy = {
  fr: {
    title: 'Essayer Stripe en mode test',
    detail: 'Essai séparé à 40 € fictifs, sans débit ni commande. Le montant de la simulation n’est pas repris. Utilisez uniquement des données et une carte de test.',
  },
  en: {
    title: 'Try Stripe in test mode',
    detail: 'Separate trial with a fixed, simulated €40. There is no charge or order. The amount from your simulation is not carried over. Use test card details and fictitious data only.',
  },
  nl: {
    title: 'Probeer Stripe in testmodus',
    detail: 'Aparte test met een vast, fictief bedrag van € 40. Geen afschrijving of bestelling. Het bedrag uit je simulatie wordt niet overgenomen. Gebruik alleen een testkaart en fictieve gegevens.',
  },
} as const

export function FixedStripeTestOption({ href, locale }: { href?: string; locale: string }) {
  // The caller supplies only the reviewed, fixed Payment Link from the server guard.
  if (!href) return null
  const t = copy[locale === 'en' || locale === 'nl' ? locale : 'fr']
  return <aside className="my-3 space-y-1.5 rounded-xl border border-current/20 p-3 text-sm text-foreground">
    <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
      href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
      {t.title} <span aria-hidden="true" className="ml-1">↗</span>
    </a>
    <p>{t.detail}</p>
  </aside>
}
