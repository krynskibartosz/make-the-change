import { IllustratedEmptyState, illustratedEmptyCopy } from '@/components/lisiaro/illustrated-empty-state'
import '@/styles/soutenir-commerce-desktop.css'
import './advantages-editorial.css'
import { ArrowRight, ChevronRight, Crown, ShoppingBag, Ticket } from 'lucide-react'
import { ImpactCreditValue } from '@/components/currency/impact-credit-value'
import { impactCopy } from '@/components/currency/impact-credit-copy'
import { Link } from '@/i18n/navigation'
import type { AdvantagesData } from './advantages-data'
import { ImpactCreditsFloatingBadge } from './impact-credits-floating-badge'
import { AvailableAdvantageCard, AvailableExperienceCard, UpcomingAdvantageCard, desktopCopy } from './advantage-cards'


import type { ReactNode } from 'react'
import { ContentPending } from '@/components/lisiaro/loading-states'
import { NavigationPending } from '@/components/lisiaro/navigation-pending'

type Viewer = { isConnected: boolean; impactCredits: number }

export function AdvantagesShell({ locale, wallet, badges, children }: { locale: string; wallet: ReactNode; badges: ReactNode; children: ReactNode }) {
  const copy = desktopCopy(locale)
  return (
    <section data-mtc-advantages className="relative isolate w-full overflow-x-hidden pb-32 pt-[max(1.75rem,env(safe-area-inset-top))] md:pb-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-9 px-4" data-mtc-advantages-inner>
        <header className="px-1 pt-2" data-mtc-advantages-heading>
          <div data-lisiaro-benefit-intro>
          <p className="mtc-desktop-kicker">Lisiaro · {impactCopy(locale).unit}</p>
          <h1 className="text-[26px] font-black tracking-tight text-white">
            {locale === 'en' ? 'Partner benefits' : locale === 'nl' ? 'Partnervoordelen' : 'Avantages partenaires'}
          </h1>
          <p className="mt-2 text-[15px] font-medium leading-relaxed text-white/60">
            <span data-benefit-handheld>{copy.intro}</span>
            <span data-benefit-desktop>{copy.intro}</span>
          </p>
          <Link data-benefit-handheld
            href="/projects"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-black text-lime-300"
          >
            Découvrir les projets
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          </div>

          {wallet}
        </header>
        {badges}
        {children}
      </div>
    </section>
  )
}

export function AdvantagesWallet({ locale, isConnected, impactCredits }: Viewer & { locale: string }) {
  const balanceCopy = locale === 'en'
    ? ['Your Impact Credits', 'Credits unlock partner benefits. They cannot be exchanged for cash.', 'View your balance', 'How credits work']
    : locale === 'nl'
      ? ['Je impactcredits', 'Met credits ontgrendel je partnervoordelen. Je kunt ze niet inwisselen voor geld.', 'Bekijk je saldo', 'Hoe credits werken']
      : ['Tes Crédits Impact', 'Les crédits donnent accès à des avantages partenaires. Tu ne peux pas les convertir en argent.', 'Voir mon solde', 'Comprendre les crédits']

  const copy = desktopCopy(locale)
  return (
    <>
    <div data-benefit-handheld>
      <Link href="/advantages/balance" data-lz-mobile-benefit-balance
        className="mt-4 inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-border px-3 py-2 text-sm font-bold">
        <span>{isConnected ? impactCopy(locale).before : impactCopy(locale).help}</span>
        {isConnected && <ImpactCreditValue value={impactCredits} locale={locale} />}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
    <aside data-lisiaro-benefit-balance>
            <span className="lz-benefit-ticket"><Ticket size={21} strokeWidth={1.75} aria-hidden /></span>
            <div data-benefit-wallet-copy>
              <h2>{isConnected ? copy.balanceTitle : copy.walletTitle}</h2>
              {isConnected ? <p><ImpactCreditValue value={impactCredits} locale={locale} /></p> : <p>{copy.walletNote}</p>}
              <Link href="/advantages/balance" data-lz-pending-link="">{isConnected ? balanceCopy[2] : balanceCopy[3]} <ArrowRight size={16} aria-hidden /><NavigationPending /></Link>
            </div>
          </aside>
    </>
  )
}

export function AdvantagesWalletFallback() {
  return <aside data-lisiaro-benefit-balance data-lz-wallet-placeholder aria-hidden="true">
    <i data-lz-pending-mark /><div data-lz-loading-copy><i /><i /></div>
  </aside>
}

