import type { ReactNode } from 'react'
import { EmptyArt, type EmptyArtKind } from './empty-art'
import { Link } from '@/i18n/navigation'

const words = {
  fr: {
    benefits: 'Aucun avantage disponible pour le moment',
    benefitsDescription: 'Les remises et expériences apparaîtront ici lorsqu’elles seront proposées.',
    benefitsFilter: 'Aucun avantage dans cette sélection',
    allBenefits: 'Voir tous les avantages',
    projects: 'Découvrir les projets',
    shop: 'Explorer la boutique',
    address: 'Aucune adresse enregistrée',
    addressDescription: 'Ajoute une adresse pour la retrouver lors d’une commande.',
    addAddress: 'Ajouter une adresse',
    noMap: 'Aucun projet n’apparaît sur cette carte',
    mapDescription: 'La liste peut inclure des projets sans localisation publiée.',
    backToProjects: 'Revenir à la liste',
    unavailable: 'Ce contenu est temporairement indisponible.',
  },
  en: {
    benefits: 'No benefits available yet',
    benefitsDescription: 'Partner discounts and experiences will appear here when available.',
    benefitsFilter: 'No benefits in this selection',
    allBenefits: 'See all benefits',
    projects: 'Explore projects',
    shop: 'Explore the shop',
    address: 'No saved addresses',
    addressDescription: 'Add an address to use it again at checkout.',
    addAddress: 'Add an address',
    noMap: 'No projects to show on this map',
    mapDescription: 'The list may include projects without a published location.',
    backToProjects: 'Back to the list',
    unavailable: 'This content is temporarily unavailable.',
  },
  nl: {
    benefits: 'Nog geen voordelen beschikbaar',
    benefitsDescription: 'Kortingen en ervaringen verschijnen hier zodra ze beschikbaar zijn.',
    benefitsFilter: 'Geen voordelen in deze selectie',
    allBenefits: 'Bekijk alle voordelen',
    projects: 'Ontdek de projecten',
    shop: 'Bekijk de winkel',
    address: 'Geen opgeslagen adressen',
    addressDescription: 'Voeg een adres toe om het later bij je bestelling te gebruiken.',
    addAddress: 'Adres toevoegen',
    noMap: 'Geen projecten op deze kaart',
    mapDescription: 'De lijst kan projecten zonder gepubliceerde locatie bevatten.',
    backToProjects: 'Terug naar de lijst',
    unavailable: 'Deze inhoud is tijdelijk niet beschikbaar.',
  },
} as const

export function illustratedEmptyCopy(locale: string) {
  return words[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

export const emptyActionClass =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-bold text-foreground underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export function EmptyStateLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={emptyActionClass}>{children}</Link>
}

export function IllustratedEmptyState({
  art, title, description, children, compact = false, heading: Heading = 'h2',
}: {
  art: EmptyArtKind
  title: string
  description?: string
  children?: ReactNode
  compact?: boolean
  heading?: 'h2' | 'h3' | 'p'
}) {
  return (
    <div data-lisiaro-empty-state={art} className={compact
      ? 'flex min-w-0 flex-col items-center rounded-2xl border border-border bg-card px-4 py-4 text-center text-card-foreground sm:flex-row sm:gap-4 sm:text-left'
      : 'flex min-w-0 flex-col items-center rounded-3xl border border-border bg-card px-5 py-5 text-center text-card-foreground sm:p-7'}>
      <div className={compact ? 'mb-2 w-20 shrink-0 sm:mb-0' : undefined}>
        <EmptyArt kind={art} compact={compact} />
      </div>
      <div className="min-w-0">
        <Heading className="text-balance text-base font-bold tracking-tight sm:text-lg">{title}</Heading>
        {description && <p className="mx-auto mt-1 max-w-[48ch] text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  )
}
