import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { EmptyStateLink, IllustratedEmptyState } from '@/components/lisiaro/illustrated-empty-state'
import { supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import '@/styles/soutenir-commerce-desktop.css'
import { ArrowUpRight, CircleHelp } from 'lucide-react'
import { getLocale } from 'next-intl/server'
import { ImpactCreditValue } from '@/components/currency/impact-credit-value'
import { benefitTitle } from '@/components/currency/impact-credit-copy'
import { ImpactCreditIcon } from '@/components/currency/impact-credit-icon'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockAdvantages } from '../_features/mock-advantages'
import { overlayLisiaroBenefitList } from '@/lib/lisiaro/lisiaro-content-overlay'
import { getImpactCreditsDebit, getReservationByAdvantage, getUnlockedAdvantageIds, type MockCommerceEvent } from '@/lib/mock/mock-commerce'
import { getCurrentMockCommerceEvents } from '@/lib/mock/mock-commerce-server'
import { getCurrentMockPointsTransactions } from '@/lib/mock/mock-member-data-server'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import styles from './impact-wallet.module.css'
import { walletCopy } from './wallet-copy'

type Debit = Extract<MockCommerceEvent, { type: 'ci_redemption' | 'reservation_confirmed' }>

function recordedDate(value: string) {
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : null
}

function isDebit(event: MockCommerceEvent, viewerId: string): event is Debit {
  return (event.type === 'ci_redemption' || event.type === 'reservation_confirmed') &&
    event.userId === viewerId && Number.isSafeInteger(event.costCi) && event.costCi > 0
}

