import { getNetlifyMember } from '@/lib/lisiaro/netlify-account'
import { getCurrentMember } from '@/lib/lisiaro/member-session'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { ArrowLeft, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getCurrentViewer } from '@/lib/mock/mock-session-server'
import { SUPPORT_VERIFIED_LOGIN, supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/[locale]/(auth)/actions'
import { SettingsNavigation } from '../settings/settings-navigation'
import '../settings/settings.css'
import styles from './account-workspace.module.css'
import { AvatarEditor } from './avatar-editor'
import { AccountClient } from './_features/account-client'

export default async function AccountPage() {
  if (await getNetlifyMember()) redirect('/' + await getLocale() + '/member/netlify-account')
  if (await getCurrentMember()) redirect('/' + await getLocale() + '/member/profile')
  if (supportPilotEnabled || isMockDataSource) {
    const [profile, locale] = await Promise.all([supportVerifiedAccountEnabled ? getSupportPilotProfile() : null, getLocale()])
    const trial = !profile && !supportPilotEnabled && Boolean(await getCurrentViewer())
    return (
      <div data-mtc-settings-screen data-lisiaro-settings data-account-workspace className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col overflow-y-auto bg-background text-foreground">
        <header data-mtc-sheet-header className="lz-settings-top">
          <div>
            <Link href="/profile/settings" aria-label="Retour aux paramètres">
              <ArrowLeft size={17} aria-hidden /> <span data-mtc-settings-back>Paramètres</span>
            </Link>
            <h1>Mon compte</h1>
          </div>
        </header>
        <main className="lz-settings-workspace lz-settings-main">
          <SettingsNavigation current="general" member={trial} />
          <div className="lz-settings-pane">
            <div className="lz-settings-heading"><p>Espace personnel</p><h2>Mon compte</h2></div>
            {profile ? (
              <div className={styles.grid}>
                <section className={styles.panel} aria-labelledby="account-identity">
                  <h3 id="account-identity">Identité</h3>
                  <AvatarEditor portraitUrl="/api/profile/portrait" />
                  <dl className={styles.facts}>
                    <div><dt>Nom affiché</dt><dd data-verified-account>{profile.displayName}</dd></div>
                    <div><dt>Adresse e-mail</dt><dd>{profile.email}</dd></div>
                  </dl>
                </section>
                <section className={styles.panel} aria-labelledby="account-security">
                  <ShieldCheck className={styles.icon} size={22} aria-hidden />
                  <h3 id="account-security">Sécurité</h3>
                  <p>Compte vérifié. Cet aperçu ne permet pas de modifier ton mot de passe ni de supprimer ton compte.</p>
                  <form action={logout} className="lz-settings-logout">
                    <button type="submit">Se déconnecter</button>
                  </form>
                </section>
              </div>
            ) : (
              <section className={styles.panel}>
                <UserRound className={styles.icon} size={22} aria-hidden />
                <h3>{trial ? 'Session d’essai' : 'Aucun compte connecté'}</h3>
                <p>{trial ? 'Cette session n’utilise ni ton identité ni ta photo. Elle ne modifie aucun compte réel.' : 'Connecte-toi pour afficher ton identité et changer ta photo de profil.'}</p>
                {trial ? (
                  <form action={logout} className="lz-settings-logout">
                    <button type="submit">Quitter la session d’essai</button>
                  </form>
                ) : <a className={styles.signin} href={`/${locale}${supportVerifiedAccountEnabled ? SUPPORT_VERIFIED_LOGIN : "/login"}`}>Se connecter</a>}
                {trial && supportVerifiedAccountEnabled && <a className={styles.signin} href={`/${locale}${SUPPORT_VERIFIED_LOGIN}`}>Connecter un compte vérifié</a>}
              </section>
            )}
          </div>
        </main>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('first_name, last_name, username').eq('id', user.id).single()
  return <AccountClient firstName={profile?.first_name ?? ''} lastName={profile?.last_name ?? ''} username={profile?.username ?? ''} email={user.email ?? ''} />
}
