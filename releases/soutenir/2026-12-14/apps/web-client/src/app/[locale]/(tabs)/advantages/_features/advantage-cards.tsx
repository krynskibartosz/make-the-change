import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { CurrencyAmount } from '@/components/currency'
import { Link } from '@/i18n/navigation'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { Advantage } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'

export function AvailableAdvantageCard({ advantage, locale }: { advantage: Advantage; locale: string }) {
  const copy = desktopCopy(locale)
  return (
    <Link data-lz-pending-link=""
      href={`/advantages/${advantage.id}`}
      className="group block transition active:scale-[0.99]" data-mtc-advantage-card data-lisiaro-benefit-type="offer"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-zinc-800" data-mtc-advantage-photo>
        <img
          src={advantage.imageUrl}
          {...photoSrcSet(advantage.imageUrl, 'advantageCard')}
          loading="lazy"
          decoding="async"
          alt={advantage.title}
          className="h-full w-full object-cover"
        />
        {advantage.imageBadge && (
          <span data-benefit-handheld className="absolute left-2 top-2 rounded-full bg-lime-300 px-2.5 py-1 text-[11px] font-black text-[#0B0F15] shadow-sm">
            {advantage.imageBadge}
          </span>
        )}
        <span data-benefit-desktop data-benefit-badge className="absolute left-2 top-2 rounded-full px-2.5 py-1">{copy.discount}</span>
      </div>
      <span className="mt-5 block px-1" data-mtc-advantage-copy>
        <ArrowRight className="mtc-advantage-arrow" width={18} height={18} aria-hidden="true" />
        <span className="text-[11px] font-bold uppercase text-lime-300/75">
          {advantage.partner}
        </span>
        <span className="mt-1.5 block text-lg font-bold leading-snug text-white" data-mtc-advantage-title>
          {advantage.title}
        </span>
        <span data-benefit-desktop data-benefit-fact>{discountFact(advantage, locale, copy)}</span>
        <span data-benefit-desktop data-benefit-card-line>
          <CurrencyAmount kind="impactCredits" value={advantage.priceCredits} showLabel />
          <span>{copy.seeDiscount} <ArrowRight size={15} aria-hidden /></span>
        </span>
        <span data-benefit-handheld className="mt-2 flex flex-wrap items-center gap-1.5 text-sm font-black text-lime-300" data-lisiaro-benefit-cost>
          <span>Débloquer la remise</span>
          <span aria-hidden="true">·</span>
          <CurrencyAmount
            kind="impactCredits"
            value={advantage.priceCredits}
            className="text-sm font-black"
          />
        </span>
      </span>
    <NavigationPending /></Link>
  )
}

export function AvailableExperienceCard({ advantage, locale }: { advantage: Advantage; locale: string }) {
  const copy = desktopCopy(locale)
  const availableSlots = advantage.slots?.filter((s) => s.status !== 'full').length ?? 0

  return (
    <Link data-lz-pending-link=""
      href={`/advantages/${advantage.id}`}
      className="group block transition active:scale-[0.99]" data-mtc-advantage-card data-lisiaro-benefit-type="experience"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-zinc-800" data-mtc-advantage-photo>
        <img
          src={advantage.imageUrl}
          {...photoSrcSet(advantage.imageUrl, 'advantageCard')}
          loading="lazy"
          decoding="async"
          alt={advantage.title}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white/75 backdrop-blur-sm">
          <span data-benefit-handheld>Expérience</span><span data-benefit-desktop data-benefit-badge>{copy.experience}</span>
        </span>
      </div>
      <span className="mt-5 block px-1" data-mtc-advantage-copy>
        <ArrowRight className="mtc-advantage-arrow" width={18} height={18} aria-hidden="true" />
        <span className="text-[11px] font-bold uppercase text-lime-300/75">
          {advantage.partner}
        </span>
        <span className="mt-1.5 block text-lg font-bold leading-snug text-white" data-mtc-advantage-title>
          {advantage.title}
        </span>
        {advantage.details && (
          <span data-benefit-fact className="mt-1 block text-[12px] font-medium text-white/45">
            {advantage.details}
          </span>
        )}
        <span data-benefit-desktop data-benefit-card-line>
          <CurrencyAmount kind="impactCredits" value={advantage.priceCredits} showLabel />
          <span>{copy.seeExperience} <ArrowRight size={15} aria-hidden /></span>
        </span>
        <span data-benefit-handheld className="mt-2 flex flex-wrap items-center gap-1.5 text-sm font-black text-lime-300" data-lisiaro-benefit-cost>
          <span>Réserver</span>
          <span aria-hidden="true">·</span>
          <CurrencyAmount
            kind="impactCredits"
            value={advantage.priceCredits}
            className="text-sm font-black"
          />
        </span>
        {availableSlots > 0 && (
          <span data-benefit-handheld className="mt-1 block text-[12px] font-medium text-white/40">
            {availableSlots} créneau{availableSlots > 1 ? 'x' : ''} disponible
            {availableSlots > 1 ? 's' : ''}
          </span>
        )}
      </span>
    <NavigationPending /></Link>
  )
}


