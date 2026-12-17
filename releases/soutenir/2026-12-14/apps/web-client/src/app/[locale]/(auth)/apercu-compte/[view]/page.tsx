import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NetlifyAccountForm } from '@/components/lisiaro/netlify-account-ui'

export const metadata: Metadata = {
  title: 'Aperçu compte · Lisiaro',
  robots: { index: false, follow: false, noarchive: true },
}

export default async function AccountCapturePage({params}: {
  params: Promise<{ locale: string; view: string }>
}) {
  const { locale, view } = await params
  if (process.env.MTC_APP_SURFACE !== 'support' || (view !== 'login' && view !== 'register')) notFound()
  return <NetlifyAccountForm locale={locale} view={view} capture />
}
