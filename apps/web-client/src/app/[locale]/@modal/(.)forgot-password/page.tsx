import { Suspense } from 'react'
import { getLocale } from 'next-intl/server'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { ForgotPasswordForm } from '@/app/[locale]/(auth)/_components/forgot-password-form'

export default async function InterceptedForgotPassword() {
  const locale = await getLocale()
  const title = publicSupportTrialAvailable
    ? locale === 'en' ? 'Try Lisiaro' : locale === 'nl' ? 'Probeer Lisiaro' : 'Essayer Lisiaro'
    : 'Forgot Password'
  return (
    <FullScreenSlideModal title={title} fallbackHref="/login">
      <div className="mx-auto w-full max-w-lg p-4">
        <Suspense fallback={null}>{publicSupportTrialAvailable ? <LoginForm modal trialAvailable trialPurpose="recovery" /> : <ForgotPasswordForm />}</Suspense>
      </div>
    </FullScreenSlideModal>
  )
}