export async function ImpactWallet() {
  const locale = await getLocale()
  const t = walletCopy(locale)
  const verified = isMockDataSource && supportVerifiedAccountEnabled ? await getSupportPilotProfile() : null
  if (verified) {
    const note = locale === 'en' ? 'A real Impact Credits balance is not available in this version.'
      : locale === 'nl' ? 'Een echt saldo met Impactcredits is niet beschikbaar in deze versie.'
      : 'Cette version ne propose pas encore de solde réel de Crédits Impact.'
    return <section className={styles.wallet} data-impact-wallet>
      <header className={styles.heading}>
        <p className={styles.kicker}>{t.wallet}</p>
        <h1>{t.title}</h1>
        <p>{note}</p>
      </header>
      <Link href="/advantages" className={styles.link}>{t.benefits}<ArrowUpRight size={17} aria-hidden="true" /></Link>
    </section>
  }
  const session = isMockDataSource ? await getMockViewerSession() : null
  const [advantages, transactions, events] = await Promise.all([
    overlayLisiaroBenefitList(getMockAdvantages()),
    session ? getCurrentMockPointsTransactions(session.viewerId, session.faction) : [],
    session ? getCurrentMockCommerceEvents() : ([] as MockCommerceEvent[]),
  ])
  const movements = session
    ? events.filter((event): event is Debit => isDebit(event, session.viewerId))
        .sort((a, b) =>
          (recordedDate(b.createdAt) ?? Number.MIN_SAFE_INTEGER) -
          (recordedDate(a.createdAt) ?? Number.MIN_SAFE_INTEGER),
        )
    : []
  const initial = transactions.reduce((sum, entry) => sum + entry.impactDelta, 0)
  const spent = session ? getImpactCreditsDebit(events, session.viewerId) : 0
  const balance = initial - spent
  const unlocked = new Set(getUnlockedAdvantageIds(events, session?.viewerId ?? null))
  const used = new Set(events.flatMap((event) =>
    event.type === 'discount_used' && event.userId === session?.viewerId ? [event.advantageId] : [],
  ))
  const format = new Intl.NumberFormat(locale)
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'Europe/Brussels' })
  const followHref = locale === 'fr' && isMockDataSource && Boolean(process.env.MTC_PILOT_ORIGIN) ? '/fr/mon-suivi-demo' : null

  const browse = (className: string | undefined) => <>
    <a href="#wallet-rewards" className={cn(className, styles.desktopBrowse)}>{t.benefits}<ArrowUpRight size={17} aria-hidden="true" /></a>
    <Link data-lz-pending-link="" href="/advantages/catalog" className={cn(className, styles.mobileBrowse)}>{t.benefits}<ArrowUpRight size={17} aria-hidden="true" /><NavigationPending /></Link>
  </>

  return (
    <section className={styles.wallet} data-impact-wallet>
      <header className={styles.heading}>
        <p className={styles.kicker}>{t.wallet}</p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
      </header>

      <div className={styles.grid}>
        <section className={styles.ticket} aria-label={t.balance}>
          <div className={styles.ticketBody}>
            <div className={styles.ticketTop}>
              <span className={styles.symbol}><ImpactCreditIcon size={28} /></span>
              {isMockDataSource && <span className={styles.mode}>{t.simulation}</span>}
            </div>
            {session ? (
              <>
                <h2 className={styles.ticketLabel}>{t.balance}</h2>
                <p className={styles.amount}><ImpactCreditValue value={balance} locale={locale} /></p>
              </>
            ) : (
              <>
                <h2 className={styles.guest}>{isMockDataSource ? t.guestTitle : t.noLive}</h2>
                {isMockDataSource && <p className={styles.guestNote}>{t.guestNote}</p>}
              </>
            )}
          </div>
          <div className={styles.ticketFooter}>
            {isMockDataSource && !session ? (
              <Link href="/login?returnTo=%2Fadvantages%2Fbalance" prefetch={false} className={styles.button}>{t.signIn}<ArrowUpRight size={17} aria-hidden="true" /></Link>
            ) : (
              browse(styles.button)
            )}
          </div>
        </section>

        <aside className={styles.aside} aria-label={t.how}>
          <CircleHelp size={20} aria-hidden="true" />
          <h2>{t.how}</h2>
          <p>{t.use}</p>
          <div className={styles.rule} />
          <h3>{t.notMoney}</h3>
          <p>{t.restricted} {isMockDataSource && t.demoNote}</p>
          {!session && browse(styles.link)}
          {followHref && session && <a href={followHref} className={styles.link}>{t.follow}<ArrowUpRight size={15} aria-hidden="true" /></a>}
        </aside>

        <section className={styles.offers} data-lz-wallet-offers id="wallet-rewards" tabIndex={-1} aria-labelledby="wallet-rewards-title">
          <header><h2 id="wallet-rewards-title">{t.offers}</h2><p>{t.offersNote}</p></header>
          {advantages.length === 0 ? <IllustratedEmptyState art="avantages" title={t.emptyOffers} compact heading="h3" /> : (
            <ul className={styles.offerGrid}>
              {advantages.map((offer) => {
                const state = offer.status === 'coming_soon' ? t.soon :
                  session && getReservationByAdvantage(events, session.viewerId, offer.id) ? t.reserved :
                  used.has(offer.id) ? t.used :
                  unlocked.has(offer.id) ? t.unlocked :
                  session && balance < offer.priceCredits ? t.insufficient : t.eligible
                return <li key={offer.id}>
                  <Link href={`/advantages/${offer.id}`} className={styles.offer}>
                    {offer.imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={offer.imageUrl} alt="" width={240} height={180} loading="lazy" decoding="async" />
                    ) : <span className={styles.offerPlaceholder}><ImpactCreditIcon size={28} /></span>}
                    <div className={styles.offerCopy}>
                      <p className={styles.offerType}>{offer.type === 'discount' ? t.discount : t.experience} · {offer.partner}</p>
                      <h3>{benefitTitle(offer, locale)}</h3>
                      <p className={styles.offerCost}><ImpactCreditValue value={offer.priceCredits} locale={locale} /></p>
                      <span className={styles.offerState}>{state}</span>
                    </div>
                    <ArrowUpRight className={styles.offerArrow} size={19} aria-hidden="true" />
                  </Link>
                </li>
              })}
            </ul>
          )}
        </section>

        {session && (
          <section className={styles.activity} data-lz-wallet-activity>
            <header><h2>{t.usage}</h2><p>{t.usageNote}</p></header>
            <dl className={styles.summary}>
              <div><dt>{t.start}</dt><dd>{format.format(initial)} {t.units}</dd></div>
              <div><dt>{t.spent}</dt><dd>{format.format(spent)} {t.units}</dd></div>
            </dl>
            <p className={styles.explanation}>{t.arithmetic}</p>
            {movements.length > 0 ? (
              <ul className={styles.movements}>{movements.map((event, index) => {
                const timestamp = recordedDate(event.createdAt)
                const occurredAt = timestamp === null ? null : new Date(timestamp)
                return <li key={`${event.type}-${event.createdAt}-${event.advantageId}-${index}`}>
                  <ImpactCreditIcon size={22} />
                  <div>
                    <strong>{event.type === 'ci_redemption' ? t.redemption : t.reservation}</strong>
                    {occurredAt ? <time className={styles.eventDate} dateTime={occurredAt.toISOString()}>{date.format(occurredAt)}</time> :
                      <span className={styles.eventDate}>{t.unknownDate}</span>}
                  </div>
                  <span>{format.format(-event.costCi)} {t.units}</span>
                </li>
              })}</ul>
            ) : <IllustratedEmptyState art="historique" title={t.empty} compact heading="h3">
              <EmptyStateLink href="/advantages">{t.benefits}</EmptyStateLink>
            </IllustratedEmptyState>}
          </section>
        )}
      </div>
    </section>
  )
}
