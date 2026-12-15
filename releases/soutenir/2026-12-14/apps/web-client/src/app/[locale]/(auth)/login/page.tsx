import { NetlifyAccountForm } from '@/components/lisiaro/netlify-account-ui'
import { getNetlifyMember, netlifyAccountEnabledForRequest, netlifyGoogleAllowedForRequest } from '@/lib/lisiaro/netlify-account'
import { isMockDataSource } from '@/lib/mock/data-source'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { memberConfig } from '@/lib/lisiaro/member-config'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ account?: string; trial?: string; confirmation?: string; google?: string }> }) {
  await connection()
  const { account, trial, confirmation, google } = await searchParams
  if (account !== 'verified' && trial !== '1' && await netlifyAccountEnabledForRequest()) {
    const locale = await getLocale()
    if (await getNetlifyMember()) redirect('/' + locale + '/member/netlify-account')
    return <NetlifyAccountForm locale={locale} view="login" googleAllowed={await netlifyGoogleAllowedForRequest()} googleFailed={google === 'unavailable'} confirmationFailed={confirmation === 'unavailable'} />
  }
  const memberAccess = Boolean(memberConfig())
  if (memberAccess && account !== 'verified' && trial !== '1') redirect('/' + await getLocale() + '/member/login')
  return <LoginForm memberAccess={memberAccess} trialAvailable={isMockDataSource && process.env.MTC_APP_SURFACE === 'support' && !supportPilotEnabled} verified={supportPilotEnabled || (supportVerifiedAccountEnabled && account === 'verified')} offerVerified={supportVerifiedAccountEnabled && !supportPilotEnabled} />
}