export function desktopCopy(locale: string) {
  if (locale === 'en') return { intro:'Explore partner experiences and discounts you can try with Impact Credits.', walletTitle:'Impact Credits', balanceTitle:'Your balance', walletNote:'Use credits for benefits, not as money.', discover:'Explore benefits', trial:'Trial only: no purchase or real booking.', shop:'Partner shop · pay in euros', experience:'Experience', discount:'Discount', seeExperience:'View the experience', seeDiscount:'View the offer', eligible:'off the eligible product', general:'Discount on the eligible product' }
  if (locale === 'nl') return { intro:'Ontdek ervaringen en kortingen die je met Impactcredits kunt proberen.', walletTitle:'Impactcredits', balanceTitle:'Je saldo', walletNote:'Voor voordelen, niet inwisselbaar voor geld.', discover:'Ontdek de voordelen', trial:'Enkel een proef: geen aankoop of echte reservering.', shop:'Partnerwinkel · betalen in euro', experience:'Ervaring', discount:'Korting', seeExperience:'Bekijk de ervaring', seeDiscount:'Bekijk het aanbod', eligible:'korting op het geselecteerde product', general:'Korting op het geselecteerde product' }
  return { intro:'Découvre des expériences et des remises à essayer avec tes Crédits Impact.', walletTitle:'Crédits Impact', balanceTitle:'Ton solde', walletNote:'Utilise-les pour les avantages, pas comme de l’argent.', discover:'À découvrir', trial:'Parcours d’essai : aucun achat ni réservation réelle.', shop:'Boutique partenaire · acheter en euros', experience:'Expérience', discount:'Remise', seeExperience:'Voir la visite', seeDiscount:'Voir la remise', eligible:'sur le produit éligible', general:'Remise sur le produit éligible' }
}

function discountFact(advantage: Advantage, locale:string, copy:ReturnType<typeof desktopCopy>) {
  const bps = advantage.simulationDiscountBps
  if (typeof bps !== 'number' || bps <= 0 || bps > 10000) return copy.general
  return `−${new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2}).format(bps/10000)} ${copy.eligible}`
}

export function UpcomingAdvantageCard({ advantage }: { advantage: Advantage }) {
  return (
    <Link data-lz-pending-link=""
      href={`/advantages/${advantage.id}`}
      className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-2.5 transition active:scale-[0.99]"
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
        <img
          src={advantage.imageUrl}
          {...photoSrcSet(advantage.imageUrl, 'small')}
          loading="lazy"
          decoding="async"
          alt={advantage.title}
          className="h-full w-full object-cover"
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-1 text-[9px] font-bold uppercase text-white/75">
          Bientôt
        </span>
      </div>
      <span className="min-w-0 flex-1">
        <span className="text-[10px] font-bold uppercase text-lime-300/70">
          {advantage.partner}
        </span>
        <span className="mt-1 block text-sm font-bold leading-snug text-white">
          {advantage.title}
        </span>
        <span className="mt-1 block text-[12px] font-medium leading-snug text-white/48">
          Dates et réservation à confirmer.
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-white/28" aria-hidden="true" />
    <NavigationPending /></Link>
  )
}
