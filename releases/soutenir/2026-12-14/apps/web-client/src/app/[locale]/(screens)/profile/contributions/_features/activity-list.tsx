'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { SupportEmptyState, supportEmptyCopy } from '@/components/lisiaro/support-empty-state'
import { Leaf } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { formatDate } from '@/lib/utils'
import { HistoryThumbnail } from './history-thumbnail'
import { historyProjectThumbnail } from './history-thumbnail-source'
import { HistorySupportLink, useRestoreSupportFilter } from './history-support-link'
import { ActivityFilter } from './activity-filter'
import {
  adaptNormalizedSupportToProducerSupport,
  adaptNormalizedContributionToViewModel,
  type ProducerSupportViewModel,
} from '@/lib/mappers/producer-support-adapters'

type SupportProject = {
  name_default: string | null
  slug: string | null
  status: string | null
  cover_image_url?: string | null
}

type NormalizedSupport = {
  id: string
  amount_eur: number
  amount_points: number
  status: string
  created_at: string
  project: SupportProject | null
  type: 'support'
}

type NormalizedContribution = {
  id: string
  amount_eur: number
  amount_points: number
  status: string
  created_at: string
  project: SupportProject | null
  type: 'contribution'
}

type NormalizedOrder = {
  id: string
  amount_eur: number
  amount_points: number
  status: string
  created_at: string
  product: {
    name_default: string | null
    slug: string | null
    cover_image_url?: string | null
  } | null
  type: 'order'
}

type UnifiedActivity = NormalizedSupport | NormalizedContribution | NormalizedOrder

const STATUS_LABELS: Record<string, string> = {
  active: 'Actif',
  completed: 'Terminé',
  pending: 'En attente',
  delivered: 'Livré',
  processing: 'En cours',
  paid: 'Payé',
  simulated: 'Simulé',
}

const getStatusBadgeClass = (status: string): string => {
  switch (status) {
    case 'active':
    case 'paid':
    case 'delivered':
    case 'completed':
      return 'rounded-md border border-lime-400/20 bg-lime-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-lime-400'
    case 'processing':
    case 'pending':
      return 'rounded-md border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-400'
    default:
      return 'rounded-md border border-border bg-muted px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gray-400'
  }
}

