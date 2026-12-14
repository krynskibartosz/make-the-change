import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { SupportDesktopBreadcrumb, SupportDesktopNavigation, type DetailBreadcrumbThumbnail, type SupportSection } from '../../_components/support-desktop-navigation'

type ScreenProps = {
  children: ReactNode
  desktopSection?: SupportSection
  desktopBreadcrumb?: { title: string; fallbackHref: string; settingsTrail?: boolean; thumbnail?: DetailBreadcrumbThumbnail }
  header?: ReactNode
  className?: string
  headerClassName?: string
  contentClassName?: string
  onScroll?: React.UIEventHandler<HTMLDivElement>
  contentRef?: React.Ref<HTMLDivElement>
}

export function Screen({
  header,
  desktopSection,
  desktopBreadcrumb,
  children,
  className,
  headerClassName,
  contentClassName,
  onScroll,
  contentRef,
}: ScreenProps) {
  return (
    <div data-mtc-wide-screen data-mtc-desktop-screen={desktopSection || undefined} className={cn('fixed inset-0 z-40 bg-[#0B0F15]', className)}>
      {desktopSection && (
        <div data-mtc-desktop-detail-chrome>
          <SupportDesktopNavigation section={desktopSection} />
          {desktopBreadcrumb && <SupportDesktopBreadcrumb section={desktopSection} {...desktopBreadcrumb} />}
        </div>
      )}
      {header && (
        <header data-mtc-wide-screen-header
          className={cn(
            'fixed left-0 right-0 top-0 z-50 border-b border-white/5 bg-background/80 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-lg',
            headerClassName,
          )}
        >
          <div data-mtc-wide-screen-header-inner className="mx-auto flex h-12 max-w-3xl items-center">{header}</div>
        </header>
      )}
      <div data-mtc-wide-screen-scroll
        ref={contentRef}
        onScroll={onScroll}
        className={cn(
          'h-[100dvh] w-full overflow-y-auto overflow-x-hidden overscroll-y-contain',
          header ? 'pt-[calc(3.5rem+max(0.75rem,env(safe-area-inset-top)))]' : 'pt-0',
          'pb-[max(1.5rem,env(safe-area-inset-bottom))]', // Pas de marge pour la Bottom Nav ici !
          contentClassName,
        )}
      >
        {children}
      </div>
    </div>
  )
}
