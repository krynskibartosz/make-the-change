import { NetlifyAccountCallback } from '@/components/lisiaro/netlify-account-callback'
import { netlifyIdentityEnabled } from '@/lib/lisiaro/netlify-account'
import { defaultLocale, isLocale, locales, type Locale } from '@make-the-change/core/i18n'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import type { PropsWithChildren } from 'react'
import { Providers } from '@/app/providers'
import { cookies } from 'next/headers'
import { StripeSandboxProvider } from '@/lib/lisiaro/stripe-sandbox-client'
import { getStripeSandboxConfig, getStripeSandboxViewer, stripeSandboxCookie } from '@/lib/lisiaro/stripe-sandbox-security'
import { ErrorBoundary } from '@/components/ui/error-boundary'
import { getPublicAppUrl } from '@/lib/public-url'
import { supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import '@/app/globals.css'
import '@/styles/support-light.css'
import '@/styles/lisiaro-preview.css'
import '@/styles/soutenir-desktop-navigation.css'
import '@/styles/soutenir-surface.css'
import '@/styles/soutenir-loading.css'
import '@/styles/netlify-mobile-badge-clearance.css'

const brandedPreview = process.env.MTC_LISIARO_PREVIEW === '1'
const appName = brandedPreview ? (process.env.MTC_APP_SURFACE === 'learn' ? 'Lisiaro Atlas' : 'Lisiaro') : 'Make the Change'

export const metadata: Metadata = {
  ...(brandedPreview ? { robots: { index: false, follow: false } } : {}),
  ...(brandedPreview && process.env.MTC_APP_SURFACE !== 'learn' ? {
    applicationName: 'Lisiaro',
    manifest: '/brand/lisiaro-support.webmanifest?v=corridor-v2',
    icons: {
      icon: [
        { url: '/brand/lisiaro-support-32.png?v=corridor-v2', type: 'image/png', sizes: '32x32' },
        { url: '/brand/lisiaro-support.svg?v=corridor-v2', type: 'image/svg+xml', sizes: 'any' },
      ],
      apple: { url: '/brand/lisiaro-support-180.png?v=corridor-v2', sizes: '180x180' },
    },
  } : {}),
  metadataBase: new URL(
    getPublicAppUrl(),
  ),
  title: {
    template: `%s | ${appName}`,
    default: appName,
  },
}

// viewport-fit=cover est requis pour que env(safe-area-inset-top/bottom) 
// retourne les vraies valeurs sur iOS Safari (encoche, Dynamic Island).
// Sans cela, env() retourne 0 et les backgrounds ne couvrent pas la barre d'état.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

type LocaleLayoutProps = PropsWithChildren<{
  params: Promise<{ locale: string }>
  modal: React.ReactNode
}>

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, modal, params }: LocaleLayoutProps) {
  const resolvedParams = await params
  const locale: Locale = isLocale(resolvedParams.locale) ? resolvedParams.locale : defaultLocale

  if (resolvedParams.locale !== locale) {
    notFound()
  }

  setRequestLocale(locale)
  const allMessages = await getMessages({ locale })
  const { brand_guidelines: _internalBrandGuidelines, ...sharedMessages } = allMessages
  // Studio ships separately. Keep its strings on the server for this public surface.
  const { admin: _studioMessages, ...supportMessages } = sharedMessages
  const clientMessages = brandedPreview && process.env.MTC_APP_SURFACE === 'support'
    ? supportMessages
    : sharedMessages

  const sandbox = getStripeSandboxConfig()
  const sandboxAccess = sandbox && getStripeSandboxViewer(sandbox, (await cookies()).get(stripeSandboxCookie)?.value)
  const content = (
    <>
      {brandedPreview && process.env.MTC_APP_SURFACE !== 'learn'
        ? <div id="lisiaro-page-layer" className="contents">{children}</div>
        : children}
      {modal}
      {netlifyIdentityEnabled && <NetlifyAccountCallback locale={locale} />}
    </>
  )
  return (
    <html
      lang={locale}
      data-lz-netlify-badge={brandedPreview && process.env.NEXT_PUBLIC_LISIARO_RESERVE_BADGE === "1" ? "" : undefined}
      suppressHydrationWarning
      className="m-0 p-0 w-full h-full"
      data-lisiaro={process.env.MTC_LISIARO_PREVIEW === '1' ? (process.env.MTC_APP_SURFACE === 'learn' ? 'learn' : 'support') : undefined}
    >
      <body
        data-support-verified-portrait={brandedPreview && supportVerifiedAccountEnabled ? 'true' : undefined}
        data-mtc-surface={process.env.MTC_APP_SURFACE === 'learn' ? 'learn' : 'support'}
        className={`m-0 p-0 bg-background text-foreground w-full h-full ${inter.className} ${inter.variable}`}
      >
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <Providers>
            <ErrorBoundary>
              {sandboxAccess ? <StripeSandboxProvider>{content}</StripeSandboxProvider> : content}
            </ErrorBoundary>
          </Providers>
        </NextIntlClientProvider>
        {!brandedPreview && <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Make the Change',
            url:
              getPublicAppUrl(),
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${getPublicAppUrl()}/projects?search={search_term_string}`,
              },
              'query-input': 'required name=search_term_string',
            },
          })}
        </script>}
        {!brandedPreview && <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Make the Change',
            url:
              getPublicAppUrl(),
            logo: `${getPublicAppUrl()}/icon.png`,
          })}
        </script>}
      </body>
    </html>
  )
}
