import { isSupportProjectMediaEnabled } from '@/lib/media/project-media-roles'
import { resolveAdvantagePartnerIdentity } from '@/app/[locale]/(screens)/advantages/[id]/_features/advantage-partner-identity'
import { resolveDiscountTerms } from '@/app/[locale]/(screens)/advantages/[id]/_features/discount-terms'
import { overlayLisiaroBenefit } from '@/lib/lisiaro/lisiaro-content-overlay'
import { notFound } from 'next/navigation'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { getMockAdvantageById } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { AdvantageDetail } from '@/app/[locale]/(screens)/advantages/[id]/_features/advantage-detail'
import { getReservationByAdvantage } from '@/lib/mock/mock-commerce'
import { getCurrentMockCommerceEvents } from '@/lib/mock/mock-commerce-server'
import { getCurrentProfile } from '@/lib/mock/mock-session-server'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ slot?: string | string[] }>
}

export default async function AdvantageDetailModalPage({ params, searchParams }: Props) {
  const { id } = await params
  const { slot } = await searchParams
  const advantage = await overlayLisiaroBenefit(id, getMockAdvantageById(id))

  if (!advantage) notFound()

  const [profile, events, publicAdvantage] = await Promise.all([
    getCurrentProfile(),
    getCurrentMockCommerceEvents(),
    resolveAdvantagePartnerIdentity(advantage),
  ])
  const profileId = profile?.id ?? null
  const initialUnlocked =
    profileId !== null &&
    events.some(
      (event) =>
        event.type === 'ci_redemption' &&
        event.userId === profileId &&
        event.advantageId === advantage.id,
    )
  const initialUsed =
    profileId !== null &&
    events.some(
      (event) =>
        event.type === 'discount_used' &&
        event.userId === profileId &&
        event.advantageId === advantage.id,
    )

  const reservation = profileId ? getReservationByAdvantage(events, advantage.id, profileId) : null

  return (
    <FullScreenSlideModal fallbackHref="/advantages" desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined} headerMode="dynamic" title={advantage.title}
      detailHeaderThumbnail={isSupportProjectMediaEnabled() && !publicAdvantage.isTemporaryVisual && publicAdvantage.imageUrl.startsWith('/images/')
        ? { src: publicAdvantage.imageUrl, kind: 'advantage' } : undefined}
    >
      <AdvantageDetail
        advantage={resolveDiscountTerms(publicAdvantage)}
        isConnected={Boolean(profile)}
        initialImpactCredits={profile?.impactCreditsBalance ?? 0}
        initialUnlocked={initialUnlocked}
        initialUsed={initialUsed}
        initialReservationId={reservation?.reservationId ?? null}
        initialReservedSlotId={reservation?.slotId ?? null}
        initialSelectedSlotId={typeof slot === 'string' ? slot : undefined}
      />
    </FullScreenSlideModal>
  )
}
