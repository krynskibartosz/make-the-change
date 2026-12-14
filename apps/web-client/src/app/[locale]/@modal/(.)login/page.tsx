import { Suspense } from 'react'
import { memberConfig } from '@/lib/lisiaro/member-config'
import { DialogTitle } from '@make-the-change/core/ui'
import { getTranslations } from 'next-intl/server'
import '@/app/[locale]/(auth)/soutenir-auth-desktop.css'
import { InterceptedRouteDialog } from '@/app/[locale]/@modal/_components/intercepted-route-dialog'
import {
  DARK_APP_MODAL_CLASSNAME,
  LOGIN_MODAL_CONTENT_CLASSNAME,
} from '@/app/[locale]/@modal/_components/modal-content-presets'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { isMockDataSource } from '@/lib/mock/data-source'
import { supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'

export default async function InterceptedLogin() {
  const t = await getTranslations('auth')
  const trialAvailable = isMockDataSource && process.env.MTC_APP_SURFACE === 'support' && !supportPilotEnabled
  return (
    <InterceptedRouteDialog
      title={t('login')}
      headerMode={trialAvailable ? 'responsive-close' : 'back'}
      fallbackHref="/profile"
      className={DARK_APP_MODAL_CLASSNAME + ' mtc-auth-dialog' + (trialAvailable ? ' mtc-trial-dialog' : '')}
      contentClassName={LOGIN_MODAL_CONTENT_CLASSNAME}
    >
      <DialogTitle className="sr-only">{t('login')}</DialogTitle>
      {!trialAvailable && <figure data-auth-editorial-plate aria-hidden="true">
        <figcaption>Antsirabe · Madagascar</figcaption>
      </figure>}
      <Suspense fallback={null}>
        <LoginForm modal memberAccess={Boolean(memberConfig())} verified={supportPilotEnabled} trialAvailable={trialAvailable} offerVerified={supportVerifiedAccountEnabled && !supportPilotEnabled} />
      </Suspense>
    </InterceptedRouteDialog>
  )
}
