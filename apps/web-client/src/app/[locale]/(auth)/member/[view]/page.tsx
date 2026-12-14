import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { memberConfig, MEMBER_ORIGIN } from '@/lib/lisiaro/member-config'
import { getCurrentMember } from '@/lib/lisiaro/member-session'
import { memberLocale, memberToken, RECOVERY_COOKIE } from '@/lib/lisiaro/member-rules'
import { MemberSubmit } from '../submit'
import { memberAction } from '../actions'

export const dynamic = 'force-dynamic'

const copy = {
  fr: {
    login:'Me connecter',register:'Créer un compte',recover:'Mot de passe oublié ?',confirm:'Vérifier le lien',reset:'Choisir un nouveau mot de passe',profile:'Mon compte',
    subtitle:'Ton compte personnel est distinct de la démo.', email:'Adresse e-mail',password:'Mot de passe',repeat:'Confirmer le mot de passe',name:'Nom affiché',save:'Enregistrer',logout:'Me déconnecter',guest:'Continuer sans compte',privacy:'Données et confidentialité',confirmAction:'Continuer avec ce lien',
    verified:'Adresse e-mail confirmée', noMerge:'Aucune donnée d’essai n’est rattachée à ton compte.', invalid:'Connexion impossible. Vérifie ton adresse et ton mot de passe.', sent:'Si une adresse peut être utilisée, un message de confirmation ou de récupération y sera envoyé.', link:'Ce lien est invalide, a expiré ou a déjà été utilisé.', passwordHelp:'Au moins 15 caractères. Le gestionnaire de mots de passe et le collage sont acceptés.', mismatch:'Réessaie avec deux mots de passe identiques et valides.', badEmail:'Saisis une adresse e-mail valide.', badName:'Saisis un nom de 2 à 100 caractères.', saved:'Nom enregistré.', updated:'Mot de passe mis à jour. Tu peux te reconnecter.', unavailable:'Action momentanément indisponible. Réessaie plus tard.',
  },
  en: {
    login:'Sign in',register:'Create an account',recover:'Forgot your password?',confirm:'Check this link',reset:'Choose a new password',profile:'My account',
    subtitle:'Your personal account is separate from the demo.', email:'Email address',password:'Password',repeat:'Confirm password',name:'Display name',save:'Save',logout:'Sign out',guest:'Continue without an account',privacy:'Data and privacy',confirmAction:'Continue with this link',
    verified:'Email address verified', noMerge:'No trial data is linked to your account.', invalid:'Unable to sign in. Check your email and password.', sent:'If the address can be used, a confirmation or recovery message will be sent.', link:'This link is invalid, expired or has already been used.', passwordHelp:'At least 15 characters. Password managers and paste are supported.', mismatch:'Use two matching, valid passwords.', badEmail:'Enter a valid email address.', badName:'Enter a name between 2 and 100 characters.', saved:'Name saved.', updated:'Your password was updated. Sign in again.', unavailable:'This action is temporarily unavailable. Try again later.',
  },
  nl: {
    login:'Inloggen',register:'Een account aanmaken',recover:'Wachtwoord vergeten?',confirm:'Deze link controleren',reset:'Een nieuw wachtwoord kiezen',profile:'Mijn account',
    subtitle:'Je persoonlijke account staat los van de demo.', email:'E-mailadres',password:'Wachtwoord',repeat:'Wachtwoord bevestigen',name:'Weergavenaam',save:'Opslaan',logout:'Uitloggen',guest:'Doorgaan zonder account',privacy:'Gegevens en privacy',confirmAction:'Doorgaan met deze link',
    verified:'E-mailadres bevestigd', noMerge:'Er worden geen proefgegevens aan je account gekoppeld.', invalid:'Inloggen lukt niet. Controleer je e-mailadres en wachtwoord.', sent:'Als het adres kan worden gebruikt, wordt er een bevestigings- of herstelbericht gestuurd.', link:'Deze link is ongeldig, verlopen of al gebruikt.', passwordHelp:'Minstens 15 tekens. Wachtwoordbeheerders en plakken worden ondersteund.', mismatch:'Gebruik twee gelijke, geldige wachtwoorden.', badEmail:'Voer een geldig e-mailadres in.', badName:'Voer een naam in van 2 tot 100 tekens.', saved:'Naam opgeslagen.', updated:'Je wachtwoord is gewijzigd. Je kunt opnieuw inloggen.', unavailable:'Deze actie is tijdelijk niet beschikbaar. Probeer het later opnieuw.',
  },
} as const

const views = ['login','register','recover','confirm','reset','profile'] as const
type View = typeof views[number]
const mailViews: View[] = ['register','recover','confirm','reset']
const input = 'min-h-12 w-full rounded-lg border border-border bg-background px-3 text-base'
const field = 'grid gap-1.5 text-sm font-medium'
const link = 'inline-flex min-h-11 items-center underline underline-offset-4'

