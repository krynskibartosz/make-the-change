import { ProfileUtilities } from './profile-utilities'
import { getLocale } from 'next-intl/server'
import { ArrowRight, Bug, Cloud, Droplets, Flame, Gift } from 'lucide-react'
import { CurrencyIcon } from '@/components/currency'
import { Link } from '@/i18n/navigation'
import { getBiodexPreviewData } from '@/lib/api/biodex-preview.service'
import { getFactionTheme } from '@/lib/faction-theme'
import { TabScreen } from '@/app/[locale]/(tabs)/_components/tab-screen'
import { ProfileSettingsHeader } from '@/app/[locale]/(tabs)/profile/_components/profile-settings-header'
import { BioDexCard } from '@/app/[locale]/(tabs)/_components/biodex-card'
import { ImpactCard } from '@/app/[locale]/(tabs)/profile/_components/impact-card'
import { isMockDataSource } from '@/lib/mock/data-source'
import { formatCompact } from '@/lib/formatters'

export default async function AuthenticatedProfile({ profile }: { profile: NonNullable<Awaited<ReturnType<typeof import('@/lib/mock/mock-session-server').getCurrentProfile>>> }) {
  const accentTheme = getFactionTheme(null)
  const name = profile.displayName || "Membre"
  const hasHistory = isMockDataSource && Boolean(process.env.MTC_PILOT_ORIGIN)
  const { unlockedSpecies, lockedSpecies, unlockedCount, totalCount } = await getBiodexPreviewData({
    unlockedLimit: 2,
    lockedLimit: 2,
  })

  const locale = await getLocale()

  return (
    <TabScreen header={<ProfileSettingsHeader href="/profile/settings" />}>
      <div className="min-h-screen text-white">
        <main data-mtc-wide-profile data-mtc-wide-content className="mx-auto w-full max-w-3xl px-4">
          <section className="relative pt-6">
            <div
              className={`pointer-events-none absolute left-1/2 top-12 h-40 w-40 -translate-x-1/2 rounded-full blur-3xl ${accentTheme.accentGlow}`}
              aria-hidden="true"
            />

            <div className="relative z-10 mx-auto mt-4 h-28 w-28 overflow-hidden rounded-full border-4 border-[#0B0F15] shadow-xl">
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" className="h-full w-full object-cover" /> :
                <div aria-hidden="true" className="grid h-full w-full place-items-center bg-muted text-3xl font-bold text-foreground">
                  {name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                </div>}
            </div>

            <h1 className="mt-3 text-center text-3xl font-black tracking-tight text-white">
              {name}
            </h1>


            <div
              className={`mx-auto mt-2 flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${accentTheme.badgeClassName} ${accentTheme.accentText} ${accentTheme.accentShadow}`}
            >
              <Flame className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {profile.streakDays ?? 0} jours de série
            </div>

            <p className="mt-2 text-center text-xs font-medium tracking-wide text-white/60">
              {profile.username ? `@${profile.username}` : 'Profil'}{profile.memberSince ? ` · Membre depuis ${profile.memberSince.slice(0, 4)}` : ''}
            </p>
          </section>

          {isMockDataSource && <p className="mt-4 text-center text-sm text-muted-foreground">Aucune activité réelle n’est enregistrée ici.</p>}
          {hasHistory && <div className="mt-5 flex justify-center">
            <a href="/fr/mon-suivi-demo" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 font-bold text-primary-foreground">Ouvrir Mon suivi <ArrowRight size={16} aria-hidden="true" /></a>
          </div>}
          <ul data-mtc-wide-profile-metrics className="mb-10 mt-8 grid grid-cols-2 gap-3 m-0 p-0 list-none">
            <li>
              <ImpactCard
                icon={<Bug className="h-5 w-5 text-amber-400" aria-hidden="true" />}
                value={formatCompact(profile.beesSaved ?? 0)}
                label="ABEILLES ASSOCIÉES (EST.)"
              />
            </li>

            <li>
              <ImpactCard
                icon={<Droplets className="h-5 w-5 text-orange-400" aria-hidden="true" />}
                value={`${formatCompact(profile.honeyGeneratedKg ?? 0, true)} kg`}
                label="RÉCOLTE ESTIMÉE"
              />
            </li>

            <li>
              <ImpactCard
                icon={<Cloud className="h-5 w-5 text-sky-400" aria-hidden="true" />}
                value={`${formatCompact(profile.co2CapturedKg ?? 0, true)} kg`}
                label="CO₂ ASSOCIÉ"
              />
            </li>

            <li>
              <ImpactCard
                icon={<CurrencyIcon kind="impactCredits" className="h-5 w-5" />}
                value={formatCompact(profile.impactCreditsBalance ?? 0)}
                label="CRÉDITS IMPACT"
                valueClassName="text-amber-400"
              />
            </li>
          </ul>

          <ProfileUtilities locale={locale} withHistory />

          <section className="mb-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-black tracking-tight text-white">Mon BioDex</h2>
              <span className="text-sm font-bold tabular-nums text-white/60">
                ({unlockedCount} / {totalCount})
              </span>
            </div>

            <ul className="-mx-4 flex list-none snap-x gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-0 p-0">
              {unlockedSpecies.map((species) => (
                <li key={species.id}>
                  <BioDexCard
                    species={species}
                    variant="unlocked"
                    href={`/profile/biodex/${species.id}`}
                  />
                </li>
              ))}

              {lockedSpecies.map((species) => (
                <li key={species.id}>
                  <BioDexCard
                    species={species}
                    variant="locked"
                  />
                </li>
              ))}
            </ul>

            <Link
              href="/profile/biodex"
              className="mt-1 inline-flex items-center gap-2 text-sm font-semibold transition-colors text-lime-400"
            >
              Voir la liste complète du BioDex
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>


          {!isMockDataSource && <section
            className={`relative mb-8 mt-10 overflow-hidden rounded-3xl border bg-gradient-to-br p-6 text-center ${accentTheme.accentBorder} ${accentTheme.heroGradient}`}
          >
            <div
              className={`pointer-events-none absolute left-1/2 mt-[-3rem] h-40 w-40 -translate-x-1/2 rounded-full blur-3xl ${accentTheme.accentGlow}`}
              aria-hidden="true"
            />
            <div className="relative z-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                <Gift className={`h-7 w-7 ${accentTheme.accentTextSoft}`} aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-lg font-black text-white">Invitez vos amis</h3>
              <p className="mb-4 mt-2 text-balance text-sm text-white/70">
                Faites grandir le mouvement. Vous recevez chacun{' '}
                <span className={`font-bold ${accentTheme.accentText}`}>une trace BioDex</span>{' '}
                lorsque votre ami rejoint l&apos;aventure et réalise sa première action.
              </p>
              <button
                type="button"
                className="w-full rounded-xl bg-white py-3 font-bold text-black shadow-lg transition-transform active:scale-95"
              >
                Partager mon lien
              </button>
            </div>
          </section>}
        </main>
      </div>
    </TabScreen>
  )
}
