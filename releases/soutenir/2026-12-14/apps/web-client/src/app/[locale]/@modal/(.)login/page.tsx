import { headers } from 'next/headers'
import { Suspense } from 'react'
import { memberConfigForHost } from '@/lib/lisiaro/member-config'
import { DialogTitle } from '@make-the-change/core/ui'
import { getLocale, getTranslations } from 'next-intl/server'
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
  const locale = await getLocale()
  const title = trialAvailable ? ({ fr: 'Essayer Lisiaro', en: 'Try Lisiaro', nl: 'Probeer Lisiaro' }[locale as 'fr' | 'en' | 'nl'] ?? 'Essayer Lisiaro') : t('login')
  return (
    <InterceptedRouteDialog
      title={trialAvailable ? (({ fr: 'Mode démo', en: 'Demo mode', nl: 'Demomodus' })[locale as 'fr' | 'en' | 'nl'] ?? 'Mode démo') : title}
      headerMode={trialAvailable ? 'responsive-close' : 'back'}
      fallbackHref="/profile"
      className={DARK_APP_MODAL_CLASSNAME + ' mtc-auth-dialog' + (trialAvailable ? ' mtc-trial-dialog' : '')}
      contentClassName={LOGIN_MODAL_CONTENT_CLASSNAME}
    >
      <DialogTitle className="sr-only">{title}</DialogTitle>
      {!trialAvailable && <figure data-auth-editorial-plate aria-hidden="true">
        <figcaption>Antsirabe · Madagascar</figcaption>
      </figure>}
      <Suspense fallback={null}>
        <LoginForm modal memberAccess={Boolean(memberConfigForHost((await headers()).get('host')))} verified={supportPilotEnabled} trialAvailable={trialAvailable} offerVerified={supportVerifiedAccountEnabled && !supportPilotEnabled} />
      </Suspense>
    </InterceptedRouteDialog>
  )
}
