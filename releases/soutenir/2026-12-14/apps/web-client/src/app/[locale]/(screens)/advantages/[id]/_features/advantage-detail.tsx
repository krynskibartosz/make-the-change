'use client'

import { PendingMark } from '@/components/lisiaro/loading-states'
import '@/styles/soutenir-commerce-desktop.css'

import { photoSrcSet } from '@/lib/media/photo-srcset'
import { ArrowLeft, Calendar, Check, ChevronRight, Info, Sparkles } from 'lucide-react'
import { useState, useTransition } from 'react'
import { useLocale } from 'next-intl'
import type {
  Advantage,
  ExperienceSlot,
} from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import {
  redeemAdvantageAction,
  reserveExperienceAction,
} from '@/app/[locale]/(screens)/products/_features/mock-commerce-actions'
import { CurrencyAmount } from '@/components/currency'
import { OrganizationLogo } from '@/components/lisiaro/organization-logo'
import { MobileSheet } from '@/components/ui/mobile-sheet'
import { Link, useRouter } from '@/i18n/navigation'
import { buildExperienceCalendarUrl } from '../../_features/experience-calendar'
import { ExperienceSlotPicker } from './experience-slot-picker'
import './experience-desktop.css'
import './discount-desktop.css'
import './advantage-desktop.css'
import './benefit-photo-light.css'

type Props = {
  advantage: Advantage
  showFloatingBack?: boolean
  isConnected: boolean
  initialImpactCredits: number
  initialUnlocked: boolean
  initialUsed: boolean
  initialReservationId?: string | null
  initialReservedSlotId?: string | null
  initialSelectedSlotId?: string
}

