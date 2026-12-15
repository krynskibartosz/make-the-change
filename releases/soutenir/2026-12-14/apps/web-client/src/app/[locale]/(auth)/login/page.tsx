import { headers } from 'next/headers'
import { isMockDataSource } from '@/lib/mock/data-source'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { memberConfigForHost } from '@/lib/lisiaro/member-config'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ account?: string; trial?: string }> }) {
  await connection()
  const { account, trial } = await searchParams
  const memberAccess = Boolean(memberConfigForHost((await headers()).get('host')))
  if (memberAccess && account !== 'verified' && trial !== '1') redirect('/' + await getLocale() + '/member/login')
  return <LoginForm memberAccess={memberAccess} trialAvailable={isMockDataSource && process.env.MTC_APP_SURFACE === 'support' && !supportPilotEnabled} verified={supportPilotEnabled || (supportVerifiedAccountEnabled && account === 'verified')} offerVerified={supportVerifiedAccountEnabled && !supportPilotEnabled} />
}
