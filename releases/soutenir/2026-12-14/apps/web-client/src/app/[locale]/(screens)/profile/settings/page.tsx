import { getCurrentMember } from '@/lib/lisiaro/member-session'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { ArrowLeft, Bell, ChevronRight, MapPin, ReceiptText, Shield, UserRound, Wallet, X } from 'lucide-react'
import { logout } from '@/app/[locale]/(auth)/actions'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getCurrentViewer } from '@/lib/mock/mock-session-server'
import { SUPPORT_VERIFIED_LOGIN, supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { createClient } from '@/lib/supabase/server'
import { AppearancePreference } from './appearance-preference'
import { SettingsDesktopChrome, SettingsNavigation, SettingsRow, settingsLabels } from './settings-navigation'

type Account = { kind: 'verified' | 'trial' | 'account'; name: string; email?: string | null; avatarUrl?: string | null }

async function getAccount(): Promise<Account | null> {
  if (supportVerifiedAccountEnabled) {
    const profile = await getSupportPilotProfile()
    if (profile) return { kind: 'verified', name: profile.displayName, email: profile.email, avatarUrl: '/api/profile/portrait' }
    if (supportPilotEnabled) return null
  }
  if (isMockDataSource) {
    const viewer = await getCurrentViewer()
    return viewer ? { kind: 'trial', name: 'Session d’essai' } : null
  }
  const database = await createClient()
  const { data: { user } } = await database.auth.getUser()
  if (!user) return null
  const { data: profile } = await database.from('profiles').select('first_name, last_name, avatar_url').eq('id', user.id).single()
  const fullName = user.user_metadata?.full_name
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim()
    || (typeof fullName === 'string' ? fullName.trim() : '') || 'Mon profil'
  return { kind: 'account', name, email: user.email, avatarUrl: profile?.avatar_url }
}

export default async function SettingsPage() {
  if (await getCurrentMember()) redirect('/' + await getLocale() + '/member/profile')
  const [account, locale] = await Promise.all([getAccount(), getLocale()])
  const activity = locale === 'en'
    ? { title:'Activity', history:'Activity history', wallet:'Credits wallet', trial:'Trial activity only. No payments or real credit balance.' }
    : locale === 'nl'
      ? { title:'Activiteit', history:'Activiteitsoverzicht', wallet:'Tegoedportemonnee', trial:'Alleen proefactiviteit. Geen betalingen of echt tegoed.' }
      : { title:'Activité', history:'Historique des soutiens et achats', wallet:'Portefeuille de Crédits Impact', trial:'Activité d’essai uniquement. Aucun paiement ni solde réel.' }
  const support = process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE === 'support'
  const hasPreferences = Boolean(account && account.kind !== 'verified')
  const labels = settingsLabels(locale)
  const settingsTitle = locale === 'en' ? 'Settings' : locale === 'nl' ? 'Instellingen' : 'Paramètres' 
  return (
    <div data-mtc-settings-screen data-lisiaro-settings data-lz-settings-surface={support || undefined} className="fixed inset-0 z-[100] bg-background h-[100dvh] w-full flex flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain pb-4 text-foreground">
      {support && <SettingsDesktopChrome current="general" />}
      <header data-mtc-sheet-header className="lz-settings-top">
        <div>
          <Link href="/profile" aria-label="Retour au profil">
            <X className="h-5 w-5" data-mtc-settings-close aria-hidden />
            <ArrowLeft className="h-4 w-4" data-mtc-settings-back aria-hidden />
            <span data-mtc-settings-back>Profil</span>
          </Link>
          <h1>{settingsTitle}</h1>
        </div>
      </header>
      <main className="lz-settings-workspace lz-settings-main">
        <SettingsNavigation current="general" member={hasPreferences} locale={locale} />
        <div className="lz-settings-pane">
          <div className="lz-settings-heading"><p className="lz-settings-eyebrow">{labels.title}</p>{support ? <h1>{labels.general}</h1> : <h2>{labels.general}</h2>}</div>
          <section aria-labelledby="lz-settings-account-title" className="lz-settings-section">
            <h2 id="lz-settings-account-title">Compte</h2>
            <Link href={account ? '/profile/account' : '/login?returnTo=%2Fprofile%2Fsettings'} prefetch={false} className="lz-settings-account">
              {account?.avatarUrl
                // biome-ignore lint/performance/noImgElement: authenticated profile may use an existing remote or storage avatar
                ? <img src={account.avatarUrl} alt="" width={42} height={42} />
                : <span className="lz-settings-avatar"><UserRound size={20} aria-hidden /></span>}
              <div><strong>{account?.name ?? 'Se connecter'}</strong>
                <span>{account?.kind === 'trial' ? 'Aucun compte réel n’est connecté' : account ? account.email || 'Voir mon compte' : 'Accéder à votre compte'}</span>
              </div>
              <ChevronRight size={17} aria-hidden />
            </Link>
            {supportVerifiedAccountEnabled && !supportPilotEnabled && account?.kind !== 'verified' && (
              <a className="mt-3 inline-flex min-h-11 items-center text-sm underline" href={`/${locale}${SUPPORT_VERIFIED_LOGIN}`}>
                Connecter un compte vérifié
              </a>
            )}
          </section>
          {support && <section aria-labelledby="lz-settings-activity-title" className="lz-settings-section" data-lisiaro-settings-activity>
            <h2 id="lz-settings-activity-title">{activity.title}</h2>
            <div className="lz-settings-list">
              <SettingsRow href="/profile/contributions" label={activity.history} icon={ReceiptText} />
              <SettingsRow href="/advantages/balance" label={activity.wallet} icon={Wallet} />
            </div>
            {account?.kind === 'trial' && <p className="mt-2 text-sm text-muted-foreground">{activity.trial}</p>}
          </section>}
          <AppearancePreference />
          <div className="lz-settings-compact-links">
            {hasPreferences && <section aria-labelledby="lz-settings-preferences-title" className="lz-settings-section">
              <h2 id="lz-settings-preferences-title">Préférences du compte</h2>
              <div className="lz-settings-list">
                <SettingsRow href="/profile/settings/addresses" label="Mes adresses" icon={MapPin} />
                <SettingsRow href="/profile/settings/notifications" label="Notifications" icon={Bell} />
              </div>
            </section>}
            <section aria-labelledby="lz-settings-privacy-title" className="lz-settings-section">
              <h2 id="lz-settings-privacy-title">Confidentialité</h2>
              <div className="lz-settings-list"><SettingsRow href="/privacy" label="Politique de confidentialité" icon={Shield} /></div>
            </section>
          </div>
          {account && <form action={logout} className="lz-settings-logout">
            <button type="submit">Se déconnecter</button>
          </form>}
        </div>
      </main>
    </div>
  )
}
