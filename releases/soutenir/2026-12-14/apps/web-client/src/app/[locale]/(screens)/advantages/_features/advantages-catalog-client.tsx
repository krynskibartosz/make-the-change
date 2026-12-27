import { EmptyStateLink, IllustratedEmptyState, illustratedEmptyCopy } from '@/components/lisiaro/illustrated-empty-state'
import '@/styles/soutenir-commerce-desktop.css'
import '@/app/[locale]/(tabs)/advantages/_features/advantages-editorial.css'
import { AvailableAdvantageCard, AvailableExperienceCard, UpcomingAdvantageCard, desktopCopy } from '@/app/[locale]/(tabs)/advantages/_features/advantage-cards'
import './advantages-catalog.css'

import { ImpactCreditValue } from '@/components/currency/impact-credit-value'
import { impactCopy, benefitTitle } from '@/components/currency/impact-credit-copy'
import { getPathname, Link } from '@/i18n/navigation'
import type { Advantage, AdvantageType } from './mock-advantages'

function typeLabel(type: AdvantageType, locale: string): string | null {
  const t = desktopCopy(locale)
  if (type === 'discount') return t.discount
  if (type === 'experience') return t.experience
  return null
}

function getHref(advantage: Advantage): string {
  return `/advantages/${advantage.id}`
}

type Props = {
  advantages: Advantage[]
  filter?: string
  locale: string
}

export function AdvantagesCatalogClient({ advantages, filter, locale }: Props) {
  const empty = illustratedEmptyCopy(locale)
  const copy = desktopCopy(locale)
  const t = catalogCopy(locale, filter)
  const filtered = filter === 'discount' || filter === 'experience'
  return (<>
    <section data-lz-benefit-catalog data-mtc-advantages aria-labelledby="benefit-catalog-title">
      <div className="mx-auto flex flex-col" data-mtc-advantages-inner>
        <header data-lisiaro-benefit-intro>
          <p className="mtc-desktop-kicker">{t.kicker}</p>
          <h1 id="benefit-catalog-title">{t.title}</h1>
          <p>{copy.intro}</p>
        </header>
        <section data-lisiaro-benefit-available aria-label={copy.discover}>
          <div className="lz-benefit-catalog-strip">
            <p data-benefit-trial>{copy.trial}</p>
            <a href={getPathname({ locale, href: "/advantages/balance" })}>{impactCopy(locale).help}</a>
            {/* Reset to the canonical document, not another parallel-slot catalogue over this one. */}
            {filtered && <a href={getPathname({ locale, href:'/advantages/catalog' })}>{empty.allBenefits}</a>}
          </div>
          {advantages.length ? (
            <ul data-mtc-advantage-grid className="m-0 list-none p-0">
              {advantages.map((advantage) => (
                <li key={advantage.id}>
                  {advantage.status === 'coming_soon' ? <UpcomingAdvantageCard advantage={advantage} locale={locale} /> :
                    advantage.type === 'experience' ? <AvailableExperienceCard advantage={advantage} locale={locale} /> :
                      <AvailableAdvantageCard advantage={advantage} locale={locale} />}
                </li>
              ))}
            </ul>
          ) : (
            <IllustratedEmptyState art="avantages" title={filtered ? empty.benefitsFilter : empty.benefits}
              description={filtered ? undefined : empty.benefitsDescription} heading="h2">
              {!filtered && <EmptyStateLink href="/projects">{empty.projects}</EmptyStateLink>}
            </IllustratedEmptyState>
          )}
        </section>
      </div>
    </section>

    <div data-mtc-wide-benefit-archive className="px-4 pb-24 pt-6">
      <p className="mb-6 text-[14px] font-medium leading-relaxed text-white/50">
        {copy.intro}
      </p>

      {advantages.length === 0 ? (
        <IllustratedEmptyState art={filtered ? 'produits' : 'avantages'}
          title={filtered ? empty.benefitsFilter : empty.benefits}
          description={filtered ? undefined : empty.benefitsDescription}
        >
          <EmptyStateLink href={filtered ? '/advantages/catalog' : '/projects'}>
            {filtered ? empty.allBenefits : empty.projects}
          </EmptyStateLink>
        </IllustratedEmptyState>
      ) : (
        <ul data-mtc-wide-grid className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-6 p-0">
          {advantages.map((advantage) => (
            <li key={advantage.id}>
              <AdvantageCard advantage={advantage} locale={locale} />
            </li>
          ))}
        </ul>
      )}
    </div>
  </>)
}

function AdvantageCard({ advantage, locale }: { advantage: Advantage; locale: string }) {
  const href = getHref(advantage)
  const label = typeLabel(advantage.type, locale)

  return (
    <Link data-lz-commerce-card="advantage"
      href={href}
      className="group flex flex-col gap-2 transition-transform active:scale-[0.98]"
    >
      <div data-lz-commerce-card-media className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-zinc-800">
        <img
          src={advantage.imageUrl}
          alt="" loading="lazy" decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {advantage.imageBadge && (
          <span data-lz-commerce-badge className="absolute left-2 top-2 rounded-full bg-lime-300 px-2.5 py-1 text-[11px] font-black text-[#0B0F15] shadow-sm">
            {advantage.imageBadge}
          </span>
        )}
        {advantage.status === 'coming_soon' && (
          <div data-lz-commerce-soon className="absolute bottom-2 left-2">
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/70 backdrop-blur-sm">
              {desktopCopy(locale).soon}
            </span>
          </div>
        )}
      </div>
      <div data-lz-commerce-card-copy className="mt-2 flex flex-col gap-0.5">
        {label ? (
          <span className="text-xs uppercase tracking-wider text-lime-300/70">
            {label} · {advantage.partner}
          </span>
        ) : (
          <span className="text-xs uppercase tracking-wider text-zinc-400">
            {advantage.partner}
          </span>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold text-white">{benefitTitle(advantage, locale)}</h3>
        <div className="mt-1">
          <ImpactCreditValue value={advantage.priceCredits} locale={locale} className="text-sm font-bold" />
        </div>
      </div>
    </Link>
  )
}

export function catalogCopy(locale: string, filter?: string) {
  const discount = filter === 'discount'
  const experience = filter === 'experience'
  if (locale === 'en') return { kicker:'Impact Credits · Catalogue', title:discount?'Partner discounts':experience?'Partner experiences':'Partner benefits', back:'Back to benefits' }
  if (locale === 'nl') return { kicker:'Impactcredits · Catalogus', title:discount?'Partnerkortingen':experience?'Partnerervaringen':'Partnervoordelen', back:'Terug naar voordelen' }
  return { kicker:'Crédits Impact · Catalogue', title:discount?'Remises partenaires':experience?'Expériences partenaires':'Avantages partenaires', back:'Retour aux avantages' }
}
