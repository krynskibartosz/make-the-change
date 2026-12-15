import { notFound, redirect } from 'next/navigation'
import { NetlifyGoogleFlow } from '@/components/lisiaro/netlify-google-flow'
import { getNetlifyMember, netlifyGoogleAvailableForRequest } from '@/lib/lisiaro/netlify-account'
import { googleLocale, isGoogleAttemptNonce } from '@/lib/lisiaro/netlify-google-rules'

export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false, follow: false }, referrer: 'same-origin' as const }

export default async function MemberGooglePage({ params, searchParams }: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ attempt?: string | string[] }>
}) {
  if (!(await netlifyGoogleAvailableForRequest())) notFound()
  const locale = googleLocale((await params).locale)
  if (await getNetlifyMember()) redirect('/' + locale + '/member/netlify-account')
  const { attempt } = await searchParams
  if (!isGoogleAttemptNonce(attempt)) {
    redirect('/' + locale + '/login?google=unavailable')
  }
  return <NetlifyGoogleFlow locale={locale} nonce={attempt} />
}
