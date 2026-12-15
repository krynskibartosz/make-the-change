import { headers } from 'next/headers'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { memberConfigForHost } from '@/lib/lisiaro/member-config'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { ForgotPasswordForm } from '@/app/[locale]/(auth)/_components/forgot-password-form'

export default async function ForgotPasswordPage() {
  await connection()
  if (memberConfigForHost((await headers()).get('host'))?.email) redirect('/' + await getLocale() + '/member/recover')
  return <Suspense fallback={null}>{publicSupportTrialAvailable ? <LoginForm trialAvailable trialPurpose="recovery" /> : <ForgotPasswordForm />}</Suspense>
}
