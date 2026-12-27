'use client'

import { PendingMark } from '@/components/lisiaro/loading-states'
import '@/styles/soutenir-commerce-desktop.css'

import { photoSrcSet } from '@/lib/media/photo-srcset'
import { ArrowLeft, Check, ChevronRight, Sparkles, X } from 'lucide-react'
import { type RefObject, useRef, useState, useTransition } from 'react'
import { useLocale } from 'next-intl'
import type {
  Advantage,
  ExperienceSlot,
} from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import {
  redeemAdvantageAction,
  reserveExperienceAction,
} from '@/app/[locale]/(screens)/products/_features/mock-commerce-actions'
import { ImpactCreditValue } from '@/components/currency/impact-credit-value'
import { impactCopy, sampleDate, benefitTitle } from '@/components/currency/impact-credit-copy'
import { OrganizationLogo } from '@/components/lisiaro/organization-logo'
import { Dialog, DialogBackdrop, DialogClose, DialogDescription, DialogPopup, DialogPortal, DialogTitle } from '@make-the-change/core/ui'
import { Link, useRouter } from '@/i18n/navigation'
import { ExperienceLocation } from './experience-location'
import { ExperienceSlotPicker } from './experience-slot-picker'
import './experience-desktop.css'
import './discount-desktop.css'
import './advantage-desktop.css'
import './benefit-photo-light.css'

