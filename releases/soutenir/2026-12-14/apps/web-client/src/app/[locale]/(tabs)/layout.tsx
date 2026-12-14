import { SupportDesktopNavigation } from '../_components/support-desktop-navigation'
import { Suspense, type PropsWithChildren } from 'react'
import { MobileBottomNav } from '@/app/[locale]/(tabs)/_components/mobile-bottom-nav'

export default function TabsLayout({ children }: PropsWithChildren) {
  const branded = process.env.MTC_LISIARO_PREVIEW === '1'
  const isSoutien = branded && process.env.MTC_APP_SURFACE !== 'learn'
  return (
    <div data-mtc-ui data-mtc-wide-tabs className="min-h-[100dvh] bg-[#0B0F15] text-white">
      {isSoutien && <SupportDesktopNavigation dock />}
      <Suspense fallback={null}>{children}</Suspense>
      {process.env.MTC_APP_SURFACE !== 'learn' && <MobileBottomNav branded={branded} />}
    </div>
  )
}
