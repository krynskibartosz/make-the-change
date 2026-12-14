import { Suspense } from 'react'
import { connection } from 'next/server'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { ForgotPasswordForm } from '@/app/[locale]/(auth)/_components/forgot-password-form'

export default async function ForgotPasswordPage() {
  await connection()
  return <Suspense fallback={null}>{publicSupportTrialAvailable ? <LoginForm trialAvailable trialPurpose="recovery" /> : <ForgotPasswordForm />}</Suspense>
}
