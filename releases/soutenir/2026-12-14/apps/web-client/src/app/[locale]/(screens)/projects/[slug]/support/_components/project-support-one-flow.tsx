'use client'

import { PendingMark } from '@/components/lisiaro/loading-states'
import { SupportRewardVisual, hasSupportRewardVisual } from '@/components/lisiaro/support-reward-visual'
import { useStripeSandboxCheckout } from '@/lib/lisiaro/stripe-sandbox-client'
import { verifySupportWindow } from '@/app/[locale]/(screens)/projects/_actions/verify-support-window'
import { useFlowStepFocus } from '@/hooks/use-flow-step-focus'

import { support } from '@make-the-change/core'
import {
  Button,
  Card,
  CardContent,
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
  Input,
} from '@make-the-change/core/ui'
import { Activity, ArrowLeft, Bug, Camera, CheckCircle2, ChevronRight, Cloud, Droplet, Droplets, Fish, Flower2, Gift, Grid3X3, Leaf, Lock, Mail, MapPin, TreePine, Waves } from 'lucide-react'
import { DesktopCheckoutHeader } from '../../_components/shared/desktop-checkout-header'
import { MobileSheet } from '../../_components/shared/mobile-sheet'
import { motion } from 'framer-motion'
import { useLocale, useTranslations } from 'next-intl'
import { parseProducerSupportAmount } from '../../_utils/producer-support-amount'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { useHaptic } from '@/hooks/use-haptic'
import { cn } from '@/lib/utils'
import { ProjectImpactCalculator } from '@/app/[locale]/(screens)/projects/[slug]/_components/shared/impact-calculator'
import { getProjectImpactMetrics } from '@/app/[locale]/(screens)/projects/[slug]/_utils/project-impact-metrics'
import { buildProjectImpactItems } from '@/app/[locale]/(screens)/projects/[slug]/_utils/build-project-impact-items'
import type { ProjectImpactItem, ImpactIconKey } from '@/app/[locale]/(screens)/projects/[slug]/_utils/build-project-impact-items'
import { getMockSpeciesContextClient } from '@/lib/mock/mock-biodex'
import { isMockDataSource } from '@/lib/mock/data-source'
import { DemoCheckoutNotice, DemoCheckoutSuccess } from '@/app/[locale]/(screens)/projects/[slug]/_components/shared/demo-checkout-notice'
import { BottomActionBar } from '@/app/[locale]/_components/bottom-action-bar'
import { formatAmountPlain, formatAmountNumber } from '@/lib/formatters'
import type { ProjectImpact, ProjectSpecies, SupportRewardTier } from '@/app/[locale]/(screens)/projects/_types/project'
import { sanitizeImageUrl } from '@/lib/image-url'
import { makeProjectGlowRgba } from '@/app/[locale]/(screens)/projects/[slug]/_utils/project-glow'
import { FixedStripeTestOption } from '../../_components/fixed-stripe-test-option'
import { PaymentBreakdown } from '@/app/[locale]/(screens)/projects/[slug]/_components/shared/payment-breakdown'
import { claimGuestSupport } from '@/app/[locale]/(screens)/projects/_actions/claim'
import {
  getSupportCheckoutSummary,
  getSupportTierById,
  type SupportCheckoutSummary,
} from '@/app/[locale]/(screens)/projects/[slug]/_utils/support-reward-selection'

const SPECIES_THUMBNAILS: Record<string, string> = {
  'species-abeille-noire': '/images/species-thumbnails/abeille-noire.png',
  'species-indri': '/images/species-thumbnails/indri.png',
  'species-sifaka-diademe': '/images/species-thumbnails/sifaka-diademe.png',
  'species-vari-noir-blanc': '/images/species-thumbnails/vari-noir-blanc.png',
  'species-cameleon-parson': '/images/species-thumbnails/cameleon-parson.png',
  'species-cameleon-panthere': '/images/species-thumbnails/cameleon-panthere.png',
  'species-charancon-girafe': '/images/species-thumbnails/charancon-girafe.png',
  'species-grenouille-tomate': '/images/species-thumbnails/grenouille-tomate.png',
  'species-martin-chasseur-pygme': '/images/species-thumbnails/martin-chasseur-pygmee.png',
  'species-coua-bleu': '/images/species-thumbnails/coua-bleu.png',
  'species-gecko-diurne': '/images/species-thumbnails/gecko-diurne.png',
  'species-chouette-cheveche': '/images/species-thumbnails/chouette-cheveche.png',
  'species-liotrigona-bitika': '/images/species-thumbnails/liotrigona-bitika.png',
  'species-coccinelle-7-points': '/images/species-thumbnails/coccinelle-a-7-points.png',
  'species-olivier': '/images/species-thumbnails/olivier.png',
  'species-bourdon-terrestre': '/images/species-thumbnails/bourdon-terrestre.png',
  'species-osmie-rousse': '/images/species-thumbnails/osmie-rousse.png',
  'species-megachile': '/images/species-thumbnails/megachile.png',
  'species-syrphe-ceinture': '/images/species-thumbnails/syrphe-ceinture.png',
  'species-papillon-citron': '/images/species-thumbnails/papillon-citron.png',
  'species-paon-du-jour': '/images/species-thumbnails/paon-du-jour.png',
  'species-herisson-europeen': '/images/species-thumbnails/herisson-europeen.png',
  'species-huppe-fascie': '/images/species-thumbnails/huppe-fasciee.png',
  'species-apis-ligustica': '/images/species-thumbnails/abeille-mellifere-italienne.png',
  'species-acropora-corail-cerf': '/images/species-thumbnails/acropora-corail-cerf.png',
  'species-poisson-clown': '/images/species-thumbnails/poisson-clown.png',
  'species-demoiselle-bleue': '/images/species-thumbnails/demoiselle-bleue.png',
  'species-poisson-papillon': '/images/species-thumbnails/poisson-papillon.png',
  'species-hippocampe': '/images/species-thumbnails/hippocampe.png',
  'species-tortue-verte': '/images/species-thumbnails/tortue-verte.png',
  'species-coraux-tropicaux': '/images/species-thumbnails/coraux-tropicaux.png',
}

type FlowStep = 'impact' | 'payment' | 'success'
type LootPhase = 'tension' | 'flash' | 'euphoria' | 'resolved'
type SheetKind = 'rewards' | 'tracking' | 'impact' | null

const IMPACT_ICON_MAP: Record<ImpactIconKey, React.ComponentType<{ className?: string }>> = {
  bees:     Bug,
  honey:    Droplets,
  flowers:  Flower2,
  co2:      Cloud,
  tree:     TreePine,
  oil:      Droplet,
  coral:    Waves,
  area:     Grid3X3,
  fish:     Fish,
  survival: Activity,
  hives:    Bug,
}
const FLOW_STEPS: FlowStep[] = ['impact', 'payment', 'success']
const QUICK_AMOUNTS = [20, 50, 100]
const REWARD_PREVIEW_IMAGE = '/images/dioramas/transparent/abeille-noire.png' // Image générique de fallback
const EMPTY_SUPPORT_REWARD_TIERS: SupportRewardTier[] = []
type ProjectSupportOneFlowProps = {
  project: {
    id: string
    slug: string
    name: string
    type: support.SupportType
    coverImage?: string | null
    currentFunding?: number | null
    targetBudget?: number | null
    expectedImpact?: ProjectImpact | null
    supportRewardTiers?: SupportRewardTier[] | null
  }
  presentation?: 'modal' | 'page'
  fixedStripeTestHref?: string
  isAuthenticated: boolean
  initialAmount?: number
  initialTierId?: string | null
  discoveredSpeciesId?: string | null
  species?: ProjectSpecies[]
}

