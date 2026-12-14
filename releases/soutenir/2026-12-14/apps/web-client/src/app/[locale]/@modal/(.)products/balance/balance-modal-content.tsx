import { ArrowUpRight, Wallet } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { getCurrentMockImpactCreditsBalance, getCurrentMockPointsTransactions } from '@/lib/mock/mock-member-data-server'

const number = new Intl.NumberFormat('fr-BE')
const date = new Intl.DateTimeFormat('fr-BE', { dateStyle: 'medium', timeZone: 'Europe/Brussels' })

export async function BalanceModalContent() {
  const mockSession = isMockDataSource ? await getMockViewerSession() : null
  const [balance, entries] = mockSession
    ? await Promise.all([
        getCurrentMockImpactCreditsBalance(mockSession.viewerId, mockSession.faction),
        getCurrentMockPointsTransactions(mockSession.viewerId, mockSession.faction),
      ])
    : [null, []] as const
  const rows = entries.filter((entry) => entry.impactDelta !== 0)
  const demoHistory = isMockDataSource && Boolean(process.env.MTC_PILOT_ORIGIN)

  return (
    <section className="mx-auto w-full max-w-4xl px-5 pb-12 pt-8 text-foreground sm:px-8 sm:pt-12" lang="fr">
      <Wallet className="mb-4 text-primary" aria-hidden="true" size={28} />
      {isMockDataSource && <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Démonstration</p>}
      <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Crédits Impact</h1>
      <p className="mt-3 max-w-[55ch] leading-relaxed text-muted-foreground">
        {isMockDataSource ? 'Un aperçu des crédits et des avantages liés aux soutiens. Aucun crédit réel n’est émis ici.' :
          'Les Crédits Impact peuvent donner accès à des avantages partenaires.'}
      </p>
      {balance !== null ? <div className="mt-7 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <p className="text-sm font-bold text-muted-foreground">Solde fictif disponible</p>
        <p className="mt-2 text-4xl font-black tabular-nums tracking-tight">{number.format(balance)} <span className="text-base font-semibold">crédits</span></p>
      </div> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/advantages/catalog" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 font-bold text-primary-foreground">Voir les avantages <ArrowUpRight size={16} aria-hidden="true" /></Link>
        {demoHistory && <a href="/fr/mon-suivi-demo" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 font-semibold">Ouvrir Mon suivi</a>}
        {balance === null && <Link href="/login?returnTo=%2Fproducts%2Fbalance" className="inline-flex min-h-11 items-center rounded-full border border-border px-4 font-semibold">Se connecter</Link>}
      </div>
      {rows.length > 0 && <section className="mt-8" aria-labelledby="credits-example-title">
        <h2 id="credits-example-title" className="mb-2 text-xl font-bold">Exemples de mouvements</h2>
        <p className="mb-2 text-sm text-muted-foreground">Ces exemples ne constituent pas le relevé de tes simulations.</p>
        <ul className="divide-y divide-border">{rows.slice(0, 8).map((transaction) => <li key={transaction.id}
          className="flex items-start justify-between gap-4 py-3">
          <div className="min-w-0"><p className="font-semibold">{transaction.label}</p>
            <time className="text-sm text-muted-foreground" dateTime={transaction.createdAt}>{date.format(new Date(transaction.createdAt))}</time></div>
          <p className="shrink-0 font-bold tabular-nums">{transaction.impactDelta > 0 ? '+' : ''}{number.format(transaction.impactDelta)}</p>
        </li>)}</ul>
      </section>}
    </section>
  )
}
