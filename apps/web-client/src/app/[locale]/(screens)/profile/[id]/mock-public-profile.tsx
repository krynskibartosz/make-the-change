import {
  ArrowRight,
  Bug,
  Droplets,
  Flame,
  Gift,
  Lock,
  Settings,
  Sparkles,
  Sprout,
  Wind,
} from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { getBiodexPreviewData } from '@/lib/api/biodex-preview.service'
import { getFactionTheme } from '@/lib/faction-theme'
import type { Profile } from '@/lib/domain/types'

type MockPublicProfilePageProps = {
  profile: Profile
  isOwnProfile: boolean
}

export async function MockPublicProfilePage({ profile, isOwnProfile }: MockPublicProfilePageProps) {
  const accentTheme = getFactionTheme(null)
  const { unlockedSpecies, lockedSpecies, unlockedCount, totalCount } = await getBiodexPreviewData({
    unlockedLimit: 2,
    lockedLimit: 2,
  })

  return (
    <div className="min-h-screen bg-[#0B0F15] pb-32 text-white">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0B0F15]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-end px-4">
          {isOwnProfile ? (
            <Link
              href="/profile/settings"
              aria-label="Paramètres"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 transition-colors hover:bg-white/10"
            >
              <Settings className="h-5 w-5" />
            </Link>
          ) : (
            <div className="w-10" />
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4">
        {/* Avatar + Identity */}
        <section className="relative pt-6">
          <div
            className={`pointer-events-none absolute left-1/2 top-12 h-40 w-40 -translate-x-1/2 rounded-full blur-3xl ${accentTheme.accentGlow}`}
          />
          <div className="relative z-10 mx-auto mt-4 h-28 w-28 overflow-hidden rounded-full border-4 border-[#0B0F15] shadow-xl">
            <img
              src={
                profile.avatarUrl ||
                'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?auto=format&fit=crop&w=320&q=80'
              }
              alt={`Avatar de ${profile.displayName}`}
              className="h-full w-full object-cover"
            />
          </div>

          <h1 className="mt-3 text-center text-3xl font-black tracking-tight text-white">
            {profile.displayName}
          </h1>

          <div
            className={`mx-auto mt-2 flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${accentTheme.badgeClassName} ${accentTheme.accentText} ${accentTheme.accentShadow}`}
          >
            <Flame className="h-3.5 w-3.5 fill-current" />
            {profile.streakDays} jours de serie
          </div>

          <p className="mt-2 text-center text-xs font-medium tracking-wide text-white/60">
            @{profile.username} • Membre depuis {profile.memberSince.slice(0, 4)}
          </p>
        </section>

        {/* Stats Grid */}
        <section className="mb-10 mt-8 grid grid-cols-2 gap-3">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/5 p-4 text-center">
            <Bug className="h-5 w-5 text-amber-400" />
            <div className="mt-2 text-2xl font-black tabular-nums text-white">
              {profile.beesSaved.toLocaleString('fr-FR')}
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-widest text-white/50">ABEILLES ASSOCIÉES</div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/5 p-4 text-center">
            <Droplets className="h-5 w-5 text-orange-400" />
            <div className="mt-2 text-2xl font-black tabular-nums text-white">
              {profile.honeyGeneratedKg.toLocaleString('fr-FR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              kg
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-widest text-white/50">RÉCOLTE ESTIMÉE</div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/5 p-4 text-center">
            <Wind className="h-5 w-5 text-blue-400" />
            <div className="mt-2 text-2xl font-black tabular-nums text-white">
              {profile.co2CapturedKg.toLocaleString('fr-FR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              kg
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-widest text-white/50">CO₂ ASSOCIÉ</div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/5 p-4 text-center">
            <Sparkles className={`h-5 w-5 ${accentTheme.accentText}`} />
            <div className={`mt-2 text-2xl font-black tabular-nums ${accentTheme.accentText}`}>
              {profile.impactCreditsBalance.toLocaleString('fr-FR')}
            </div>
                <div className="mt-1 text-[10px] uppercase tracking-widest text-white/50">CREDITS IMPACT</div>
          </div>
        </section>

        {/* BioDex */}
        <section className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black tracking-tight text-white">BioDex</h2>
            <span className="text-sm font-bold tabular-nums text-white/60">
              ({unlockedCount} / {totalCount})
            </span>
          </div>

          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {unlockedSpecies.map((species) => (
              <Link
                key={species.id}
                href={`/profile/biodex/${species.id}`}
                className="relative w-40 shrink-0 snap-center rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <span className="inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-400">
                  {species.rarity}
                </span>
                <div className="mt-3 aspect-square overflow-hidden rounded-xl bg-black/20">
                  <img src={species.image} alt={species.name} className="h-full w-full object-cover" />
                </div>
                <p className="mt-3 text-sm font-bold text-white">{species.name}</p>
              </Link>
            ))}

            {lockedSpecies.map((species) => (
              <button
                key={species.id}
                type="button"
                className="relative w-40 shrink-0 snap-center rounded-2xl border border-white/10 bg-white/5 p-4 text-left"
              >
                <span className="absolute right-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/30">
                  <Lock className="h-3.5 w-3.5 text-white/55" />
                </span>
                <span className="inline-flex rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white/40">
                  Verrouille
                </span>
                <div className="mt-3 aspect-square overflow-hidden rounded-xl bg-black/30">
                  <img
                    src={species.image}
                    alt={species.name}
                    className="h-full w-full scale-105 object-cover grayscale contrast-125 opacity-40 blur-[2px] transition-all duration-700"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-white/60">{species.name}</p>
              </button>
            ))}
          </div>

          <Link
            href="/profile/biodex"
            className="mt-1 inline-flex items-center gap-2 text-sm font-semibold transition-colors text-lime-400"
          >
            Voir la liste complète du BioDex
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {/* Invite section — own profile only */}
        {isOwnProfile ? (
          <section
            className={`relative mb-8 mt-10 overflow-hidden rounded-3xl border bg-gradient-to-br p-6 text-center ${accentTheme.accentBorder} ${accentTheme.heroGradient}`}
          >
            <div
              className={`pointer-events-none absolute left-1/2 mt-[-3rem] h-40 w-40 -translate-x-1/2 rounded-full blur-3xl ${accentTheme.accentGlow}`}
            />
            <div className="relative z-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                <Gift className={`h-7 w-7 ${accentTheme.accentTextSoft}`} />
              </div>
              <h3 className="mt-3 text-lg font-black text-white">Invitez vos amis</h3>
              <p className="mb-4 mt-2 text-balance text-sm text-white/70">
                Faites grandir le mouvement. Gagnez{' '}
                <span className={`font-bold ${accentTheme.accentText}`}>une trace BioDex</span>{' '}
                chacun pour chaque ami parrainé.
              </p>
              <button
                type="button"
                className="w-full rounded-xl bg-white py-3 font-bold text-black shadow-lg transition-transform active:scale-95"
              >
                Partager mon lien
              </button>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  )
}
