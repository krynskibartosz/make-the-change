import { connection } from 'next/server'
import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { sanitizeReturnTo } from '@/lib/mock/mock-session'
import { getCurrentViewer } from '@/lib/mock/mock-session-server'

type SetupPageProps = {
  searchParams: Promise<{
    returnTo?: string
  }>
}

export default async function SetupPage({ searchParams }: SetupPageProps) {
  await connection()

  if (!isMockDataSource) {
    const locale = await getLocale()
    redirect({ href: '/profile', locale })
  }

  const viewer = await getCurrentViewer()
  const locale = await getLocale()
  const resolvedSearchParams = await searchParams
  const requested = resolvedSearchParams.returnTo
  const returnTo = sanitizeReturnTo(
    typeof requested === 'string' && !/[\\\u0000-\u001f\u007f]/.test(requested) && !requested.startsWith('/onboarding/setup') ? requested : '',
    '/accueil',
  )

  if (!viewer) {
    redirect({ href: `/login?returnTo=${encodeURIComponent(returnTo)}`, locale })
  }

  redirect({ href: returnTo, locale })
}