const formatEuros = (value: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

type FilterType = 'all' | 'support' | 'contribution' | 'order'

type ActivityListProps = {
  userSupports: NormalizedSupport[]
  userDonations: NormalizedContribution[]
  userOrders: NormalizedOrder[]
  demo: boolean
  supportTrial?: boolean
  supportDetail?: boolean
  historyAvailable: boolean
  activityUnavailable?: boolean
}

export function ActivityList({ userSupports, userDonations, userOrders, demo, supportTrial, supportDetail, historyAvailable, activityUnavailable }: ActivityListProps) {
  const [filter, setFilter] = useState<FilterType>('all')
  useRestoreSupportFilter('mobile', setFilter)
  const locale = useLocale()
  const emptyCopy = supportEmptyCopy(locale)
  const demoText = locale==='en' ? {example:'Trial example',simulated:'Simulated',sampleOrder:'Sample order',trialOrder:'Simulated order',intro:'Examples and simulations for this demo profile. No real payment or delivery.'}
    : locale==='nl' ? {example:'Proefvoorbeeld',simulated:'Gesimuleerd',sampleOrder:'Voorbeeldbestelling',trialOrder:'Gesimuleerde bestelling',intro:'Voorbeelden en simulaties voor dit demoprofiel. Geen echte betaling of levering.'}
    : {example:'Exemple d’essai',simulated:'Simulé',sampleOrder:'Exemple de commande',trialOrder:'Commande simulée',intro:'Exemples et simulations de ce profil fictif. Aucun paiement ni envoi réel.'}

  const allActivities: UnifiedActivity[] = [...userSupports, ...userDonations, ...userOrders].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )

  const filteredActivities = allActivities.filter((activity) => {
    if (filter === 'all') return true
    if (filter === 'support') return activity.type === 'support'
    if (filter === 'contribution') return activity.type === 'contribution'
    if (filter === 'order') return activity.type === 'order'
    return true
  })

  // Calculate filtered totals for bento display
  const filteredSupports = filter === 'all' || filter === 'support' ? userSupports : []
  const filteredContributions = filter === 'all' || filter === 'contribution' ? userDonations : []
  const filteredOrders = filter === 'all' || filter === 'order' ? userOrders : []
  const displayContributed = [...filteredSupports, ...filteredContributions].reduce((sum, item) => sum + item.amount_eur, 0)
  const displayPoints = [...filteredSupports, ...filteredContributions, ...filteredOrders].reduce((sum, item) => sum + item.amount_points, 0)
  const displayOrderEuros = filteredOrders.reduce((sum, order) => sum + order.amount_eur, 0)

  // Determine bento labels based on filter
  const leftLabel = filter === 'order' ? 'Total Achat' : 'Total Soutiens'
  const leftValue = filter === 'order' ? (displayOrderEuros > 0 ? displayOrderEuros : displayPoints) : displayContributed
  const leftUnit = filter === 'order' ? (displayOrderEuros > 0 ? '€' : 'Crédits Impact') : '€'
  const rightLabel = filter === 'order' ? 'Crédits échangés' : filter === 'all' ? 'Crédits liés aux opérations' : 'Crédits reçus'
  const rightValue = filter === 'support' ? userSupports.reduce((sum, s) => sum + s.amount_points, 0) : displayPoints

  return (
    <div className="mx-auto w-full max-w-5xl" data-lz-history-trial-mobile={supportTrial || undefined}>
      {/* 1. HERO - Titre de la page */}
      <div className="relative z-10 px-4 pt-24 pb-6">
        <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground hyphens-none text-balance leading-[1.1]">
          {supportTrial ? (locale === 'en' ? 'Activity history' : locale === 'nl' ? 'Activiteitsoverzicht' : 'Historique') : 'Historique du compte'}
        </h1>
        <p className="text-sm text-muted-foreground text-pretty leading-[1.6]">
          {demo ? demoText.intro : 'Tes soutiens, contributions et échanges de crédits.'}
        </p>
        {historyAvailable && <a href="/fr/mon-suivi-demo" className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">Retrouver mes simulations dans Mon suivi <span aria-hidden="true">→</span></a>}
      </div>

      {/* 2. DASHBOARD GLOBAL - Carte Hero Unifiée */}
      {!demo && <div className="relative z-10 mx-4 mb-6 overflow-x-hidden rounded-3xl border border-border bg-card p-5 flex justify-between items-center gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{leftLabel}</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-foreground tracking-tighter leading-none">{formatEuros(leftValue)}</span>
            <span className="text-base font-bold text-muted-foreground">{leftUnit}</span>
          </div>
        </div>
        <div className="w-px h-12 bg-muted"></div>
        <div className="flex flex-col gap-1 text-right min-w-0">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{rightLabel}</span>
          <div className="flex items-baseline gap-1.5 justify-end">
            <span className="text-3xl font-black text-foreground tracking-tighter leading-none">{formatEuros(rightValue)}</span>
          </div>
        </div>
      </div>}

      {/* 3. SÉLECTEUR DE FILTRE */}
      {allActivities.length > 0 && <ActivityFilter currentFilter={filter} onFilterChange={setFilter} orderLabel={demo?(locale==='en'?'Orders':locale==='nl'?'Bestellingen':'Commandes'):undefined} />}

      {/* 4. LISTE DES ACTIVITÉS UNIFIÉES */}
      {filteredActivities.length > 0 ? (
        <div className="relative z-10 flex flex-col gap-3 px-4 lz-h-mobile-list">
          {filteredActivities.map((activity) => {
            if (activity.type === 'support') {
              const supportItem = activity
              const support = adaptNormalizedSupportToProducerSupport(supportItem)
              const statusLabel = demo ? (supportItem.status==='simulated' ? demoText.simulated : demoText.example) : support.statusLabel

              const content = (
                <HistorySupportLink
                  className="lz-h-mobile-row group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-white/[0.03]"
                  supportId={supportItem.id} surface="mobile" filter={filter} enabled={supportDetail ?? false}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    {supportTrial ? <HistoryThumbnail kind="support" src={historyProjectThumbnail(supportItem.project)} /> : support.project.coverImageUrl ? (
                      <img
                        src={support.project.coverImageUrl}
                        alt={support.project.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-border bg-background object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-lime-400/20 bg-lime-400/10">
                        <Leaf className="h-5 w-5 text-lime-400" />
                      </div>
                    )}
                    <div className="flex flex-col justify-center flex-1 min-w-0">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-lime-400/80 mb-0.5">
                        {supportTrial ? (locale === 'en' ? 'Support' : locale === 'nl' ? 'Steun' : 'Soutien') : support.contributionTypeLabel}
                      </span>
                      <h3 className="text-sm font-bold text-foreground truncate leading-snug mb-0.5 lz-h-mobile-name">
                        {support.project.name}
                      </h3>
                      <span className="text-xs text-gray-500 lz-h-mobile-date">
                        {formatDate(support.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5 ml-2">
                    <span className="text-sm font-black tracking-tight text-foreground">
                      {formatEuros(support.amountEuros)} €
                    </span>
                    <span className={supportTrial ? 'lz-h-status' : getStatusBadgeClass(demo ? 'simulated' : support.status)} data-simulated={supportTrial && supportItem.status === 'simulated' || undefined}>
                      {statusLabel}
                    </span>
                  </div>
                </HistorySupportLink>
              )

              return <div key={supportItem.id}>{content}</div>
            } else if (activity.type === 'contribution') {
              const donation = activity
              // [R6] Adapter vers view-model donation pour affichage moderne
              const donationVM = adaptNormalizedContributionToViewModel(donation)
              const statusLabel = demo ? (donation.status==='simulated' ? demoText.simulated : demoText.example) : donationVM.statusLabel

              const content = (
                <Link
                  className="lz-h-mobile-row group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-white/[0.03]"
                  href={`/transactions/${donationVM.id}?type=donation`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    {supportTrial ? <HistoryThumbnail kind="contribution" src={historyProjectThumbnail(donation.project)} /> : donationVM.project.coverImageUrl ? (
                      <img
                        src={donationVM.project.coverImageUrl}
                        alt={donationVM.project.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-border bg-background object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-lime-400/20 bg-lime-400/10">
                        <Leaf className="h-5 w-5 text-lime-400" />
                      </div>
                    )}
                    <div className="flex flex-col justify-center flex-1 min-w-0">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-lime-400/80 mb-0.5">
                        {supportTrial ? (locale === 'en' ? 'Contribution' : locale === 'nl' ? 'Bijdrage' : 'Contribution') : donationVM.contributionTypeLabel}
                      </span>
                      <h3 className="text-sm font-bold text-foreground truncate leading-snug mb-0.5 lz-h-mobile-name">
                        {donationVM.project.name}
                      </h3>
                      <span className="text-xs text-gray-500 lz-h-mobile-date">
                        {formatDate(donationVM.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5 ml-2">
                    <span className="text-sm font-black tracking-tight text-foreground">
                      {formatEuros(donationVM.amountEuros)} €
                    </span>
                    <span className={getStatusBadgeClass(demo ? 'simulated' : donationVM.status)}>
                      {statusLabel}
                    </span>
                  </div>
                </Link>
              )

              return <div key={donation.id}>{content}</div>
            } else {
              const order = activity as NormalizedOrder
              const product = order.product
              const statusLabel = demo ? (order.status==='simulated' ? demoText.simulated : demoText.example) : STATUS_LABELS[order.status] || order.status
              const paidInEuros = order.amount_eur > 0

              const content = (
                <Link
                  className="lz-h-mobile-row group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-white/[0.03]"
                  href={`/transactions/${order.id}?type=order`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    {supportTrial ? <HistoryThumbnail kind="order" src={product?.cover_image_url} /> : product?.cover_image_url ? (
                      <img
                        src={product.cover_image_url}
                        alt={product.name_default || 'Produit'}
                        className="h-12 w-12 shrink-0 rounded-xl border border-border bg-background object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                        <Leaf className="h-5 w-5 text-gray-500" />
                      </div>
                    )}
                    <div className="flex flex-col justify-center flex-1 min-w-0">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500 mb-0.5">
                        {supportTrial ? (locale === 'en' ? 'Order' : locale === 'nl' ? 'Bestelling' : 'Commande') : order.status === 'simulated' ? demoText.trialOrder : demo ? demoText.sampleOrder : 'Échange de crédits'}
                      </span>
                      <h3 className="text-sm font-bold text-foreground truncate leading-snug mb-0.5 lz-h-mobile-name">
                        {product?.name_default || 'Produit'}
                      </h3>
                      <span className="text-xs text-gray-500 lz-h-mobile-date">
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5 ml-2">
                    <span className="text-sm font-black tracking-tight text-foreground">
                      {paidInEuros ? `${formatEuros(order.amount_eur)} €` : `${formatEuros(order.amount_points)} crédits`}
                    </span>
                    <span className={supportTrial ? 'lz-h-status' : getStatusBadgeClass(demo ? 'simulated' : order.status)} data-simulated={supportTrial && order.status === 'simulated' || undefined}>
                      {statusLabel}
                    </span>
                  </div>
                </Link>
              )

              return <div key={order.id}>{content}</div>
            }
          })}
        </div>
      ) : activityUnavailable ? (
        <p role="status" className="mx-4 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          {emptyCopy.unavailable}
        </p>
      ) : filter === 'all' && allActivities.length === 0 ? (
        <div className="px-4 pb-8">
          <SupportEmptyState kind="history" locale={locale} />
        </div>
      ) : (
        <div className="mx-4 rounded-xl border border-border bg-card p-4 text-sm">
          <p role="status" className="font-semibold text-foreground">{emptyCopy.noResults}</p>
          <p className="mt-1 text-muted-foreground">{emptyCopy.noResultsDescription}</p>
          <button type="button" className="mt-2 min-h-11 font-semibold text-foreground underline underline-offset-4" onClick={() => setFilter('all')}>
            {emptyCopy.clearFilter}
          </button>
        </div>
      )}
    </div>
  )
}
