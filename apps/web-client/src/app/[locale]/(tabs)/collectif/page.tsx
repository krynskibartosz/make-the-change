import { getLocale } from 'next-intl/server'
import { ContentPending } from '@/components/lisiaro/loading-states'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TabScreen } from '@/app/[locale]/(tabs)/_components/tab-screen'
import { ImpactTab } from '@/app/[locale]/(screens)/impact/_features/impact-tab'
import { ImpactTabHeader } from '@/app/[locale]/(screens)/impact/_features/impact-tab-header'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Collectif | Make the Change',
  }
}

export default async function CollectifPage() {
  const locale = await getLocale()
  return (
    <TabScreen header={<ImpactTabHeader />} className="bg-[#0B0F15]">
      <Suspense fallback={<ContentPending kind="community" locale={locale} />}>
        <ImpactTab />
      </Suspense>
    </TabScreen>
  )
}
