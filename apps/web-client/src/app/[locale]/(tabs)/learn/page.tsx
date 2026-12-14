import type { Metadata } from 'next'
import { TabScreen } from '@/app/[locale]/(tabs)/_components/tab-screen'
import { LearnTab } from './_features/learn-tab'

export const metadata: Metadata = {
  title: { absolute: process.env.MTC_LISIARO_PREVIEW === '1' ? 'Lisiaro Atlas' : 'Make the Change Learn' },
  description: 'Explore la biodiversité dans l’Atlas du vivant, les parcours guidés et les cours.',
}

export default function LearnPage() {
  return (
    <TabScreen>
      <LearnTab branded={process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE === 'learn'} />
    </TabScreen>
  )
}
