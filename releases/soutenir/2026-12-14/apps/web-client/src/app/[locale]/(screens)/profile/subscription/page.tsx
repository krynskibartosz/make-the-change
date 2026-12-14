import './subscription-desktop.css'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { PaywallCard } from '@/app/[locale]/(screens)/onboarding/_features/paywall-card'

export default function ProfileSubscriptionPage() {
  if (isMockDataSource) return (
    <FullScreenSlideModal asPage title="Abonnement" fallbackHref="/profile/settings" headerMode="back" className="bg-background text-foreground">
      <section data-lisiaro-subscription-notice lang="fr" className="mx-auto max-w-3xl space-y-4 px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Démonstration</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Le Cercle des Gardiens</h1>
        <p className="max-w-[52ch] leading-relaxed text-muted-foreground">
          Cette formule d’abonnement n’est pas disponible dans la démo. Tu peux explorer les projets et les avantages sans abonnement.
        </p>
        <Link href="/projects" className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 font-bold text-primary-foreground">
          Explorer les projets
        </Link>
      </section>
    </FullScreenSlideModal>
  )
  return (
    <FullScreenSlideModal
      title="Le Cercle des Gardiens"
      fallbackHref="/profile"
      headerMode="dynamic"
      className="bg-[#0B0F15]"
      contentClassName="overflow-y-auto overscroll-contain"
    >
      <PaywallCard mode="dashboard" isModalContent={true} />
    </FullScreenSlideModal>
  )
}
