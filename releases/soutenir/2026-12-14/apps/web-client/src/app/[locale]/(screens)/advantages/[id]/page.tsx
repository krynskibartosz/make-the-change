import { isSupportProjectMediaEnabled } from '@/lib/media/project-media-roles'
import { getLocale } from 'next-intl/server'
import {publishedLisiaroItem} from '@/lib/lisiaro/lisiaro-data'
import {PublishedEditorialDetails} from '@/components/lisiaro/published-editorial-details'
import { resolveAdvantagePartnerIdentity } from './_features/advantage-partner-identity'
import { resolveDiscountTerms } from './_features/discount-terms'
import { overlayLisiaroBenefit } from '@/lib/lisiaro/lisiaro-content-overlay'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getReservationByAdvantage } from '@/lib/mock/mock-commerce'
import { getCurrentMockCommerceEvents } from '@/lib/mock/mock-commerce-server'
import { getCurrentProfile } from '@/lib/mock/mock-session-server'
import { getMockAdvantageById } from '../_features/mock-advantages'
import { AdvantageDetail } from './_features/advantage-detail'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ slot?: string | string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const advantage = await overlayLisiaroBenefit(id, getMockAdvantageById(id))
  return {
    title: advantage ? `${advantage.title}` : 'Avantage partenaire',
  }
}

export default async function AdvantageDetailPage({ params, searchParams }: Props) {
  const { id } = await params
  const { slot } = await searchParams
  const advantage = await overlayLisiaroBenefit(id, getMockAdvantageById(id))

  if (!advantage) notFound()
  const locale=await getLocale()
  const published=locale==='fr'?await publishedLisiaroItem('benefit',id):null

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
    <Screen
      className="bg-[#0B0F15]"
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      desktopBreadcrumb={{
        title: advantage.title,
        fallbackHref: '/advantages',
        thumbnail: isSupportProjectMediaEnabled() && !publicAdvantage.isTemporaryVisual && publicAdvantage.imageUrl.startsWith('/images/')
          ? { src: publicAdvantage.imageUrl, kind: 'advantage' }
          : undefined,
      }}
    >
      <AdvantageDetail
        advantage={resolveDiscountTerms(publicAdvantage)}
        showFloatingBack
        isConnected={Boolean(profile)}
        initialImpactCredits={profile?.impactCreditsBalance ?? 0}
        initialUnlocked={initialUnlocked}
        initialUsed={initialUsed}
        initialReservationId={reservation?.reservationId ?? null}
        initialReservedSlotId={reservation?.slotId ?? null}
        initialSelectedSlotId={typeof slot === 'string' ? slot : undefined}
      />
      {published?.editorial && <div className='mx-auto max-w-5xl px-5 py-5'><PublishedEditorialDetails kind='benefit' fields={published.editorial} locale={locale} /></div>}
    </Screen>
  )
}
