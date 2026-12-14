import { ProfileUtilities } from './profile-utilities'
import { getLocale } from 'next-intl/server'
import { Bug, Droplets, Wind } from 'lucide-react'
import { CurrencyIcon } from '@/components/currency'
import { Link } from '@/i18n/navigation'
import { getBiodexPreviewData } from '@/lib/api/biodex-preview.service'

import { TabScreen } from '@/app/[locale]/(tabs)/_components/tab-screen'
import { ProfileSettingsHeader } from '@/app/[locale]/(tabs)/profile/_components/profile-settings-header'
import { BioDexCard } from '@/app/[locale]/(tabs)/_components/biodex-card'
import { ImpactCard } from '@/app/[locale]/(tabs)/profile/_components/impact-card'

export default async function GuestProfile() {
  const hasDemoHistory = Boolean(process.env.MTC_PILOT_ORIGIN)
  const { lockedSpecies } = await getBiodexPreviewData({
    unlockedLimit: 0,
    lockedLimit: 4,
    allowFallback: false,
  })

  const locale = await getLocale()

  return (
    <TabScreen header={<ProfileSettingsHeader href="/profile/settings" />}>
      <div className="min-h-screen text-white">
        <main data-mtc-wide-profile data-mtc-wide-content className="mx-auto w-full max-w-3xl">
        <section data-mtc-guest-intro className="flex flex-col items-center px-5 pb-6 pt-8">
          <h1 className="mb-4 text-center text-2xl font-black tracking-tight text-white">Tes soutiens, au même endroit</h1>
          <p className="mx-auto mt-2 max-w-[280px] text-center text-sm leading-relaxed text-white/60">
            Retrouve les projets que tu soutiens, leurs nouvelles et tes avantages.
          </p>
          {hasDemoHistory && <Link data-mtc-desktop href="/mon-suivi-demo" className="mtc-field-action">Ouvrir Mon suivi</Link>}
          <Link
            data-mtc-guest-browse={hasDemoHistory ? true : undefined}
            href="/projects"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-lime-400 px-5 text-sm font-bold text-black"
          >
            Découvrir les projets
          </Link>
          <Link
            href="/login"
            className="mt-6 mb-6 text-sm text-white/40 hover:text-white/60 underline underline-offset-4 transition-colors"
          >
            Se connecter
          </Link>
        </section>

        <ul data-mtc-wide-profile-metrics={hasDemoHistory ? "demo" : ""} className="mx-5 mb-8 grid grid-cols-2 gap-3 m-0 p-0 list-none">
          <li>
            <ImpactCard variant="locked" icon={<Bug className="h-5 w-5 text-amber-400" aria-hidden="true" />} label="ESPÈCES LIÉES" />
          </li>
          <li>
            <ImpactCard variant="locked" icon={<Droplets className="h-5 w-5 text-orange-400" aria-hidden="true" />} label="RÉCOLTE ESTIMÉE" />
          </li>
          <li>
            <ImpactCard variant="locked" icon={<Wind className="h-5 w-5 text-blue-400" aria-hidden="true" />} label="CO₂ ASSOCIÉ" />
          </li>
          <li>
            <ImpactCard
              variant="locked"
              icon={<CurrencyIcon kind="impactCredits" className="h-5 w-5 text-amber-400" />}
              value="—"
              label="CRÉDITS IMPACT"
            />
          </li>
        </ul>

        {hasDemoHistory && <section data-mtc-desktop className="mtc-profile-paths" aria-label="Plus de façons d’explorer">
          <div><p className="mtc-field-kicker">01 / Carnets</p><h2>Retourner sur le terrain</h2><p>Chaque fiche présente ce que le soutien finance et les nouvelles disponibles.</p><Link className="mtc-field-inline" href="/projects">Voir les projets</Link></div>
          <div><p className="mtc-field-kicker">02 / BioDex</p><h2>Découvrir les espèces</h2><p>Comprendre leur rôle et leur lien avec les projets.</p><Link className="mtc-field-inline" href="/profile/biodex">Ouvrir le BioDex</Link></div>
        </section>}
        <section data-mtc-guest-cards={hasDemoHistory ? true : undefined} className="mb-2">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 px-5">
            <h2 className="text-lg font-bold text-white">Découvrez le BioDex</h2>
            <Link href="/profile/biodex" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
              Toutes les espèces
            </Link>
          </div>

          {lockedSpecies.length > 0 && (
            <ul aria-label="Aperçu du BioDex" className="hide-scrollbar flex list-none snap-x gap-4 overflow-x-auto px-5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-0 p-0">
              {lockedSpecies.map((species) => (
                <li key={species.id}>
                  <BioDexCard
                    species={species}
                    variant="locked"
                    href={`/profile/biodex/${species.id}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="px-5"><ProfileUtilities locale={locale} /></div>
      </main>
    </div>
    </TabScreen>
  )
}
