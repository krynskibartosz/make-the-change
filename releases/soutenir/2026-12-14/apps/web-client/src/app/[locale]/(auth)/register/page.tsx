import { NetlifyAccountForm } from '@/components/lisiaro/netlify-account-ui'
import { getNetlifyMember, netlifyAccountEnabledForRequest, netlifyGoogleAllowedForRequest } from '@/lib/lisiaro/netlify-account'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { memberConfig } from '@/lib/lisiaro/member-config'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { RegisterForm } from '@/app/[locale]/(auth)/_components/register-form'

export default async function RegisterPage() {
  await connection()
  if (await netlifyAccountEnabledForRequest()) {
    const locale = await getLocale()
    if (await getNetlifyMember()) redirect('/' + locale + '/member/netlify-account')
    return <NetlifyAccountForm locale={locale} view="register" googleAllowed={await netlifyGoogleAllowedForRequest()} />
  }
  if (memberConfig()?.email) redirect('/' + await getLocale() + '/member/register')
  return publicSupportTrialAvailable ? <LoginForm trialAvailable trialPurpose="register" /> : <RegisterForm />
}