function NextStepLine({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  body: string
}) {
  return (
    <div className="flex items-start gap-3 border-b border-white/[0.06] py-3.5 last:border-0">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.055] text-lime-300">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-black leading-tight text-white">{title}</p>
        <p className="mt-1 text-[11.5px] leading-snug text-white/48">{body}</p>
      </div>
    </div>
  )
}


function AfterSupportBlock({
  summary,
  selectedTier,
  rewardVisual,
  species,
  onOpenRewards,
  onOpenTracking,
}: {
  summary: SupportCheckoutSummary
  selectedTier: SupportRewardTier | null
  rewardVisual: React.ReactNode
  species: ProjectSpecies[]
  onOpenRewards: () => void
  onOpenTracking: () => void
}) {
  const keyCount = species.filter((sp) => isKeyRole(sp.role)).length
  const assocCount = species.length - keyCount
  const speciesSubtitle =
    species.length === 0
      ? null
      : keyCount === 1 && assocCount === 0
        ? '1 espèce clé'
        : keyCount === 1
          ? `1 espèce clé · ${assocCount} associée${assocCount > 1 ? 's' : ''}`
          : keyCount > 1
            ? `${keyCount} espèces clés${assocCount > 0 ? ` · ${assocCount} associée${assocCount > 1 ? 's' : ''}` : ''}`
            : `${species.length} espèce${species.length > 1 ? 's' : ''} liée${species.length > 1 ? 's' : ''}`

  const visibleSpecies = species.slice(0, 2)
  const remainingSpecies = Math.max(species.length - visibleSpecies.length, 0)

  return (
    <div>
      <p className="mb-3 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
        Après votre soutien
      </p>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045]">
        <button
          type="button"
          onClick={onOpenRewards}
          className="flex w-full items-center gap-3 border-b border-white/[0.06] px-4 py-3.5 text-left active:bg-white/[0.03]"
        >
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-amber-300/16 bg-amber-300/10 text-amber-300">
            <Gift className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black text-white">{isMockDataSource ? 'Aucun avantage activé pendant l’essai.' : summary.unlockedAdvantageLabel}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-white/40">
              {isMockDataSource ? 'Le support simulé ne change pas votre compte.' : 'Avantage partenaire débloqué, sans valeur de paiement.'}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-white/25" />
        </button>
        {selectedTier?.rewardLabel ? (
          <button
            type="button"
            onClick={onOpenRewards}
            className="flex w-full items-center gap-3 border-b border-white/[0.06] px-4 py-3.5 text-left active:bg-white/[0.03]"
          >
            {rewardVisual}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-black text-white">{summary.rewardStatusLabel}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-white/40">
                {summary.rewardLabel ?? `${selectedTier.rewardLabel} laisse 100 % au projet.`}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/25" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onOpenTracking}
          className={cn(
            'flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-white/[0.03]',
            species.length > 0 ? 'border-b border-white/[0.06]' : '',
          )}
        >
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.055] text-lime-300">
            <Camera className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black text-white">Suivi du projet</p>
            <p className="mt-0.5 text-[11px] leading-snug text-white/40">
              Photos, étapes et évolution du terrain dans le temps.
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-white/25" />
        </button>
        {species.length > 0 ? (
          <button
            type="button"
            onClick={onOpenRewards}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-white/[0.03]"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.055] text-lime-300">
              <Leaf className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-black text-white">Espèces liées au projet</p>
              {speciesSubtitle ? (
                <p className="mt-0.5 text-[11px] leading-snug text-white/40">{speciesSubtitle}</p>
              ) : null}
            </div>
            <div className="mr-1 flex shrink-0 -space-x-1.5">
              {visibleSpecies.map((sp) => {
                const imageUrl = SPECIES_THUMBNAILS[sp.id] ?? sanitizeImageUrl(sp.icon)
                return (
                  <div
                    key={sp.id}
                    className="h-6 w-6 overflow-hidden rounded-lg border-2 border-[#0B0F15] bg-white/[0.06]"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={sp.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full" />
                    )}
                  </div>
                )
              })}
              {remainingSpecies > 0 ? (
                <div className="grid h-6 w-6 place-items-center rounded-lg border border-[#08080F] bg-white/[0.06] text-[8px] font-black text-white/40">
                  +{remainingSpecies}
                </div>
              ) : null}
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/25" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

function IncludedSummary({
  summary,
  selectedTier,
  rewardVisual,
  species,
  onOpen,
}: {
  summary: SupportCheckoutSummary
  selectedTier: SupportRewardTier | null
  rewardVisual: React.ReactNode
  species: ProjectSpecies[]
  onOpen: () => void
}) {
  return (
    <div>
      <p className="mb-3.5 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
        Après votre soutien
      </p>
      <div className="space-y-3.5">
        <div className="flex items-start gap-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-amber-300/16 bg-amber-300/10 text-amber-300">
            <Gift className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black text-white">{isMockDataSource ? 'Aucun avantage activé pendant l’essai.' : summary.unlockedAdvantageLabel}</p>
            <p className="text-[11px] leading-snug text-white/40">Avantage partenaire rattache a ce soutien.</p>
          </div>
        </div>
        {selectedTier?.rewardLabel ? (
          <div className="flex items-start gap-3">
            {rewardVisual}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-black text-white">{summary.rewardStatusLabel}</p>
              <p className="text-[11px] leading-snug text-white/40">
                {summary.rewardLabel ?? 'Vous renoncez a la contrepartie pour laisser plus au projet.'}
              </p>
            </div>
          </div>
        ) : null}
        <div className="flex items-start gap-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/[0.055] text-lime-300">
            <Camera className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black text-white">Suivi du projet inclus</p>
            <p className="text-[11px] leading-snug text-white/40">Photos, étapes et évolution du terrain.</p>
          </div>
        </div>
        {species.length > 0 ? (
          <div className="flex items-start gap-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/[0.055] text-lime-300">
              <Leaf className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-black text-white">
                {species.length === 1
                  ? (species[0]?.name ?? 'Espèce liée')
                  : `${species.length} espèces liées au projet`}
              </p>
              <p className="text-[11px] leading-snug text-white/40">BioDex débloquable après votre soutien.</p>
            </div>
          </div>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="mt-4 flex items-center gap-1 text-[12px] font-black text-white/35 active:text-white/55"
      >
        Comprendre ce qui est inclus
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

function RewardsSheet({
  isOpen,
  onClose,
  summary,
  selectedTier,
  rewardVisual,
  species,
  amount,
}: {
  isOpen: boolean
  onClose: () => void
  summary: SupportCheckoutSummary
  selectedTier: SupportRewardTier | null
  rewardVisual: React.ReactNode
  species: ProjectSpecies[]
  amount: number
}) {
  const primary = species.find((sp) => isKeyRole(sp.role)) ?? species[0]

  return (
    <MobileSheet isOpen={isOpen} onClose={onClose} title="Avantages et contrepartie" desktop="side">
      <p className="mt-1 text-sm leading-relaxed text-white/50">
        {isMockDataSource ? 'Vous essayez un soutien de '+amount+' €. Aucun avantage n’est activé pendant l’essai.' : 'Votre soutien de '+amount+' € reste rattaché à ce projet. Il peut débloquer un avantage partenaire et, selon le palier choisi, une contrepartie optionnelle.'}
      </p>

      {/* Avantage partenaire */}
      <div className="mt-5">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/25">
          {isMockDataSource ? 'Avantage simulé' : 'Avantage débloqué'}
        </p>
        <div className="mt-2 flex items-center gap-2.5">
          <Gift className="h-5 w-5 text-amber-300" />
          <p className="text-[15px] font-black text-white">{isMockDataSource ? 'Aucun avantage activé pendant l’essai.' : summary.unlockedAdvantageLabel}</p>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-white/50">
          Il s&apos;agit d&apos;un avantage de fidélité ou partenaire, pas d&apos;une monnaie, pas d&apos;un solde de paiement et pas d&apos;un droit échangeable contre de l&apos;argent.
        </p>
      </div>

      {selectedTier?.rewardLabel ? (
        <div className="mt-5">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/25">
            Contrepartie
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            {rewardVisual}
            <p className="text-[15px] font-black text-white">{summary.rewardStatusLabel}</p>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-white/50">
            {summary.rewardLabel ?? 'Vous renoncez à la contrepartie : la valeur reste affectée au projet.'}
          </p>
          {selectedTier.requiresShipping ? (
            <p className="mt-2 text-xs leading-relaxed text-white/35">
              Une adresse de livraison est demandée uniquement si vous recevez cette contrepartie.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* BioDex */}
      {species.length > 0 ? (
        <div className="mt-5">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/25">
            BioDex lié
          </p>
          <div>
            {species.map((sp) => {
              const imageUrl = SPECIES_THUMBNAILS[sp.id] ?? sanitizeImageUrl(sp.icon)
              const isKey = isKeyRole(sp.role)
              return (
                <div
                  key={sp.id}
                  className="flex items-center gap-3 border-b border-white/[0.06] py-3 last:border-0"
                >
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-white/[0.05]">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={sp.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white">{sp.name}</p>
                    {sp.scientificName ? (
                      <p className="mt-0.5 text-[11px] italic text-white/30">{sp.scientificName}</p>
                    ) : null}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wide ${
                      isKey
                        ? 'bg-lime-300/15 text-lime-300/80'
                        : 'bg-white/[0.06] text-white/35'
                    }`}
                  >
                    {isKey ? 'Révélée' : 'Liée'}
                  </span>
                </div>
              )
            })}
          </div>
          {species.length > 1 && primary ? (
            <p className="mt-2 text-xs leading-relaxed text-white/35">
              {primary.name} est révélée maintenant. Les autres restent liées au projet.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* À ne pas confondre */}
      <div className="mt-5">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/25">
          À ne pas confondre
        </p>
        <p className="mt-2 text-sm leading-relaxed text-white/50">
          Les avantages débloqués ne sont pas un cashback, pas un rendement financier, pas une part de projet et pas un moyen de paiement. Les produits partenaires restent vendus séparément.
        </p>
      </div>

      <p className="mt-5 pb-2 text-xs leading-relaxed text-white/30">
        Pas de rendement financier. Ce reçu de contribution n&apos;est pas un reçu fiscal déductible.
      </p>
    </MobileSheet>
  )
}

function TrackingSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (isMockDataSource) return (
    <MobileSheet isOpen={isOpen} onClose={onClose} title="Suivi du projet" desktop="center">
      <p className="mt-1 text-sm text-white/70">Les nouvelles du terrain restent accessibles depuis la fiche du projet. Cet essai ne déclenche aucun paiement ni enregistrement de soutien.</p>
    </MobileSheet>
  )
  const steps = [
    {
      title: 'Votre soutien est enregistré',
      body: 'Il est rattaché au projet, au montant choisi et au producteur.',
    },
    {
      title: 'Le partenaire agit sur le terrain',
      body: "Le soutien contribue à l'équipement, au suivi ou à la valorisation de la filière.",
    },
    {
      title: "Vous suivez l'évolution",
      body: 'Photos, mises à jour ou données peuvent enrichir votre trace dans le temps.',
    },
  ]

  return (
    <MobileSheet isOpen={isOpen} onClose={onClose} title="Suivi du soutien" desktop="center">
      <p className="mt-1 text-sm text-white/50">Ce qui se passe après votre paiement.</p>

      <div className="mt-4">
        {steps.map((s, i) => {
          const isLast = i === steps.length - 1
          return (
            <div key={s.title} className="relative grid grid-cols-[32px_1fr] gap-3 py-4">
              {!isLast ? (
                <div className="absolute left-[15px] top-[52px] h-[calc(100%-20px)] w-px bg-white/[0.08]" />
              ) : null}
              <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[11px] font-black text-white/50">
                {i + 1}
              </div>
              <div>
                <p className="text-sm font-black text-white">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/50">{s.body}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/25">
          Niveau de preuve
        </p>
        <p className="mt-2 text-sm leading-relaxed text-white/50">
          Le suivi documente la relation avec le terrain — photos, étapes, nouvelles partenaires. Il ne constitue pas une preuve d&apos;impact mesuré. Les données vérifiées sont affichées avec leur source et niveau de confiance.
        </p>
      </div>

      <p className="mt-5 pb-2 text-xs leading-relaxed text-white/30">
        Pas de rendement financier. Ce reçu de contribution n&apos;est pas un reçu fiscal déductible.
      </p>
    </MobileSheet>
  )
}

function ImpactSheet({
  isOpen,
  onClose,
  items,
}: {
  isOpen: boolean
  onClose: () => void
  items: ProjectImpactItem[]
}) {
  return (
    <MobileSheet isOpen={isOpen} onClose={onClose} title="Données d'impact" desktop="side">
      <p className="mt-1 text-sm text-white/50">
        Des ordres de grandeur pour comprendre ce que représente le soutien.
      </p>

      <div className="mt-4">
        {items.map((item) => {
          const Icon = IMPACT_ICON_MAP[item.iconKey]
          return (
            <div key={item.id} className="border-b border-white/[0.06] py-4 last:border-0">
              <div className="flex items-start gap-3">
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    item.main
                      ? 'bg-amber-300/10 text-amber-300'
                      : 'bg-white/[0.05] text-white/40'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-white">{item.label}</p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-white/45">{item.meaning}</p>
                  {item.estimate ? (
                    <p className="mt-1 text-[10.5px] text-white/28">{item.estimate}</p>
                  ) : null}
                </div>
                <div className="ml-2 shrink-0 text-right">
                  {item.prefix ? (
                    <p className="text-[8px] font-black uppercase tracking-[0.08em] text-white/28">
                      {item.prefix}
                    </p>
                  ) : null}
                  <p className="text-xl font-black tracking-tight text-white tabular-nums">
                    {item.value}
                    {item.unit ? (
                      <span className="ml-0.5 text-[11px] text-white/42">{item.unit}</span>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 pb-2 text-xs leading-relaxed text-white/25">
        Ces chiffres sont des estimations pédagogiques. Ils ne signifient pas que chaque abeille, fleur ou kg de miel est suivi individuellement.
      </p>
    </MobileSheet>
  )
}

function isKeyRole(role: string | undefined | null): boolean {
  const r = role?.toLowerCase() ?? ''
  return r.includes('cle') || r.includes('clé')
}

// Helpers moved to bottom
export function ProjectSupportOneFlow({
  project,
  presentation = 'page',
  fixedStripeTestHref,
  isAuthenticated,
  initialAmount,
  initialTierId = null,
  discoveredSpeciesId = null,
  species = [],
}: ProjectSupportOneFlowProps) {
  const t = useTranslations('projects.support_page')
  const locale = useLocale()
  const stripe = useStripeSandboxCheckout()
  const stripeEnabled = isMockDataSource && stripe.enabled
  const checkAmountLabel = locale === 'en' ? 'Check the amount' : locale === 'nl' ? 'Controleer het bedrag' : 'Vérifier le montant'
  const invalidAmountMessage = (min: number, max: number) => locale === 'en'
    ? 'Enter a whole amount between '+min+' and '+max+' euros, without decimals.'
    : locale === 'nl' ? 'Vul een heel bedrag van '+min+' tot '+max+' euro in, zonder decimalen.'
      : 'Saisissez un montant entier entre '+min+' et '+max+' €, sans centimes.'
  const router = useRouter()
  const haptic = useHaptic()
  const rules = support.getSupportRules(project.type)

  const [discoveredSpecies, setDiscoveredSpecies] = useState<{ name_default: string; image_url?: string | null } | null>(null)

  useEffect(() => {
    if (discoveredSpeciesId) {
      getMockSpeciesContextClient(discoveredSpeciesId).then((species) => {
        if (species) {
          setDiscoveredSpecies({ name_default: species.name_default, image_url: species.image_url })
        }
      })
    }
  }, [discoveredSpeciesId])

  if (!rules) {
    return (
      <Card className="border bg-background/70 shadow-sm backdrop-blur">
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          Ce projet ne peut pas être soutenu pour le moment.
        </CardContent>
      </Card>
    )
  }

  const min = rules.min_amount
  const max = rules.max_amount
  const supportRewardTiers = project.supportRewardTiers ?? EMPTY_SUPPORT_REWARD_TIERS
  const initialTier = getSupportTierById(supportRewardTiers, initialTierId)
  const defaultAmount = initialTier ? initialTier.amount : clampAmount(initialAmount ?? 50, min, max)

  const [step, setStep] = useState<FlowStep>('impact')
  const [amountEur, setAmountEur] = useState(defaultAmount)
  const [amountInput, setAmountInput] = useState(String(defaultAmount))
  const [showAmountError, setShowAmountError] = useState(false)
  const [selectedTierId, setSelectedTierId] = useState<string | null>(initialTier?.id ?? null)
  const [renounceReward, setRenounceReward] = useState(false)
  const [guestEmail, setGuestEmail] = useState('')
  const [guestEmailError, setGuestEmailError] = useState<string | null>(null)
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    street: '',
    postalCode: '',
    city: '',
    country: 'Belgique',
  })
  const [shippingError, setShippingError] = useState<string | null>(null)
  const [claimSaved, setClaimSaved] = useState(false)
  const [isSendingMagicLink, setIsSendingMagicLink] = useState(false)
  const [phase, setPhase] = useState<LootPhase>('tension')
  const [isProcessing, setIsProcessing] = useState(false)
  const [sheet, setSheet] = useState<SheetKind>(null)
  const amountInputRef = useRef<HTMLInputElement | null>(null)

  const stepIndex = FLOW_STEPS.indexOf(step)
  const flowTrack = useFlowStepFocus(step, { resetDesktopScroll: true })

  const selectedTier = useMemo(
    () => getSupportTierById(supportRewardTiers, selectedTierId),
    [selectedTierId, supportRewardTiers],
  )
  const checkoutSummary = useMemo(
    () => getSupportCheckoutSummary({
      amount: amountEur,
      selectedTier,
      renounceReward,
    }),
    [amountEur, selectedTier, renounceReward],
  )
  const includedRewardVisual = hasSupportRewardVisual(selectedTier) && checkoutSummary.rewardLabel
    ? <SupportRewardVisual slug={project.slug} reward={selectedTier} locale={locale} />
    : null
  const checkoutSpecies: ProjectSpecies[] = []

  const impactItems = useMemo(() => buildProjectImpactItems({
    amount: amountEur,
    projectType: project.type,
    isContributionProject: false,
    donationOptions: null,
    projectImpact: project.expectedImpact ?? null,
  }), [amountEur, project.type, project.expectedImpact])
  const formattedAmount = formatAmountNumber(amountEur)
  const supportMetrics = getProjectImpactMetrics({
    amount: amountEur,
    projectType: project.type,
    projectImpact: project.expectedImpact ?? null,
  })
  const protectedBees = supportMetrics.kind === 'bees' ? formatAmountNumber(supportMetrics.bees) : formatAmountNumber(0)
  const supportImpactLabel =
    supportMetrics.kind === 'bees'
      ? `${protectedBees} abeilles`
      : supportMetrics.kind === 'orchard'
        ? `${formatAmountNumber(supportMetrics.olivesSupported)} oliviers`
        : 'ce projet'

  useEffect(() => {
    if (step !== 'success') return

    setPhase('tension')
    haptic.mediumTap()

    const flashTimerId = window.setTimeout(() => {
      setPhase('flash')
      haptic.trigger([30, 200, 30])
    }, 1300)
    const euphoriaTimerId = window.setTimeout(() => {
      setPhase('euphoria')
      haptic.trigger([60, 50, 80])
    }, 1500)
    const resolvedTimerId = window.setTimeout(() => setPhase('resolved'), 2100)
    const boomTimerId = window.setTimeout(() => {
      haptic.trigger([250])
    }, 1720)

    return () => {
      window.clearTimeout(flashTimerId)
      window.clearTimeout(euphoriaTimerId)
      window.clearTimeout(resolvedTimerId)
      window.clearTimeout(boomTimerId)
    }
  }, [haptic, step])

  useEffect(() => {
    if (step !== 'success' || phase !== 'euphoria') return

    void import('canvas-confetti')
      .then(({ default: confetti }) => {
        confetti({
          particleCount: 40,
          spread: 55,
          origin: { y: 0.62 },
          colors: ['#4ade80', '#86efac', '#a3e635', '#d9f99d', '#bbf7d0'],
          scalar: 0.85,
          gravity: 0.7,
          drift: 0.4,
        })
        window.setTimeout(() => {
          confetti({
            particleCount: 28,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#84cc16', '#16a34a', '#15803d', '#d1fae5', '#6ee7b7'],
            scalar: 0.75,
            gravity: 0.6,
            drift: -0.3,
          })
        }, 340)
      })
      .catch(() => {})
  }, [step, phase])

  useEffect(() => {
    if (presentation !== 'modal') return

    const closeButton = document.querySelector('button[aria-label="Fermer"]') as HTMLButtonElement | null
    if (!closeButton) return

    const shouldShowCloseButton = !(step === 'success' && phase !== 'resolved')
    closeButton.style.opacity = shouldShowCloseButton ? '1' : '0'
    closeButton.style.pointerEvents = shouldShowCloseButton ? 'auto' : 'none'

    return () => {
      closeButton.style.opacity = '1'
      closeButton.style.pointerEvents = 'auto'
    }
  }, [presentation, step, phase])

  useEffect(() => {
    if (selectedTier?.rewardType !== 'physical') {
      setRenounceReward(false)
    }
  }, [selectedTier])

  const selectRewardTier = (tier: SupportRewardTier | null) => {
    setSelectedTierId(tier?.id ?? null)
    setShowAmountError(false)
    setRenounceReward(false)
    if (tier) {
      const nextAmount = tier.amount
      setAmountEur(nextAmount)
      setAmountInput(String(nextAmount))
    }
  }

  const clearRewardTierSelection = () => {
    if (selectedTierId !== null) {
      setSelectedTierId(null)
      setRenounceReward(false)
    }
  }

  const amountValid = selectedTierId !== null || parseProducerSupportAmount(amountInput, min, max) !== null

  const handleAmountInput = (value: string) => {
    clearRewardTierSelection()
    setAmountInput(value)
    const exact = parseProducerSupportAmount(value, min, max)
    setShowAmountError(exact === null && value.trim() !== '')
    if (exact !== null) setAmountEur(exact)
  }

  const goToPayment = () => {
    if (!amountValid) {
      setShowAmountError(true)
      amountInputRef.current?.focus()
      return
    }
    haptic.heartbeat()
    setGuestEmailError(null)
    setShippingError(null)
    setStep('payment')
  }

  const goToSuccess = async () => {
    if (stripeEnabled) {
      const confirmedAmount = selectedTier?.amount ?? parseProducerSupportAmount(amountInput, min, max)
      if (confirmedAmount === null) return
      await stripe.open({
        kind: 'producer',
        slug: project.slug,
        amountCents: confirmedAmount * 100,
        ...(selectedTier ? { selectionId: selectedTier.id } : {}),
      })
      return
    }
    if (isMockDataSource) {
      if (isProcessing) return
      setIsProcessing(true)
      setShippingError(null)
      try {
        if (await verifySupportWindow(project.slug) === 'open') setStep('success')
        else setShippingError('Les soutiens sont fermés ou temporairement indisponibles pour ce projet.')
      } catch {
        setShippingError('Impossible de vérifier si le projet accepte encore des soutiens.')
      } finally { setIsProcessing(false) }
      return
    }
    if (!isValidEmail(guestEmail)) {
      setGuestEmailError('Ajoutez un email valide pour continuer.')
      return
    }
    if (checkoutSummary.requiresShippingAddress) {
      const requiredAddressValues = [
        shippingAddress.name,
        shippingAddress.street,
        shippingAddress.postalCode,
        shippingAddress.city,
        shippingAddress.country,
      ]
      if (requiredAddressValues.some((value) => value.trim().length === 0)) {
        setShippingError('Ajoutez une adresse de livraison complete pour recevoir la contrepartie.')
        return
      }
    }

    setGuestEmailError(null)
    setShippingError(null)
    setIsProcessing(true)
    setTimeout(() => {
      setIsProcessing(false)
      setStep('success')
    }, 1500)
  }

  const submitClaim = async () => {
    if (isMockDataSource) return
    if (!isValidEmail(guestEmail)) {
      return
    }
    setIsSendingMagicLink(true)
    try {
      const res = await claimGuestSupport(guestEmail)
      if (res.success) {
        setClaimSaved(true)
        setTimeout(() => {
          router.replace('/profile/biodex')
        }, 2000)
      } else {
        setGuestEmailError(res.error || "Erreur lors de l'enregistrement.")
      }
    } catch (e) {
      setGuestEmailError("Une erreur est survenue.")
    } finally {
      setIsSendingMagicLink(false)
    }
  }

  const showGuestClaimFooter = !isMockDataSource && step === 'success' && !isAuthenticated && !claimSaved


  const glowRgba = makeProjectGlowRgba(project.type)

  const impactAction = (
    <>
      <p className="mb-3 text-center text-[12px] font-semibold text-white/50">
        Suivi terrain
        <span className="mx-1.5 opacity-40">·</span>
        <span className="font-black text-amber-300">{isMockDataSource ? (locale === 'en' ? 'No benefit activated' : locale === 'nl' ? 'Geen voordeel geactiveerd' : 'Aucun avantage activé') : checkoutSummary.unlockedAdvantageLabel}</span>
      </p>
      <Button
        type="button"
        data-mtc-checkout-primary
        onClick={goToPayment}
        className="w-full h-14 flex items-center justify-center bg-lime-400 text-black font-black text-lg rounded-2xl active:scale-95 transition-transform"
      >
        {amountValid ? `Continuer avec ${formatAmountNumber(amountEur)} €` : checkAmountLabel}
      </Button>
    </>
  )
  const paymentAction = (
    <>
      {stripeEnabled && <p className="mb-2 text-sm text-muted-foreground">{stripe.notice}</p>}
      {stripeEnabled && stripe.error && <p role="alert" className="mb-2 text-sm text-destructive">{stripe.error}</p>}
      <Button
        type="button"
        disabled={isProcessing || (stripeEnabled && stripe.pending)}
        data-mtc-checkout-primary
        onClick={goToSuccess}
        className="w-full h-14 flex items-center justify-center gap-2 bg-lime-400 text-black font-black text-lg rounded-2xl active:scale-95 transition-transform disabled:opacity-75 disabled:active:scale-100"
      >
        {isProcessing || (stripeEnabled && stripe.pending) ? (
          <>
            <PendingMark />
            {stripeEnabled && locale === 'en' ? 'Opening Stripe…' : stripeEnabled && locale === 'nl' ? 'Stripe wordt geopend…' : stripeEnabled ? 'Ouverture de Stripe…' : 'Traitement en cours...'}
          </>
        ) : (
          <>
            <Lock className="h-5 w-5" />
            {stripeEnabled ? stripe.label : isMockDataSource ? `Simuler ${formatAmountNumber(amountEur)} €` : `Payer ${formatAmountNumber(amountEur)} €`}
          </>
        )}
      </Button>
    </>
  )

  return (
    <div data-mtc-wide-flow={presentation} data-mtc-checkout="support" data-mtc-checkout-demo={isMockDataSource || undefined} data-mtc-checkout-stage={step}
      className={cn(
        'relative flex min-h-0 flex-col overflow-x-hidden bg-transparent',
        presentation === 'page'
          ? 'mx-auto w-full max-w-3xl px-4 pb-10 pt-6 md:px-6 md:pt-10'
          : 'h-full w-full',
      )}
    >
      <div data-mtc-checkout-glow className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ backgroundColor: glowRgba(0.10) }}
        />
        <div
          className="absolute -bottom-20 -left-24 h-64 w-64 rounded-full blur-3xl"
          style={{ backgroundColor: glowRgba(0.12) }}
        />
      </div>
      {presentation === 'page' ? (
        <header data-mtc-checkout-page-header className="mb-4 px-1">
          <Button
            variant="ghost"
            onClick={() => router.push(`/projects/${project.slug}`)}
            className="mb-3 h-auto justify-start px-0 py-0 text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:bg-transparent hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('back_to_project')}
          </Button>
          <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            {project.name}
          </h1>
        </header>
      ) : null}

      <DesktopCheckoutHeader projectName={project.name} kind="support" stepIndex={stepIndex} />

      <div data-mtc-checkout-viewport
        className={cn(
          'relative min-h-0 flex-1 overflow-x-hidden',
          'pb-24',
        )}
      >
        {presentation === 'modal' && step === 'payment' ? (
          <button
            type="button"
            onClick={() => setStep('impact')}
            className="mtc-checkout-mobile-back absolute top-4 left-4 z-30 p-2"
            aria-label="Retour"
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </button>
        ) : null}

        <div
          ref={flowTrack}
          data-mtc-checkout-track
          className="flex h-full min-h-0 transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: `translateX(-${stepIndex * 100}%)` }}
        >
          <section
            data-flow-step="impact"
            inert={step !== 'impact'}
            aria-hidden={step !== 'impact'}
            aria-label="Choix du montant"
            tabIndex={-1}
            className={cn(
              'min-h-0 w-full outline-none shrink-0 overflow-y-auto',
              'pb-[calc(200px+env(safe-area-inset-bottom))]',
              presentation === 'page' ? 'pt-2' : '',
            )}
          >
            <div data-mtc-checkout-grid className={cn('flex flex-col gap-8 py-4 px-4', presentation === 'modal' ? 'pt-16' : 'pt-10')}>
              <div data-mtc-checkout-choice>
              <div data-mtc-checkout-intro className="flex flex-col items-center justify-center text-center">
                <div className="mb-5 text-center">
                  <h2 className="text-xl font-black text-white">Choisissez votre soutien</h2>
                  <p className="mt-1.5 text-sm text-white/50">
                    {stripeEnabled ? stripe.notice : 'Votre soutien aide ce producteur à faire avancer son projet.'}
                  </p>
                </div>
                {isMockDataSource && !stripeEnabled ? <DemoCheckoutNotice /> : null}
                <div className="flex w-full items-baseline justify-center">
                  <div
                    className="flex cursor-text items-baseline justify-center gap-2 rounded-3xl bg-white/5 px-8 py-4 transition-colors hover:bg-white/10"
                    onClick={() => amountInputRef.current?.focus()}
                  >
                    <input
                      ref={amountInputRef}
                      type="text"
                      inputMode="numeric"
                      data-mtc-amount
                      size={Math.max(amountInput.length, 2)}
                      value={amountInput}
                      onChange={(event) => handleAmountInput(event.target.value)}
                      aria-invalid={showAmountError || undefined}
                      aria-describedby={showAmountError ? 'producer-support-amount-error' : undefined}
                      onBlur={() => { if (!amountValid) setShowAmountError(true) }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') { event.preventDefault(); goToPayment() }
                      }}
                      aria-label={t('amount_label')}
                      className="w-auto max-w-[9ch] bg-transparent text-center text-7xl leading-none font-black tracking-tighter text-white tabular-nums caret-lime-400 outline-none ring-0 focus:outline-none focus:ring-0"
                    />
                    <span className="mb-2 text-4xl font-semibold text-white/60">€</span>
                  </div>
                </div>
              </div>

              {showAmountError && <p id="producer-support-amount-error" role="alert" className="text-center text-sm font-semibold text-foreground">{invalidAmountMessage(min, max)}</p>}
              <div data-mtc-checkout-presets className="flex flex-wrap items-center justify-center gap-2">
                {QUICK_AMOUNTS.filter((n) => n >= min && n <= max).map((boundedValue) => (
                  <button
                    key={boundedValue}
                    type="button"
                    aria-pressed={selectedTierId === null && amountEur === boundedValue}
                    onClick={() => {
                      clearRewardTierSelection()
                      setShowAmountError(false)
                      setAmountEur(boundedValue)
                      setAmountInput(String(boundedValue))
                    }}
                    className={cn(
                      'rounded-full px-5 py-2 text-sm font-bold transition-all active:scale-95',
                      selectedTierId === null && amountEur === boundedValue
                        ? 'bg-lime-400 text-black'
                        : 'bg-white/5 text-white hover:bg-white/10',
                    )}
                  >
                    {formatAmountPlain(boundedValue)}
                  </button>
                ))}
              </div>

                <div className="mtc-checkout-inline-action">{impactAction}</div>
              </div>

              <div data-mtc-checkout-details>
              {supportRewardTiers.length > 0 ? (
                <section data-mtc-reward-options className="w-full">
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/35">
                        Contreparties
                      </p>
                      <p className="mt-1 text-[11px] text-white/30">
                        Choisissez un palier ou gardez un soutien libre.
                      </p>
                    </div>
                    {selectedTier ? (
                      <button
                        type="button"
                        onClick={() => selectRewardTier(null)}
                        className="text-[11px] font-black text-white/40 active:text-white/65"
                      >
                        Soutien libre
                      </button>
                    ) : null}
                  </div>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => selectRewardTier(null)}
                      aria-pressed={selectedTierId === null}
                      className={cn(
                        'w-full rounded-2xl border p-4 text-left transition-all active:scale-[0.99]',
                        selectedTierId === null
                          ? 'border-lime-300/45 bg-lime-300/10'
                          : 'border-white/[0.08] bg-white/[0.035]',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-black text-white">Soutien libre</p>
                          <p className="mt-1 text-[12px] leading-relaxed text-white/45">
                            {isMockDataSource ? 'Choisissez votre montant. Aucun avantage n’est activé.' : 'Montant au choix, suivi terrain et avantages débloqués selon le montant.'}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] font-black text-lime-300">Libre</span>
                      </div>
                    </button>
                    {supportRewardTiers.map((tier) => {
                      const isSelected = selectedTierId === tier.id
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => selectRewardTier(tier)}
                          aria-pressed={isSelected}
                          className={cn(
                            'w-full rounded-2xl border p-4 text-left transition-all active:scale-[0.99]',
                            isSelected
                              ? 'border-lime-300/45 bg-lime-300/10'
                              : 'border-white/[0.08] bg-white/[0.035]',
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-2">
                              <SupportRewardVisual slug={project.slug} reward={tier} locale={locale} />
                              <div className="min-w-0 [overflow-wrap:anywhere]">
                                <p className="text-sm font-black text-white">{tier.title}</p>
                                <p className="mt-1 text-[12px] leading-relaxed text-white/45">{tier.description}</p>
                              </div>
                            </div>
                            <span className="shrink-0 text-base font-black tabular-nums text-lime-300">
                              {formatAmountNumber(tier.amount)} €
                            </span>
                          </div>
                          <div className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-white/45">
                            <p>{tier.impactSummary}</p>
                            <p>
                              {tier.rewardLabel
                                ? `Contrepartie: ${tier.rewardLabel}`
                                : 'Sans contrepartie produit'}
                            </p>
                            {!isMockDataSource && tier.unlockedAdvantageLabel ? (
                              <p className="font-black text-amber-300/80">{tier.unlockedAdvantageLabel}</p>
                            ) : null}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                  {selectedTier?.rewardLabel ? (
                    <div className="mt-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={!renounceReward}
                          onChange={(event) => setRenounceReward(!event.target.checked)}
                          className="mt-1 h-4 w-4 rounded border-white/20 bg-white/10 text-lime-400"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-black text-white">Recevoir la contrepartie</span>
                          <span className="mt-1 block text-[12px] leading-relaxed text-white/45">
                            {renounceReward
                              ? 'Vous renoncez a la contrepartie et laissez 100 % au projet.'
                              : selectedTier.rewardLabel}
                          </span>
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setRenounceReward(true)}
                        className="mt-3 text-left text-[12px] font-black text-white/45 underline underline-offset-4 active:text-white/70"
                      >
                        Je renonce a la contrepartie et je laisse 100 % au projet
                      </button>
                    </div>
                  ) : null}
                </section>
              ) : null}

              <p data-mtc-checkout-context className="text-center text-[13px] text-white/45">
                Vous soutenez{' '}
                <span className="font-black text-white/70">{project.name}</span>
              </p>

              <section data-mtc-checkout-estimates className="-mx-4 border-y border-white/[0.08] px-4 py-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/35">
                      Impact estimé
                    </p>
                    <p className="mt-1 text-[11px] text-white/30">
                      Des ordres de grandeur pour comprendre ce que représente votre soutien.
                    </p>
                  </div>
                  {impactItems.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setSheet('impact')}
                      className="text-[11px] font-black text-lime-300/80 active:scale-95"
                    >
                      Détails
                    </button>
                  ) : null}
                </div>
                <div className="[&_div.tabular-nums]:transition-all [&_div.tabular-nums]:duration-300 [&_div.tabular-nums]:ease-out">
                  <ProjectImpactCalculator
                    baseAmount={100}
                    amount={amountEur}
                    mode="checkout"
                    projectType={project.type}
                    projectImpact={project.expectedImpact ?? null}
                    showSpeciesCard={false}
                  />
                </div>
              </section>

              <AfterSupportBlock
                summary={checkoutSummary}
                rewardVisual={includedRewardVisual}
                selectedTier={selectedTier}
                species={checkoutSpecies}
                onOpenRewards={() => setSheet('rewards')}
                onOpenTracking={() => setSheet('tracking')}
              />
              </div>
            </div>
          </section>

          <section
            data-flow-step="payment"
            inert={step !== 'payment'}
            aria-hidden={step !== 'payment'}
            aria-label="Récapitulatif"
            tabIndex={-1}
            className={cn(
              'min-h-0 w-full outline-none shrink-0 overflow-y-auto pb-[calc(200px+env(safe-area-inset-bottom))]',
              presentation === 'page' ? 'pt-2' : '',
            )}
          >
            <div data-mtc-checkout-review className={cn('flex flex-col gap-6 py-4 px-4', presentation === 'modal' ? 'pt-16' : 'pt-10')}>

              {/* Montant + contexte projet */}
              <div data-mtc-checkout-total className="text-center">
                <h2 className="mtc-checkout-desktop-only">Votre récapitulatif</h2>
                <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-white/35">
                  Soutien producteur
                </p>
                <div className="flex items-baseline justify-center gap-1.5">
                  <span className="text-7xl font-black tracking-tighter text-white tabular-nums">
                    {formatAmountNumber(amountEur)}
                  </span>
                  <span className="text-4xl font-semibold text-white/50">€</span>
                </div>
                <p className="mt-2 text-[13px] text-white/45">{project.name}</p>
              </div>

              <div data-mtc-checkout-recap>
              {/* Ce qui est inclus — liste plate */}
              <IncludedSummary
                summary={checkoutSummary}
                rewardVisual={includedRewardVisual}
                selectedTier={selectedTier}
                species={checkoutSpecies}
                onOpen={() => setSheet('rewards')}
              />

              {/* Répartition financière transparente */}
              {!isMockDataSource && <PaymentBreakdown amount={amountEur} simulated={false} mode="support" />}

              </div>
              {isMockDataSource ? (
                <div data-mtc-checkout-confirm>
                  {!stripeEnabled && <DemoCheckoutNotice confirmation />}
                  {step === 'payment' && !stripeEnabled && <FixedStripeTestOption href={fixedStripeTestHref} locale={locale} />}
                  <div className="mtc-checkout-inline-action">
                    {paymentAction}
                    <button type="button" disabled={stripeEnabled && stripe.pending} onClick={() => setStep('impact')}>Modifier le montant</button>
                  </div>
                </div>
              ) : (
                <>
              {/* Email de confirmation */}
              <Field name="guestEmail" className="w-full">
                <FieldLabel className="mb-1.5 block text-xs font-bold text-white/60">
                  Email de confirmation
                </FieldLabel>
                <FieldControl
                  render={<Input variant="ghost" size="lg" />}
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(event) => setGuestEmail((event.target as HTMLInputElement).value)}
                  placeholder="vous@email.com"
                />
                <p className="mt-1.5 text-[11px] text-white/35">
                  Reçu de contribution et suivi du projet. Ce reçu n&apos;est pas un reçu fiscal déductible.
                </p>
                {guestEmailError && (
                  <p className="mt-1.5 text-xs font-semibold text-destructive">{guestEmailError}</p>
                )}
                <FieldError className="mt-1.5 text-xs font-semibold text-destructive" />
              </Field>

              {checkoutSummary.requiresShippingAddress ? (
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
                  <div className="mb-3 flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.055] text-lime-300">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-white">Adresse de livraison</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-white/45">
                        Requise uniquement pour recevoir la contrepartie physique.
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field name="shippingName" className="w-full">
                      <FieldLabel className="mb-1.5 block text-xs font-bold text-white/60">
                        Nom complet
                      </FieldLabel>
                      <FieldControl
                        render={<Input variant="ghost" size="lg" />}
                        value={shippingAddress.name}
                        onChange={(event) =>
                          setShippingAddress((value) => ({
                            ...value,
                            name: (event.target as HTMLInputElement).value,
                          }))
                        }
                        required
                      />
                    </Field>
                    <Field name="shippingStreet" className="w-full">
                      <FieldLabel className="mb-1.5 block text-xs font-bold text-white/60">
                        Rue et numero
                      </FieldLabel>
                      <FieldControl
                        render={<Input variant="ghost" size="lg" />}
                        value={shippingAddress.street}
                        onChange={(event) =>
                          setShippingAddress((value) => ({
                            ...value,
                            street: (event.target as HTMLInputElement).value,
                          }))
                        }
                        required
                      />
                    </Field>
                    <Field name="shippingPostalCode" className="w-full">
                      <FieldLabel className="mb-1.5 block text-xs font-bold text-white/60">
                        Code postal
                      </FieldLabel>
                      <FieldControl
                        render={<Input variant="ghost" size="lg" />}
                        value={shippingAddress.postalCode}
                        onChange={(event) =>
                          setShippingAddress((value) => ({
                            ...value,
                            postalCode: (event.target as HTMLInputElement).value,
                          }))
                        }
                        required
                      />
                    </Field>
                    <Field name="shippingCity" className="w-full">
                      <FieldLabel className="mb-1.5 block text-xs font-bold text-white/60">
                        Ville
                      </FieldLabel>
                      <FieldControl
                        render={<Input variant="ghost" size="lg" />}
                        value={shippingAddress.city}
                        onChange={(event) =>
                          setShippingAddress((value) => ({
                            ...value,
                            city: (event.target as HTMLInputElement).value,
                          }))
                        }
                        required
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field name="shippingCountry" className="w-full">
                        <FieldLabel className="mb-1.5 block text-xs font-bold text-white/60">
                          Pays
                        </FieldLabel>
                        <FieldControl
                          render={<Input variant="ghost" size="lg" />}
                          value={shippingAddress.country}
                          onChange={(event) =>
                            setShippingAddress((value) => ({
                              ...value,
                              country: (event.target as HTMLInputElement).value,
                            }))
                          }
                          required
                        />
                      </Field>
                    </div>
                  </div>
                  {shippingError ? (
                    <p className="mt-3 text-[12px] font-bold text-red-300">{shippingError}</p>
                  ) : null}
                </div>
              ) : null}

              {/* Module paiement */}
              <div className="flex flex-col gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-5 text-center">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-white/25">
                    Paiement sécurisé par carte
                  </p>
                  <div className="mt-3 h-10 rounded-xl bg-white/[0.04]" />
                  <div className="mt-2 h-10 rounded-xl bg-white/[0.04]" />
                </div>
              </div>

              {/* Trust line */}
              <p className="text-center text-[11px] text-white/28">
                🔒 Paiement sécurisé{' '}
                <span className="mx-1 opacity-50">·</span>
                📩 Reçu de contribution envoyé
                <span className="mx-1 opacity-50">·</span>
                Pas un reçu fiscal
              </p>

                </>
              )}
            </div>
          </section>

          <section
            data-flow-step="success"
            inert={step !== 'success'}
            aria-hidden={step !== 'success'}
            aria-label="Confirmation"
            tabIndex={-1}
            className={cn(
              'min-h-0 w-full outline-none shrink-0 overflow-y-auto overflow-x-hidden pb-[calc(220px+env(safe-area-inset-bottom))]',
              presentation === 'page' ? 'pt-2' : '',
            )}
          >
            {isMockDataSource ? <DemoCheckoutSuccess
              slug={project.slug}
              coverImage={project.coverImage}
              amount={formatAmountNumber(amountEur)}
              reward={checkoutSummary.rewardLabel ? (
                <div className="flex items-center justify-center gap-2 [overflow-wrap:anywhere]">
                  {includedRewardVisual}<span>{checkoutSummary.rewardLabel}</span>
                </div>
              ) : null}
            /> : (
            <div className="relative flex flex-col items-center overflow-x-hidden px-4 pt-16 pb-6 [@media(max-height:800px)]:pt-10 [@media(max-height:800px)]:pb-4">

              <motion.h1
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="mt-6 text-center text-4xl font-black tracking-tight text-white [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:text-3xl"
              >
                Projet soutenu !
              </motion.h1>
              <p className="mt-3 mb-10 max-w-xs mx-auto text-balance text-center text-lg text-white/60 [@media(max-height:800px)]:mb-6 [@media(max-height:800px)]:text-base">
                Votre soutien de <span className="font-bold text-white tabular-nums">{formattedAmount} €</span> est associé à environ{' '}
                <span className="font-bold text-white tabular-nums">{supportImpactLabel}</span>.
              </p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                className="flex-1 flex flex-col items-center justify-center gap-4 my-4 w-full"
              >
                <div className="relative mx-auto w-64 h-64 flex items-center justify-center [@media(max-height:800px)]:w-56 [@media(max-height:800px)]:h-56">
                  {/* Glow dynamique selon le type de projet */}
                  <div
                    className={cn(
                      'absolute top-1/2 left-1/2 z-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700 ease-out',
                      phase === 'euphoria' || phase === 'resolved' ? 'opacity-100 scale-100' : 'opacity-0 scale-75',
                    )}
                    style={{ background: `radial-gradient(circle, ${glowRgba(0.35)} 0%, ${glowRgba(0)} 68%)` }}
                  />
                  <div
                    className={cn(
                      'absolute top-1/2 left-1/2 z-20 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0)_65%)] transition-all duration-200',
                      phase === 'flash' ? 'opacity-100 scale-110' : 'opacity-0 scale-75',
                    )}
                  />
                  {/* Confirmation visuelle du soutien */}
                  <div
                    className={cn(
                      'relative z-10 grid w-64 h-64 place-items-center rounded-full border border-lime-300/20 bg-lime-300/10 text-lime-300 [@media(max-height:800px)]:w-56 [@media(max-height:800px)]:h-56 transition-all duration-[650ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                      phase === 'tension' ? 'scale-90 opacity-50' : '',
                      phase === 'flash' ? 'scale-100 opacity-100 brightness-150' : '',
                      phase === 'euphoria' || phase === 'resolved' ? 'scale-105 opacity-100' : '',
                    )}
                    style={
                      phase === 'euphoria' || phase === 'resolved'
                        ? { filter: `drop-shadow(0 20px 50px ${glowRgba(0.3)})` }
                        : undefined
                    }
                  >
                    <CheckCircle2 className="h-24 w-24 [@media(max-height:800px)]:h-20 [@media(max-height:800px)]:w-20" />
                  </div>
                  <div
                    className={cn(
                      'absolute inset-0 flex items-center justify-center z-30 transition-all duration-300 ease-in',
                      phase === 'tension' ? 'opacity-100 scale-100' : 'opacity-0 scale-[3] blur-sm',
                    )}
                  >
                    <Lock className="h-12 w-12 text-white/80 [@media(max-height:800px)]:h-10 [@media(max-height:800px)]:w-10" />
                  </div>
                </div>

                <div className="mt-5 text-center flex flex-col items-center gap-2">
                  <span className="inline-block mx-auto px-4 py-1.5 rounded-full bg-lime-500/20 text-lime-400 text-xs font-black uppercase tracking-widest border border-lime-500/30">
                    Soutien enregistré
                  </span>
                  <h2 className="text-3xl font-black tracking-tight text-white [@media(max-height:800px)]:text-2xl">
                    Suivi du projet activé
                  </h2>
                </div>
              </motion.div>

              {/* Suivi + avantages — apparaissent après la révélation, dans le bon ordre */}
              {phase === 'euphoria' || phase === 'resolved' ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.35 }}
                  className="mt-3 w-full space-y-2"
                >
                  <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                    <Camera className="h-4 w-4 shrink-0 text-lime-300" />
                    <p className="text-[13px] font-black text-white">Suivi du projet activé</p>
                  </div>
                  {checkoutSummary.rewardLabel ? (
                    <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                      {includedRewardVisual}
                      <p className="text-[13px] font-black text-white">Contrepartie en préparation</p>
                      <p className="ml-auto text-[10.5px] text-white/35">{checkoutSummary.rewardLabel}</p>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                    <Gift className="h-4 w-4 shrink-0 text-amber-300" />
                    <p className="text-[13px] font-black text-white">
                      Avantage partenaire débloqué
                    </p>
                    <p className="ml-auto text-[10.5px] text-white/35">{checkoutSummary.unlockedAdvantageLabel}</p>
                  </div>
                </motion.div>
              ) : null}

              {phase === 'euphoria' || phase === 'resolved' ? (
                <motion.section
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                  className="mt-8 w-full border-t border-white/10 pt-5"
                >
                  <h3 className="text-[18px] font-black tracking-tight text-white">
                    Et maintenant ?
                  </h3>
                  <div className="mt-3">
                    <NextStepLine
                      icon={Mail}
                      title="Reçu de contribution envoyé"
                      body={guestEmail ? `Envoyé à ${guestEmail}. Ce reçu n&apos;est pas un reçu fiscal déductible.` : 'Disponible dans votre profil. Ce reçu n\'est pas un reçu fiscal déductible.'}
                    />
                    <NextStepLine
                      icon={Camera}
                      title="Suivi du projet"
                      body="Les prochaines nouvelles du terrain apparaîtront sur la page du projet dès que le partenaire les publiera."
                    />
                  </div>
                </motion.section>
              ) : null}

              {!isAuthenticated && !claimSaved ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.35 }}
                  className="mt-6 w-full border-t border-white/[0.08] pt-5"
                >
                  <p className="text-sm font-black text-white">
                    Sauvegardez votre soutien
                  </p>
                  <p className="mt-1 text-[13px] leading-snug text-white/50">
                    Créez votre profil pour retrouver votre soutien, suivre les nouvelles du terrain et retrouver vos avantages débloqués.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-[13px] text-white/38">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{guestEmail}</span>
                  </div>
                </motion.div>
              ) : null}

              {claimSaved && !isAuthenticated ? (
                <motion.p 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 inline-flex w-full items-center gap-3 rounded-xl border border-lime-400/30 bg-lime-400/10 p-4 text-left text-sm font-semibold text-lime-300 shadow-sm"
                >
                  <CheckCircle2 className="h-6 w-6 shrink-0" />
                  <span>
                    <span className="block font-black text-lime-400 mb-0.5">Vérifiez votre boîte mail !</span>
                    Un lien magique vous y attend pour sauvegarder votre soutien.
                  </span>
                </motion.p>
              ) : null}
            </div>
            )}
          </section>
        </div>
      </div>

      <ImpactSheet
        isOpen={sheet === 'impact'}
        onClose={() => setSheet(null)}
        items={impactItems}
      />
      <RewardsSheet
        rewardVisual={includedRewardVisual}
        isOpen={sheet === 'rewards'}
        onClose={() => setSheet(null)}
        summary={checkoutSummary}
        selectedTier={selectedTier}
        species={checkoutSpecies}
        amount={amountEur}
      />
      <TrackingSheet
        isOpen={sheet === 'tracking'}
        onClose={() => setSheet(null)}
      />

      {(step === 'impact' || step === 'payment' || (!isMockDataSource && step === 'success' && (isAuthenticated || claimSaved)) || showGuestClaimFooter) ? (
        <BottomActionBar className={cn((step === 'impact' || (step === 'payment' && isMockDataSource)) && 'mtc-checkout-mobile-action', "fixed bottom-0 left-0 right-0 z-50 w-full rounded-none md:mx-auto md:max-w-3xl md:rounded-t-3xl md:border-x")}>
          {step === 'impact' ? impactAction : null}
          {step === 'payment' ? paymentAction : null}

          {!isMockDataSource && step === 'success' && (isAuthenticated || claimSaved) ? (
            <>
              <Button
                type="button"
                onClick={() => router.replace('/products')}
                className="w-full h-14 flex items-center justify-center bg-lime-400 text-black font-black text-lg rounded-2xl active:scale-95 transition-transform"
              >
                Voir mes avantages partenaires
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => router.replace(`/projects/${project.slug}`)}
                className="mt-2 w-full py-4 text-sm font-bold text-white/60 hover:text-white transition-colors"
              >
                Retour au projet
              </Button>
            </>
          ) : null}

          {showGuestClaimFooter ? (
            <Button
              type="button"
              disabled={isSendingMagicLink}
              onClick={submitClaim}
              className="w-full h-14 flex items-center justify-center bg-lime-400 text-black font-black text-lg rounded-2xl active:scale-95 transition-transform disabled:opacity-75 disabled:active:scale-100"
            >
              {isSendingMagicLink ? <PendingMark className="mr-2" /> : null}
              Créer mon compte en 1 clic
            </Button>
          ) : null}
        </BottomActionBar>
      ) : null}
    </div>
  )
}
function clampAmount(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function isValidEmail(value: string): boolean {
  return /.+@.+\..+/.test(value)
}