export function AdvantageDetail({
  advantage,
  showFloatingBack,
  isConnected,
  initialImpactCredits,
  initialUnlocked,
  initialUsed,
  initialReservationId,
  initialReservedSlotId,
  initialSelectedSlotId,
}: Props) {
  const router = useRouter()
  const locale = useLocale()
  const [isConfirming, setIsConfirming] = useState(false)
  const [redemptionError, setRedemptionError] = useState('')
  const [unlocked, setUnlocked] = useState(initialUnlocked)
  const [balance, setBalance] = useState(initialImpactCredits)
  const [isPending, startTransition] = useTransition()

  // Experience-specific state
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    () => advantage.slots?.find(slot => slot.id === initialSelectedSlotId && slot.status !== 'full')?.id ?? null,
  )
  const [isConfirmSheetOpen, setIsConfirmSheetOpen] = useState(false)
  const [reservationError, setReservationError] = useState('')
  const [reservationId, setReservationId] = useState<string | null>(initialReservationId ?? null)
  const [reservedSlotId, setReservedSlotId] = useState<string | null>(initialReservedSlotId ?? null)

  const isSoon = advantage.status === 'coming_soon'
  const isExperience = advantage.type === 'experience'
  const isDiscount = advantage.type === 'discount'
  const discountBps = advantage.simulationDiscountBps
  const discountPercent = isDiscount && typeof discountBps === 'number' && discountBps > 0 && discountBps <= 10000
    ? new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 }).format(discountBps / 10000)
    : null
  const creditCost = new Intl.NumberFormat(locale).format(advantage.priceCredits)
  const discountCopy = locale === 'en'
    ? { kicker: 'Partner discount', offer: 'Your discount', unit: 'Impact Credits', cost: 'Unlock cost', gets: 'off the eligible set', generic: 'See the offer conditions below.', simulation: 'Simulated offer. No payment is taken and no real credits are used.' }
    : locale === 'nl'
      ? { kicker: 'Partnerkorting', offer: 'Je korting', unit: 'Impactcredits', cost: 'Kosten om te ontgrendelen', gets: 'korting op de in aanmerking komende set', generic: 'Bekijk hieronder de voorwaarden.', simulation: 'Gesimuleerd aanbod. Geen betaling en geen gebruik van echte credits.' }
      : { kicker: 'Réduction partenaire', offer: 'Ta remise', unit: 'Crédits Impact', cost: 'Coût du déblocage', gets: 'de remise sur le coffret éligible', generic: 'Consulte les conditions de l’offre ci-dessous.', simulation: 'Offre simulée. Aucun paiement et aucun crédit réel ne sont utilisés.' }
  const experienceCopy = locale === 'en'
    ? { panel:'Trial booking', disclaimer:'Sample dates. No real appointment is held.', login:'Sign in to continue the trial', action:'Try booking', empty:'No trial times are currently shown.', visit:'The programme', terms:'Trial conditions', steps:'How the trial works', product:'View the product page', visual:'Illustrative image.' }
    : locale === 'nl'
      ? { panel:'Proefreservering', disclaimer:'Voorbeelddata. Er wordt geen echte afspraak vastgelegd.', login:'Meld je aan om de proef voort te zetten', action:'Probeer te reserveren', empty:'Er worden momenteel geen proeftijden getoond.', visit:'Het programma', terms:'Voorwaarden van de proef', steps:'Zo werkt de proef', product:'Bekijk de productpagina', visual:'Illustratieve afbeelding.' }
      : { panel:'Réservation d’essai', disclaimer:'Dates d’exemple. Aucun créneau réel ne sera bloqué.', login:'Se connecter pour continuer l’essai', action:'Essayer la réservation', empty:'Aucun créneau d’essai n’est affiché pour l’instant.', visit:'Le programme', terms:'Conditions de l’essai', steps:'Comment fonctionne l’essai', product:'Voir la fiche produit', visual:'Visuel indicatif.' }
  const returnToExperience = `/advantages/${advantage.id}${selectedSlotId ? `?slot=${encodeURIComponent(selectedSlotId)}` : ''}`
  const isReserved = reservationId !== null
  const canRedeem = isDiscount && !isSoon
  const hasEnoughImpactCredits = balance >= advantage.priceCredits
  const missing = Math.max(0, advantage.priceCredits - balance)
  const selectedSlot = advantage.slots?.find((s) => s.id === selectedSlotId) ?? null
  const reservedSlot = advantage.slots?.find((s) => s.id === reservedSlotId) ?? null

  function confirmRedemption() {
    setRedemptionError('')
    startTransition(async () => {
      const result = await redeemAdvantageAction(advantage.id, advantage.priceCredits, advantage.simulationDiscountBps ?? 0)
      if (result.ok) {
        setUnlocked(true)
        setBalance(result.balance ?? balance)
        setIsConfirming(false)
        router.refresh()
      } else {
        setIsConfirming(false)
        setRedemptionError(result.error === 'changed' ? 'Les conditions ont changé. Vérifie le nouvel avantage avant de confirmer.' : 'Cet avantage n’a pas pu être appliqué.')
        router.refresh()
      }
    })
  }

  function confirmReservation() {
    if (!selectedSlotId) return
    setReservationError('')
    startTransition(async () => {
      const result = await reserveExperienceAction(advantage.id, selectedSlotId)
      if (result.ok) {
        setReservationId(result.reservationId)
        setReservedSlotId(selectedSlotId)
        setBalance(result.balance)
        setIsConfirmSheetOpen(false)
        router.refresh()
      } else {
        const messages = {
          auth: 'Ta session a expiré. Reconnecte-toi pour continuer.',
          insufficient: 'Ton solde ne suffit plus pour ce créneau.',
          invalid: 'Cette expérience n’est plus disponible.',
          slot_not_found: 'Ce créneau n’est plus disponible. Choisis-en un autre.',
          already_reserved: 'Tu as déjà enregistré une réservation pour cette expérience.',
        }
        setReservationError(messages[result.error])
      }
    })
  }

  return (
    <div data-lisiaro-benefit-detail data-lisiaro-experience={isExperience ? "" : undefined} data-lisiaro-discount={isDiscount ? "" : undefined} className="relative flex h-full flex-col bg-[#0B0F15]">
      <div
        data-modal-scroll-root
        data-mtc-responsive-advantage
        data-mtc-purchase-layout="benefit"
        className="relative flex-1 overflow-y-auto overscroll-contain pb-28"
      >
        {showFloatingBack && (
          <Link
            href="/advantages"
            data-mtc-media
            data-mtc-floating-media
            className="fixed left-4 top-[max(1rem,env(safe-area-inset-top))] z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/45 backdrop-blur-sm"
            aria-label="Retour"
          >
            <ArrowLeft className="h-5 w-5 text-white" aria-hidden="true" />
          </Link>
        )}

        <div data-mtc-purchase-opening>
        <div data-benefit-photo-light={isDiscount ? 'discount' : 'experience'} data-lz-organic-light>
        <div data-mtc-purchase-cover data-mtc-responsive-advantage-cover className="relative aspect-[4/3] w-full overflow-hidden">
          <img
            src={advantage.imageUrl}
            {...photoSrcSet(advantage.imageUrl, 'advantageDetail')}
            alt={advantage.title}
            className="h-full w-full object-cover"
          />
          <div className="mtc-cover-fade absolute inset-0 bg-gradient-to-t from-[#0B0F15] via-[#0B0F15]/20 to-transparent" />
          {advantage.isTemporaryVisual && <span data-adv-desktop data-adv-image-note>{experienceCopy.visual}</span>}
          <span data-mtc-media className="absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1 text-[10px] font-black uppercase text-lime-300">
            {advantage.imageBadge ? `${advantage.imageBadge} · Réduction partenaire` : 'Expérience'}
          </span>
        </div>
        </div>

        <div data-mtc-purchase-summary>
        <div data-experience-intro={isExperience ? "" : undefined} data-discount-intro={isDiscount ? "" : undefined} className="px-4 pt-5">
          {isExperience && <p className="lz-experience-kicker">Expérience partenaire</p>}
          {isDiscount && <p className="lz-discount-kicker">{discountCopy.kicker}</p>}
          <h1 className="text-[25px] font-black leading-tight text-white">{advantage.title}</h1>
          {isExperience && advantage.description && <p data-adv-desktop data-adv-lead>{advantage.description}</p>}
          {advantage.details && (
            <p data-experience-detail className="mt-2 text-[13px] font-medium text-white/50">{advantage.details}</p>
          )}
          <div data-experience-wallet={isExperience ? "" : undefined} data-discount-mobile-cost={isDiscount ? "" : undefined} className="mt-3">
            <CurrencyAmount
              kind="impactCredits"
              value={advantage.priceCredits}
              className="text-[18px] font-black"
            />
            {isExperience && <span className="lz-experience-credit-label">Crédits Impact</span>}
          </div>
          {isConnected && (
            <p data-discount-balance={isDiscount ? "" : undefined} className="mt-2 text-[12px] font-medium text-white/45">
              {isReserved ? (
                <span className="inline-flex items-center gap-1.5 text-lime-300/70">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Réservé · solde restant : {balance.toLocaleString('fr-FR')} CI
                </span>
              ) : (
                <>Solde disponible : {balance.toLocaleString('fr-FR')} Crédits Impact</>
              )}
            </p>
          )}
        </div>

        {isSoon && (
          <div data-experience-soon={isExperience ? "" : undefined} data-discount-soon={isDiscount ? "" : undefined} className="mx-4 mt-5 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" aria-hidden="true" />
            <p className="text-sm font-semibold text-white/60">
              {isExperience ? "Bientôt disponible. Aucun Crédit Impact ne sera débité avant confirmation d’un créneau." :
                "Remise actuellement indisponible. Aucun crédit ne peut être utilisé pour cette offre."}
            </p>
          </div>
        )}

        {(unlocked || initialUsed) && isDiscount && (
          <div data-discount-status className="mx-4 mt-5 rounded-2xl border border-lime-300/20 bg-lime-300/[0.07] px-4 py-4">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-lime-300/70">
              {initialUsed ? 'Avantage utilisé' : 'Avantage débloqué'}
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              {initialUsed
                ? 'Cette réduction a déjà été appliquée à une commande simulée.'
                : 'Ta réduction sera appliquée automatiquement au panier simulé éligible.'}
            </p>
          </div>
        )}

        <Link
          href={`/producers/${advantage.producerSlug}`}
          data-experience-partner={isExperience ? "" : undefined}
          data-discount-partner={isDiscount ? "" : undefined}
          className="group mt-6 flex items-center gap-3 border-y border-white/5 px-4 py-3"
        >
          <OrganizationLogo
            logoUrl={advantage.partnerLogoUrl}
            size={32}
            className="h-8 w-8 shrink-0 rounded-md border border-white/10 bg-white object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase text-white/40">{isExperience
              ? (locale === 'en' ? 'Organised by' : locale === 'nl' ? 'Georganiseerd door' : 'Organisé par')
              : (locale === 'en' || locale === 'nl' ? 'Partner' : 'Partenaire')}</p>
            <p className="text-sm font-semibold text-white/80">{advantage.partner}</p>
            <p className="text-[12px] font-medium text-white/45">{advantage.location}</p>
          </div>
          <ChevronRight className="h-4 w-4 text-white/25" aria-hidden="true" />
        </Link>

        <div data-experience-booking={isExperience ? "" : undefined} data-discount-offer={isDiscount ? "" : undefined} className="lz-experience-booking">
          {isExperience && <p className="lz-experience-kicker">{isReserved || isSoon ? 'Réservation' : experienceCopy.panel}</p>}
          {isExperience && !isSoon && !isReserved && <p data-adv-desktop data-adv-disclaimer>{experienceCopy.disclaimer}</p>}
          {isDiscount && !isSoon && (
            <div className="lz-discount-value">
              <p className="lz-discount-kicker">{discountCopy.offer}</p>
              {discountPercent ? (
                <p className="lz-discount-terms"><strong>{discountPercent}</strong><span>{discountCopy.gets}</span></p>
              ) : <p>{discountCopy.generic}</p>}
              <p className="lz-discount-price">{discountCopy.cost} · {creditCost} {discountCopy.unit}</p>
            </div>
          )}
        <div data-mtc-purchase-slots className="px-4 pt-7 [&:empty]:hidden">
          {isExperience && !isReserved && advantage.slots && advantage.slots.length > 0 && (
            <ExperienceSlotPicker
              slots={advantage.slots}
              selectedSlotId={selectedSlotId}
              onSelect={setSelectedSlotId}
            />
          )}

          {isExperience && !isSoon && !isReserved && !advantage.slots?.length && (
            <p className="lz-experience-unavailable">{experienceCopy.empty}</p>
          )}
          {isExperience && isReserved && (
            <ReservationSuccess
              reservationId={reservationId}
              slot={reservedSlot}
              advantage={advantage}
            />
          )}
        </div>

      <footer data-mtc-purchase-actions className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/5 bg-[#0B0F15]/80 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-lg">
        {redemptionError && <p role="alert" className="mb-2 text-sm text-red-300">{redemptionError}</p>}
        {isSoon ? (
          <div className="flex w-full justify-center rounded-2xl bg-white/5 py-4 text-[15px] font-black text-white/30">
            Bientôt disponible
          </div>
        ) : isExperience && isReserved && reservedSlot ? (
          <a
            href={buildExperienceCalendarUrl(reservedSlot, advantage)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] py-4 text-[15px] font-black text-white"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Ajouter au calendrier
          </a>
        ) : isExperience && !isConnected ? (
          <Link
            href={`/login?returnTo=${encodeURIComponent(returnToExperience)}`}
            className="flex w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]"
          >
            <span data-adv-legacy>Se connecter pour réserver</span>
            <span data-adv-desktop>{experienceCopy.login}</span>
          </Link>
        ) : isExperience && !selectedSlotId ? (
          <div className="flex w-full flex-col items-center gap-0.5 rounded-2xl bg-white/5 py-4">
            <span className="text-[15px] font-black text-white/30">Sélectionner un créneau</span>
            <span className="text-[11px] font-medium text-white/20">pour continuer</span>
          </div>
        ) : isExperience && !hasEnoughImpactCredits ? (
          <div className="text-center text-[14px] font-bold text-white/50">
            Solde insuffisant · {missing.toLocaleString('fr-FR')} CI manquants
          </div>
        ) : isExperience ? (
          <button
            type="button"
            onClick={() => { setReservationError(''); setIsConfirmSheetOpen(true) }}
            className="flex w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]"
          >
            <span data-adv-legacy>Réserver · {advantage.priceCredits.toLocaleString('fr-FR')} CI</span>
            <span data-adv-desktop>{experienceCopy.action} · {creditCost} CI</span>
          </button>
        ) : unlocked && advantage.productSlug && !initialUsed ? (
          <Link
            href={`/products/${advantage.productSlug}`}
            className="flex w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]"
          >
            Utiliser dans la boutique
          </Link>
        ) : initialUsed ? (
          <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/5 py-4 text-[15px] font-black text-lime-300">
            <Check className="h-4 w-4" aria-hidden="true" />
            Avantage utilisé
          </div>
        ) : !isConnected ? (
          <Link
            href={`/login?returnTo=${encodeURIComponent(`/advantages/${advantage.id}`)}`}
            className="flex w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]"
          >
            {locale === 'en' ? 'Sign in to try the discount' : locale === 'nl' ? 'Meld je aan om de korting te proberen' : 'Se connecter pour essayer la remise'}
          </Link>
        ) : !hasEnoughImpactCredits ? (
          <div className="text-center text-[14px] font-bold text-white/50">
            Solde insuffisant · {missing.toLocaleString('fr-FR')} CI manquants
          </div>
        ) : isConfirming ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <p className="text-center text-[13px] font-black text-white">Confirmer l'utilisation</p>
            <p className="mt-1 text-center text-[12px] text-white/50">
              -{advantage.priceCredits.toLocaleString('fr-FR')} CI · solde restant :{' '}
              {(balance - advantage.priceCredits).toLocaleString('fr-FR')} CI
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-bold text-white/65"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={confirmRedemption}
                className="flex-1 rounded-xl bg-lime-300 py-3 text-sm font-black text-[#0B0F15] disabled:opacity-60"
              >
                Confirmer
              </button>
            </div>
          </div>
        ) : canRedeem ? (
          <button
            type="button"
            onClick={() => setIsConfirming(true)}
            className="flex w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]"
          >
            {locale === 'en' ? 'Try the discount' : locale === 'nl' ? 'Probeer de korting' : 'Essayer la remise'} · {creditCost} {discountCopy.unit}
          </button>
        ) : null}
      </footer>
          {isExperience && !isSoon && !isReserved && <p data-adv-legacy className="lz-experience-disclosure">Réservation d’essai, sans blocage d’un créneau réel.</p>}
          {isDiscount && <p className="lz-discount-disclosure">{discountCopy.simulation}</p>}
          {isDiscount && advantage.productSlug && !unlocked && !initialUsed && <Link data-adv-desktop data-adv-product href={`/products/${advantage.productSlug}`}>{experienceCopy.product} ↗</Link>}
        </div>
        </div>
        </div>

        <div data-mtc-purchase-description className="flex flex-col gap-7 px-4 pt-7">
          <section>
            <h2 className="text-base font-black text-white"><span data-adv-legacy>Ce que tu obtiens</span><span data-adv-desktop>{isExperience ? experienceCopy.visit : locale === 'fr' ? 'Ce que la remise couvre' : discountCopy.offer}</span></h2>
            <p className="mt-2 text-[14px] font-medium leading-relaxed text-white/60">
              {advantage.whatYouGet}
            </p>
          </section>
          <section>
            <h2 className="text-base font-black text-white"><span data-adv-legacy>Comment ça marche</span><span data-adv-desktop>{experienceCopy.steps}</span></h2>
            <ol className="mt-3 flex flex-col gap-3 pl-0">
              {advantage.howItWorks.map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime-300/15 text-[11px] font-black text-lime-300">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 text-[14px] font-medium text-white/60">{step}</span>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="text-base font-black text-white"><span data-adv-legacy>Conditions</span><span data-adv-desktop>{experienceCopy.terms}</span></h2>
            <ul className="mt-2 flex flex-col gap-1 pl-0">
              {advantage.conditions.map((condition) => (
                <li key={condition} className="text-[13px] font-medium text-white/45">
                  · {condition}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>



      <MobileSheet
        isOpen={isConfirmSheetOpen}
        onClose={() => setIsConfirmSheetOpen(false)}
        title="Confirmer la réservation"
      >
        {selectedSlot && (
          <ReservationConfirmContent
            slot={selectedSlot}
            advantage={advantage}
            balance={balance}
            isPending={isPending}
            error={reservationError}
            onConfirm={confirmReservation}
            onCancel={() => setIsConfirmSheetOpen(false)}
          />
        )}
      </MobileSheet>
    </div>
  )
}

function ReservationSuccess({
  reservationId,
  slot,
  advantage,
}: {
  reservationId: string | null
  slot: ExperienceSlot | null
  advantage: Advantage
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border border-lime-300/20 bg-lime-300/[0.07] px-4 py-4">
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime-300/20">
            <Check className="h-4 w-4 text-lime-300" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black text-lime-300">Réservation d’essai enregistrée</p>
            {slot && (
              <p className="mt-1 text-[13px] font-medium text-white/70">
                {slot.dateLabel} · {slot.timeLabel}
              </p>
            )}
            <p className="mt-0.5 text-[12px] font-medium text-white/45">
              {advantage.address ?? advantage.location}
            </p>
            {reservationId && (
              <p className="mt-2 text-[11px] font-medium text-white/30">Réf. {reservationId}</p>
            )}
            <p className="mt-2 text-[11px] font-medium text-white/35">
              Aucun créneau réel n’a été bloqué.
            </p>
          </div>
        </div>
      </div>

      {slot && (
        <a
          href={buildExperienceCalendarUrl(slot, advantage)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 transition-opacity active:opacity-70"
        >
          <Calendar className="h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
          <span className="flex-1 text-[14px] font-semibold text-white/70">
            Ajouter au calendrier
          </span>
          <ChevronRight className="h-4 w-4 text-white/25" aria-hidden="true" />
        </a>
      )}
    </div>
  )
}

function ReservationConfirmContent({
  slot,
  advantage,
  balance,
  isPending,
  error,
  onConfirm,
  onCancel,
}: {
  slot: ExperienceSlot
  advantage: Advantage
  balance: number
  isPending: boolean
  error: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const balanceAfter = balance - advantage.priceCredits

  return (
    <div className="flex flex-col gap-5 pb-2 pt-1">
      <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] px-4 py-3">
        <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
        <div>
          <p className="text-[14px] font-black text-white">{slot.dateLabel}</p>
          <p className="text-[12px] font-medium text-white/55">{slot.timeLabel}</p>
          <p className="mt-0.5 text-[12px] font-medium text-white/40">
            {advantage.address ?? advantage.location}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl bg-white/[0.04] px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-white/55">Solde actuel</span>
          <span className="text-[13px] font-black text-white/70">
            {balance.toLocaleString('fr-FR')} CI
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-white/55">Coût</span>
          <span className="text-[13px] font-black text-amber-300">
            − {advantage.priceCredits.toLocaleString('fr-FR')} CI
          </span>
        </div>
        <div className="my-1 border-t border-white/[0.06]" />
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-white/55">Solde après</span>
          <span className="text-[13px] font-black text-lime-300">
            {balanceAfter.toLocaleString('fr-FR')} CI
          </span>
        </div>
      </div>

      <div className="flex items-start gap-2">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/25" aria-hidden="true" />
        <p className="text-[11px] font-medium leading-relaxed text-white/35">
          Cette réservation est simulée. La confirmation met à jour ton solde dans Lisiaro, sans bloquer de créneau réel.
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="flex-1 rounded-xl border border-white/10 py-3.5 text-[14px] font-bold text-white/65 disabled:opacity-50"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className="flex-1 rounded-xl bg-lime-300 py-3.5 text-[14px] font-black text-[#0B0F15] disabled:opacity-60"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <PendingMark />
              Réservation...
            </span>
          ) : (
            `Confirmer · ${advantage.priceCredits.toLocaleString('fr-FR')} CI`
          )}
        </button>
      </div>
    </div>
  )
}
