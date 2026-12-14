import { EmptyArt } from './empty-art'
import { Link } from '@/i18n/navigation'

const copy = {
  fr: {
    cart: {
      title: 'Ton panier est vide',
      description: 'Découvre les coffrets et produits de nos partenaires.',
      action: 'Explorer la boutique',
    },
    history: {
      title: 'Ton premier soutien commence ici',
      description: 'Tu retrouveras ici les activités enregistrées pour cet espace.',
      action: 'Découvrir les projets',
    },
    noResults: 'Aucun résultat',
    noResultsDescription: 'Ce filtre ne correspond à aucune activité.',
    clearFilter: 'Effacer le filtre',
    unavailable: 'Ton historique est momentanément indisponible.',
  },
  en: {
    cart: {
      title: 'Your basket is empty',
      description: 'Discover gift sets and products from our partners.',
      action: 'Explore the shop',
    },
    history: {
      title: 'Start with your first project',
      description: 'Recorded activity for this space will appear here.',
      action: 'Explore projects',
    },
    noResults: 'No results',
    noResultsDescription: 'No activity matches this filter.',
    clearFilter: 'Clear filter',
    unavailable: 'Your activity history is temporarily unavailable.',
  },
  nl: {
    cart: {
      title: 'Je winkelmandje is leeg',
      description: 'Ontdek de geschenksets en producten van onze partners.',
      action: 'Bekijk de winkel',
    },
    history: {
      title: 'Steun je eerste project',
      description: 'Opgeslagen activiteiten voor deze ruimte verschijnen hier.',
      action: 'Ontdek de projecten',
    },
    noResults: 'Geen resultaten',
    noResultsDescription: 'Geen activiteit komt overeen met deze filter.',
    clearFilter: 'Filter wissen',
    unavailable: 'Je overzicht is tijdelijk niet beschikbaar.',
  },
} as const

export function supportEmptyCopy(locale: string) {
  return locale === 'en' || locale === 'nl' ? copy[locale] : copy.fr
}

export function SupportEmptyState({ kind, locale }: { kind: 'cart' | 'history'; locale: string }) {
  const { title, description, action } = supportEmptyCopy(locale)[kind]
  const Heading = kind === 'cart' ? 'h1' : 'h2'

  return (
    <section className="mx-auto flex w-full max-w-[31rem] flex-col items-center rounded-3xl border border-border bg-card px-5 py-6 text-center text-card-foreground sm:p-8">
      <EmptyArt kind={kind === 'cart' ? 'panier' : 'historique'} />
      <Heading className="mt-1 text-balance text-xl font-black tracking-tight">{title}</Heading>
      <p className="mt-2 max-w-[36ch] text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>
      <Link
        href={kind === 'cart' ? '/products' : '/projects'}
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-center text-sm font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {action}
      </Link>
    </section>
  )
}
