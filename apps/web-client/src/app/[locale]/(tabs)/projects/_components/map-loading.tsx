const labels = {
  fr: { list: 'Liste', returnToList: 'Revenir à la liste des projets', prepare: 'Carte en préparation', slow: 'Le fond de carte se prépare encore', unavailable: 'Carte indisponible', reason: 'Le fond de carte n’a pas pu charger. Tu peux quand même découvrir les projets.', showList: 'Voir la liste des projets', retry: 'Réessayer la carte', discover: 'Projets à découvrir' },
  en: { list: 'List', returnToList: 'Back to project list', prepare: 'Preparing the map', slow: 'The basemap is still loading', unavailable: 'Map unavailable', reason: 'The basemap could not load. You can still browse the projects.', showList: 'View the project list', retry: 'Try the map again', discover: 'Projects to explore' },
  nl: { list: 'Lijst', returnToList: 'Terug naar de projectenlijst', prepare: 'Kaart wordt voorbereid', slow: 'De achtergrondkaart wordt nog geladen', unavailable: 'Kaart niet beschikbaar', reason: 'De achtergrondkaart kon niet worden geladen. Je kunt de projecten wel bekijken.', showList: 'Bekijk de projectenlijst', retry: 'Probeer de kaart opnieuw', discover: 'Projecten om te ontdekken' },
} as const

export function mapLoadingCopy(locale: string) {
  return labels[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

export function MapLoadingStatus({ locale, slow = false }: { locale: string; slow?: boolean }) {
  const copy = mapLoadingCopy(locale)
  return (
    <div role="status" aria-atomic="true" className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full lz-map-secondary px-3 py-1 text-[13px] font-semibold leading-tight">
      <span className="h-1.5 w-3 shrink-0 rounded-full border border-current" aria-hidden="true" />
      <span>{slow ? copy.slow : copy.prepare}</span>
    </div>
  )
}

export function MapLoadingPattern() {
  return <div className="pointer-events-none absolute inset-0 lz-map-preparing-pattern opacity-45 [background-image:linear-gradient(rgba(138,162,150,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(138,162,150,0.12)_1px,transparent_1px)] [background-size:44px_44px]" aria-hidden="true" />
}