export function AvailableBenefitsFallback({ locale }: { locale: string }) {
  const copy = desktopCopy(locale)
  return <section data-lisiaro-benefit-available>
    <h2 className="mb-4 px-1 text-xl font-black tracking-tight text-white">
      <span data-benefit-handheld>{locale === 'en' ? 'Available now' : locale === 'nl' ? 'Nu beschikbaar' : 'Disponible maintenant'}</span><span data-benefit-desktop>{copy.discover}</span>
    </h2>
    <p data-benefit-desktop data-benefit-trial>{copy.trial}</p>
    <ContentPending kind="offers" locale={locale} />
  </section>
}

export function AdvantagesFloatingBalance({ isConnected, impactCredits }: Viewer) {
  return isConnected ? <ImpactCreditsFloatingBadge impactCredits={impactCredits} /> : null
}

export function AdvantagesMembership({ locale, isConnected }: { locale: string; isConnected: boolean }) {
  if (!isConnected) return null
  return (
    <Link
          href="/profile/subscription"
          data-lisiaro-benefit-membership
          className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-foreground"
        >
          <Crown size={18} className="text-primary" aria-hidden />
          <span className="min-w-0 flex-1 text-sm font-semibold">
            {locale === 'en' ? 'Ambassador programme' : locale === 'nl' ? 'Ambassadeursprogramma' : 'Programme Ambassadeur'}
          </span>
          <ChevronRight size={16} aria-hidden />
        </Link>
  )
}

export function AdvantagesOffers({ data, locale, membership }: { data: AdvantagesData; locale: string; membership: ReactNode }) {
  const availableAdvantages = data.availableAdvantages.filter(advantage => advantage.status === 'available')
  const upcomingAdvantages = data.availableAdvantages.filter(advantage => advantage.status === 'coming_soon')
  const copy = desktopCopy(locale)
  const empty = illustratedEmptyCopy(locale)
  return <>
        <section data-lisiaro-benefit-available>
          <h2 className="mb-4 px-1 text-xl font-black tracking-tight text-white">
            <span data-benefit-handheld>{locale === 'en' ? 'Available now' : locale === 'nl' ? 'Nu beschikbaar' : 'Disponible maintenant'}</span><span data-benefit-desktop>{copy.discover}</span>
          </h2>
          <p data-benefit-desktop data-benefit-trial>{copy.trial}</p>
          {availableAdvantages.length === 0 ? (
            <IllustratedEmptyState art="avantages" title={empty.benefits} description={empty.benefitsDescription} heading="h3" />
          ) : <ul className="m-0 flex list-none flex-col gap-12 p-0" data-mtc-advantage-grid>
            {availableAdvantages.map((advantage) => (
              <li key={advantage.id}>
                {advantage.type === 'experience' ? (
                  <AvailableExperienceCard advantage={advantage} locale={locale} />
                ) : (
                  <AvailableAdvantageCard advantage={advantage} locale={locale} />
                )}
              </li>
            ))}
          </ul>}
        </section>

        <Link
          href="/products"
          data-lisiaro-benefit-shop=""
          className="flex items-center gap-4 rounded-2xl bg-white/[0.04] px-4 py-4 transition-opacity active:opacity-70"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-lime-300">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-white"><span data-benefit-handheld>Boutique partenaire</span><span data-benefit-desktop>{copy.shop}</span></span>
            <span className="mt-1 block text-[13px] font-medium leading-snug text-white/50">
              Coffrets et produits vendus en euros par les partenaires.
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-white/30" aria-hidden="true" />
        </Link>

        {membership}
        {upcomingAdvantages.length > 0 && (
          <section>
            <h2 className="mb-1 px-1 text-xl font-black tracking-tight text-white">
              Bientôt disponible
            </h2>
            <p className="mb-4 px-1 text-[13px] font-medium text-white/48">
              Des expériences partenaires seront proposées lorsque leurs dates seront confirmées.
            </p>
            <ul className="m-0 list-none p-0">
              {upcomingAdvantages.map((advantage) => (
                <li key={advantage.id}>
                  <UpcomingAdvantageCard advantage={advantage} locale={locale} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <p data-lisiaro-benefit-note className="pb-2 text-center text-[11px] font-medium leading-relaxed text-white/25">
          {impactCopy(locale).gain}
        </p>

  </>
}
