import type { PropsWithChildren } from 'react'
import { MainContent } from '@/components/layout/main-content'

export default function SiteLayout({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <MainContent>{children}</MainContent>
    </div>
  )
}
