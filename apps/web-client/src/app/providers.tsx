'use client'

import type { Brand } from '@make-the-change/core'
import { AppThemeProvider as ThemeProvider } from '@make-the-change/core/theme-provider'
import { Suspense, type PropsWithChildren } from 'react'
import { Toaster } from '@/components/ui/toaster'

interface ProvidersProps extends PropsWithChildren {
  initialBrand?: Brand
  initialCustomVars?: Record<string, string>
}

export function Providers({ children, initialBrand, initialCustomVars }: ProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...(initialBrand !== undefined ? { initialBrand } : {})}
      {...(initialCustomVars !== undefined ? { initialCustomVars } : {})}
    >
      <Toaster>
        <Suspense fallback={null}>
        </Suspense>
        {children}
      </Toaster>
    </ThemeProvider>
  )
}