export default async function MemberPage({
  params, searchParams,
}: {
  params: Promise<{ locale: string; view: string }>
  searchParams: Promise<{ status?: string; token_hash?: string; type?: string }>
}) {
  const { locale: localeParam, view: rawView } = await params
  const config = memberConfig()
  const view = views.find(item => item === rawView)
  if (!config || !view || (mailViews.includes(view) && !config.email) ||
      (await headers()).get('host') !== new URL(MEMBER_ORIGIN).host) notFound()
  const locale = memberLocale(localeParam)
  const t = copy[locale]
  const { status, token_hash: tokenHash, type } = await searchParams
  const current = await getCurrentMember()
  const recoveringId = (await cookies()).get(RECOVERY_COOKIE)?.value
  const isRecovering = Boolean(current && recoveringId === current.id)
  const target = (name: View) => '/' + locale + '/member/' + name

  if (isRecovering && view !== 'reset') redirect(target('reset'))
  if (view === 'profile' && !current) redirect(target('login'))
  if (view === 'reset' && !isRecovering) redirect(target('recover'))
  if (current && (view === 'login' || view === 'register' || view === 'recover')) redirect(target('profile'))

  const confirmToken = view === 'confirm' && !current && (type === 'email' || type === 'recovery') ? memberToken(tokenHash) : null
  const message = {
    invalid:t.invalid, sent:t.sent, link:t.link, name:t.badName, email:t.badEmail,
    password:t.mismatch, saved:t.saved, updated:t.updated, unavailable:t.unavailable,
  } as const
  const result = status && Object.prototype.hasOwnProperty.call(message, status) ? message[status as keyof typeof message] : null
  const displayMessage = view === 'confirm' && !confirmToken && !current ? t.link : result
  const action = memberAction.bind(null, locale, view)

  return (
    <section data-mtc-auth-card data-lisiaro-member-screen={view} className="grid gap-4 rounded-2xl border border-border bg-card p-5 text-foreground sm:p-8">
      <header className="grid gap-2">
        <h1 className="text-3xl font-bold">{t[view]}</h1>
        <p className="text-sm text-muted-foreground">{view === 'profile' ? t.noMerge : t.subtitle}</p>
      </header>
      {displayMessage && <p role="status" className="rounded-lg border border-border bg-muted/50 p-3 text-sm">{displayMessage}</p>}
      {current && view === 'profile' && <p className="break-all text-sm"><strong>{t.verified} : </strong>{current.email}</p>}
      {(view !== 'confirm' || confirmToken) && (
        <form action={action} className="grid gap-4">
          {(view === 'login' || view === 'register' || view === 'recover') && (
            <label className={field}>{t.email}<input className={input} name="email" type="email" autoComplete={view === 'login' ? 'username' : 'email'} maxLength={254} required /></label>
          )}
          {(view === 'login' || view === 'register' || view === 'reset') && (
            <label className={field}>{t.password}<input className={input} name="password" type="password" autoComplete={view === 'login' ? 'current-password' : 'new-password'} required aria-describedby={view === 'login' ? undefined : 'member-password-help'} /></label>
          )}
          {(view === 'register' || view === 'reset') && <>
            <label className={field}>{t.repeat}<input className={input} name="repeat" type="password" autoComplete="new-password" required /></label>
            <p id="member-password-help" className="text-sm text-muted-foreground">{t.passwordHelp}</p>
          </>}
          {view === 'profile' && <label className={field}>{t.name}<input className={input} name="displayName" autoComplete="nickname" minLength={2} maxLength={100} defaultValue={current?.name ?? ''} required /></label>}
          {confirmToken && <><input type="hidden" name="token" value={confirmToken} /><input type="hidden" name="type" value={type} /></>}
          <MemberSubmit>{view === 'profile' ? t.save : view === 'confirm' ? t.confirmAction : t[view]}</MemberSubmit>
        </form>
      )}
      {current && (
        <form action={memberAction.bind(null, locale, 'logout')}>
          <button type="submit" className={link}>{t.logout}</button>
        </form>
      )}
      <nav className="flex flex-wrap gap-x-4 text-sm">
        {view !== 'login' && !current && <Link href="/member/login" prefetch={false} className={link}>{t.login}</Link>}
        {config.email && view === 'login' && <>
          <Link href="/member/register" prefetch={false} className={link}>{t.register}</Link>
          <Link href="/member/recover" prefetch={false} className={link}>{t.recover}</Link>
        </>}
        {!current && <Link href="/projects" className={link}>{t.guest}</Link>}
        <Link href="/privacy" className={link}>{t.privacy}</Link>
      </nav>
    </section>
  )
}
