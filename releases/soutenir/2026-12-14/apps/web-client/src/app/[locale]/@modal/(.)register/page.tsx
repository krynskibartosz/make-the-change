import { NetlifyAccountForm } from '@/components/lisiaro/netlify-account-ui'
import { getNetlifyMember, netlifyAccountEnabledForRequest, netlifyGoogleAllowedForRequest } from '@/lib/lisiaro/netlify-account'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { memberConfig } from '@/lib/lisiaro/member-config'
import { DialogTitle } from '@make-the-change/core/ui'
import { getLocale, getTranslations } from 'next-intl/server'
import '@/app/[locale]/(auth)/soutenir-auth-desktop.css'
import { InterceptedRouteDialog } from '@/app/[locale]/@modal/_components/intercepted-route-dialog'
import {
  DARK_APP_MODAL_CLASSNAME,
  REGISTER_MODAL_CONTENT_CLASSNAME,
} from '@/app/[locale]/@modal/_components/modal-content-presets'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { RegisterForm } from '@/app/[locale]/(auth)/_components/register-form'

export default async function InterceptedRegister() {
  const [t, locale] = await Promise.all([getTranslations('auth'), getLocale()])
  const publicAccounts = await netlifyAccountEnabledForRequest()
  if (publicAccounts && await getNetlifyMember()) redirect('/' + locale + '/member/netlify-account')
  if (!publicAccounts && memberConfig()?.email) redirect('/' + locale + '/member/register')
  const title = publicAccounts
    ? t('register')
    : publicSupportTrialAvailable
      ? locale === 'en' ? 'Try Lisiaro' : locale === 'nl' ? 'Probeer Lisiaro' : 'Essayer Lisiaro'
      : t('register')
  return (
    <InterceptedRouteDialog
      title={title}
      headerMode={!publicAccounts && publicSupportTrialAvailable ? 'responsive-close' : 'back'}
      className={DARK_APP_MODAL_CLASSNAME + ' mtc-auth-dialog' + (!publicAccounts && publicSupportTrialAvailable ? ' mtc-trial-dialog' : '')}
      contentClassName={REGISTER_MODAL_CONTENT_CLASSNAME}
    >
      <DialogTitle className="sr-only">{title}</DialogTitle>
      {!publicAccounts && !publicSupportTrialAvailable && <figure data-auth-editorial-plate aria-hidden="true">
        <figcaption>Antsirabe · Madagascar</figcaption>
      </figure>}
      <Suspense fallback={null}>
        {publicAccounts
          ? <NetlifyAccountForm locale={locale} view="register" compact googleAllowed={await netlifyGoogleAllowedForRequest()} />
          : publicSupportTrialAvailable ? <LoginForm modal trialAvailable trialPurpose="register" /> : <RegisterForm modal />}
      </Suspense>
    </InterceptedRouteDialog>
  )
}