type TrialLocation = { city: string; address?: string }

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
  const t = impactCopy(locale)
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
  const reviewTrigger = useRef<HTMLButtonElement>(null)
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const receiptHeading = useRef<HTMLHeadingElement>(null)
  const [reservationId, setReservationId] = useState<string | null>(initialReservationId ?? null)
  const [reservedSlotId, setReservedSlotId] = useState<string | null>(initialReservedSlotId ?? null)

  const isSoon = advantage.status === 'coming_soon'
  const isExperience = advantage.type === 'experience'
  const trialLocation = { city: advantage.location, ...(advantage.address ? { address: advantage.address } : {}) }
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
    if (!selectedSlotId || !hasEnoughImpactCredits || isPending || isReserved) return
    setReservationError('')
    startTransition(async () => {
      const result = await reserveExperienceAction(advantage.id, selectedSlotId).catch(() => null)
      if (!result) { setReservationError(t.errors.failed); return }
      if (result.ok) {
        setReservationId(result.reservationId)
        setReservedSlotId(selectedSlotId)
        setBalance(result.balance)
        setIsConfirmSheetOpen(false)
        router.refresh()
      } else {
        const messages = t.errors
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
            {isExperience ? t.experience : discountCopy.kicker}
          </span>
        </div>
        </div>

        <div data-mtc-purchase-summary>
        <div data-experience-intro={isExperience ? "" : undefined} data-discount-intro={isDiscount ? "" : undefined} className="px-4 pt-5">
          {isExperience && <p className="lz-experience-kicker">{t.experience}</p>}
          {isDiscount && <p className="lz-discount-kicker">{discountCopy.kicker}</p>}
          <h1 className="text-[25px] font-black leading-tight text-white">{benefitTitle(advantage, locale)}</h1>
          {isExperience && advantage.description && <p data-adv-desktop data-adv-lead>{advantage.description}</p>}
          {advantage.details && (
            <p data-experience-detail className="mt-2 text-[13px] font-medium text-white/50">{advantage.details}</p>
          )}
          <div data-experience-wallet={isExperience ? "" : undefined} data-discount-mobile-cost={isDiscount ? "" : undefined} className="mt-3">
            {isExperience && <p className="lz-experience-kicker">{t.cost}</p>}
            <ImpactCreditValue value={advantage.priceCredits} locale={locale} className="text-[18px] font-black" />
            {isExperience && !isReserved && <p className="mt-2 text-sm leading-relaxed">{t.warning}</p>}
          </div>
          {isConnected && !isReserved && (
            <p data-discount-balance={isDiscount ? "" : undefined} className="mt-2 text-sm font-medium">
              {t.before} : <ImpactCreditValue value={balance} locale={locale} />
            </p>
          )}
          {isExperience && <Link href="/advantages/balance" prefetch={false} className="inline-flex min-h-11 items-center underline">{t.help}</Link>}
        </div>

        {isSoon && (
          <div data-experience-soon={isExperience ? "" : undefined} data-discount-soon={isDiscount ? "" : undefined} className="mx-4 mt-5 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" aria-hidden="true" />
            <p className="text-sm font-semibold text-white/60">
              {isExperience ? t.soon :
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

        {isExperience && <div data-lz-experience-location className="px-4 pt-4"><ExperienceLocation location={trialLocation} locale={locale} /></div>}

        <div data-experience-booking={isExperience ? "" : undefined} data-discount-offer={isDiscount ? "" : undefined} className="lz-experience-booking">
          {isExperience && <p className="lz-experience-kicker">{t.trial}</p>}
          {isExperience && !isSoon && !isReserved && <p data-adv-desktop data-adv-disclaimer>{t.warning}</p>}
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
          {isExperience && !isSoon && !isReserved && isConnected && hasEnoughImpactCredits && advantage.slots && advantage.slots.length > 0 && (
            <ExperienceSlotPicker
              slots={advantage.slots}
              selectedSlotId={selectedSlotId}
              onSelect={setSelectedSlotId}
            />
          )}

          {isExperience && !isSoon && !isReserved && !advantage.slots?.length && (
            <p className="lz-experience-unavailable">{t.unavailable}</p>
          )}
          {isExperience && isReserved && (
            <ReservationSuccess
              locale={locale}
              balance={balance}
              slot={reservedSlot}
              location={trialLocation}
              titleRef={receiptHeading}
            />
          )}
        </div>

      <footer data-mtc-purchase-actions className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/5 bg-[#0B0F15]/80 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-lg">
        {redemptionError && <p role="alert" className="mb-2 text-sm text-red-300">{redemptionError}</p>}
        {isSoon ? (
          <div className="flex w-full justify-center rounded-2xl bg-white/5 py-4 text-[15px] font-black text-white/30">
            Bientôt disponible
          </div>
        ) : isExperience && isReserved ? (
          <Link href="/advantages/balance" prefetch={false} className="flex min-h-11 justify-center rounded-xl border py-3 font-bold">{t.wallet}</Link>
        ) : isExperience && !isConnected ? (
          <Link
            href={`/login?returnTo=${encodeURIComponent(returnToExperience)}`}
            className="flex w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]"
          >
            {t.login}
          </Link>
        ) : isExperience && !hasEnoughImpactCredits ? (
          <div className="text-center text-sm font-bold">
            <p>{t.zero}</p>
            <ImpactCreditValue value={missing} locale={locale} />
            <Link href="/advantages" className="ml-3 inline-flex min-h-11 items-center underline">{t.other}</Link>
          </div>
        ) : isExperience && !selectedSlotId ? (
          <p className="rounded-xl py-4 text-center text-sm font-bold">{t.choose}</p>
        ) : isExperience ? (
          <div>
            <p className="mb-2 text-center text-sm">{t.after} : <ImpactCreditValue value={balance - advantage.priceCredits} locale={locale} /></p>
            <button ref={reviewTrigger} type="button" onClick={() => { setReservationError(''); setIsConfirmSheetOpen(true) }}
              className="flex min-h-11 w-full justify-center rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15]">
              {t.review}
            </button>
          </div>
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
            {t.zero} · <ImpactCreditValue value={missing} locale={locale} />
          </div>
        ) : isConfirming ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <p className="text-center text-[13px] font-black text-white">Confirmer l'utilisation</p>
            <p className="mt-1 text-center text-[12px] text-white/50">
              <ImpactCreditValue value={-advantage.priceCredits} locale={locale} /> · {t.after} :{' '}
              <ImpactCreditValue value={balance - advantage.priceCredits} locale={locale} />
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
          {isDiscount && <p className="lz-discount-disclosure">{discountCopy.simulation}</p>}
          {isDiscount && advantage.productSlug && !unlocked && !initialUsed && <Link data-adv-desktop data-adv-product href={`/products/${advantage.productSlug}`}>{experienceCopy.product} ↗</Link>}
        </div>
        </div>
        </div>

        <div data-mtc-purchase-description className="flex flex-col gap-7 px-4 pt-7">
          <section>
            <h2 className="text-base font-black text-white">{isExperience ? t.visit : discountCopy.offer}</h2>
            <p className="mt-2 text-[14px] font-medium leading-relaxed text-white/60">
              {advantage.whatYouGet}
            </p>
          </section>
          <section>
            <h2 className="text-base font-black text-white">{t.steps}</h2>
            <ol className="mt-3 flex flex-col gap-3 pl-0">
              {(isExperience && advantage.isTemporaryVisual ? t.list : advantage.howItWorks).map((step, index) => (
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
            <h2 className="text-base font-black text-white">{t.terms}</h2>
            <ul className="mt-2 flex flex-col gap-1 pl-0">
              {(isExperience && advantage.isTemporaryVisual ? t.termsList : advantage.conditions).map((condition) => (
                <li key={condition} className="text-[13px] font-medium text-white/45">
                  · {condition}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>



      <Dialog
        open={isConfirmSheetOpen}
        onOpenChange={value => { if (!value && !isPending) setIsConfirmSheetOpen(false) }}
      >
        <DialogPortal>
          <DialogBackdrop className="fixed inset-0 z-[110] bg-black/70" />
          <DialogPopup
            data-mtc-ui
            initialFocus={reviewHeading}
            finalFocus={() => receiptHeading.current ?? reviewTrigger.current ?? true}
            className="fixed inset-x-0 bottom-0 z-[120] mx-auto max-h-[92dvh] max-w-lg overflow-y-auto overscroll-contain rounded-t-2xl border border-white/10 bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 text-foreground shadow-2xl sm:inset-x-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:px-6"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <DialogTitle ref={reviewHeading} tabIndex={-1} className="text-xl font-black">{t.reviewTitle}</DialogTitle>
              <DialogClose aria-label={t.close} disabled={isPending} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border">
                <X size={18} aria-hidden="true" />
              </DialogClose>
            </div>
            <DialogDescription className="mb-3 rounded-xl bg-white/[0.07] p-3 text-sm font-medium">{t.warning}</DialogDescription>
            {selectedSlot && <ReservationConfirmContent
              slot={selectedSlot}
              advantage={advantage}
              balance={balance}
              locale={locale}
              location={trialLocation}
              isPending={isPending}
              error={reservationError}
              onConfirm={confirmReservation}
              onCancel={() => setIsConfirmSheetOpen(false)}
            />}
          </DialogPopup>
        </DialogPortal>
      </Dialog>
    </div>
  )
}

function ReservationSuccess({ locale, balance, slot, location, titleRef }: {
  locale: string
  balance: number
  slot: ExperienceSlot | null
  location: TrialLocation
  titleRef: RefObject<HTMLHeadingElement | null>
}) {
  const t = impactCopy(locale)
  const date = slot && sampleDate(slot, locale)
  return <section data-lz-credit-receipt className="space-y-2 rounded-2xl border border-lime-300/20 bg-lime-300/[0.07] p-4">
    <h2 ref={titleRef} tabIndex={-1} className="flex items-center gap-2 text-base font-black"><Check size={18} aria-hidden="true" />{t.saved}</h2>
    <p>{t.after} : <ImpactCreditValue value={balance} locale={locale} /></p>
    {date && slot && <p>{t.time} : <time dateTime={slot.startsAt}>{date.date}</time> · {date.time}</p>}
    <Link href="/advantages/balance" prefetch={false} className="inline-flex min-h-11 items-center underline">{t.wallet}</Link>
    <ExperienceLocation location={location} locale={locale} />
    <p>{t.past}</p>
  </section>
}

function ReservationConfirmContent({ slot, advantage, balance, locale, location, isPending, error, onConfirm, onCancel }: {
  slot: ExperienceSlot
  advantage: Advantage
  balance: number
  locale: string
  location: TrialLocation
  isPending: boolean
  error: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const t = impactCopy(locale)
  const { date, time } = sampleDate(slot, locale)
  const remaining = balance - advantage.priceCredits
  const amounts = [[t.before, balance], [t.used, -advantage.priceCredits], [t.after, remaining]] as const
  return <div data-lz-credit-review className="flex flex-col gap-3 pb-2">
    <div><p className="font-bold">{benefitTitle(advantage, locale)}</p><p><time dateTime={slot.startsAt}>{date}</time> · {time}</p></div>
    <ExperienceLocation location={location} locale={locale} />
    <dl className="space-y-1 rounded-xl bg-white/[0.04] p-3 text-sm">
      {amounts.map(([label, amount]) => <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 py-1 last:border-t last:font-black">
        <dt>{label}</dt><dd><ImpactCreditValue value={amount} locale={locale} /></dd>
      </div>)}
    </dl>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={onCancel} disabled={isPending} className="min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-bold">{t.cancel}</button>
      <button type="button" onClick={onConfirm} disabled={isPending || remaining < 0} className="min-h-11 flex-1 rounded-xl bg-lime-300 px-3 py-2 text-sm font-black text-[#0B0F15] disabled:opacity-60">
        {isPending ? <><PendingMark /> {t.pending}</> : t.confirm}
      </button>
    </div>
  </div>
}
