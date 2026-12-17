'use client'

import { NetlifyAuthShell } from './netlify-auth-shell'
import { useEffect, useState, type FormEvent } from 'react'
import { getSettings, login, logout, signup } from '@netlify/identity'
import googleStyle from './netlify-google-button.module.css'
import { allowsNetlifyGoogle, clearGoogleDiagnostic, googleAttemptKey, takeGoogleDiagnostic, type GoogleDiagnosticCode } from '@/lib/lisiaro/netlify-google-rules'
import { netlifyIdentityAvailable, validIdentityPassword } from '@/lib/lisiaro/netlify-account-rules'

const copy = {
  fr: {
    google: 'Continuer avec Google', orEmail: 'ou par e-mail', googleUnavailable: 'Connexion Google interrompue. Réessaie ou connecte-toi par e-mail.',
    login: 'Se connecter', register: 'Créer un compte', email: 'Adresse e-mail', password: 'Mot de passe',
    passwordHelp: 'Au moins 15 caractères.', repeat: 'Confirmer le mot de passe', logout: 'Se déconnecter',
    privacy: 'Données et confidentialité', guest: 'Continuer sans compte', unavailable: 'Cette action est indisponible pour le moment. Réessaie plus tard.',
    invalid: 'Connexion impossible. Vérifie ton adresse, ton mot de passe et la confirmation de ton compte.',
    mismatch: 'Utilise deux mots de passe identiques d’au moins 15 caractères.',
    sent: 'Si cette adresse peut être utilisée, un lien de confirmation va t’être envoyé. Vérifie aussi les indésirables.',
    expired: 'Le lien de confirmation est invalide ou a expiré. Réessaie l’inscription ou la connexion.',
    intro: 'Ton compte Lisiaro est distinct de la démo.',
  },
  en: {
    google: 'Continue with Google', orEmail: 'or use email', googleUnavailable: 'Google sign-in stopped. Try again or sign in with email.',
    login: 'Sign in', register: 'Create an account', email: 'Email address', password: 'Password',
    passwordHelp: 'At least 15 characters.', repeat: 'Repeat your password', logout: 'Sign out',
    privacy: 'Data and privacy', guest: 'Continue without an account', unavailable: 'This action is unavailable right now. Try again later.',
    invalid: 'Unable to sign in. Check your email, password and account confirmation.',
    mismatch: 'Enter two matching passwords of at least 15 characters.',
    sent: 'If this address can be used, a confirmation link will be sent. Check your spam folder too.',
    expired: 'The confirmation link is invalid or expired. Try signing up or signing in again.',
    intro: 'Your Lisiaro account is separate from the demo.',
  },
  nl: {
    google: 'Doorgaan met Google', orEmail: 'of met e-mail', googleUnavailable: 'Inloggen met Google is onderbroken. Probeer opnieuw of log in met e-mail.',
    login: 'Inloggen', register: 'Account aanmaken', email: 'E-mailadres', password: 'Wachtwoord',
    passwordHelp: 'Minstens 15 tekens.', repeat: 'Herhaal je wachtwoord', logout: 'Uitloggen',
    privacy: 'Gegevens en privacy', guest: 'Zonder account doorgaan', unavailable: 'Deze actie is nu niet beschikbaar. Probeer het later opnieuw.',
    invalid: 'Inloggen lukt niet. Controleer je e-mailadres, wachtwoord en accountbevestiging.',
    mismatch: 'Voer twee gelijke wachtwoorden van minstens 15 tekens in.',
    sent: 'Als dit adres bruikbaar is, ontvang je een bevestigingslink. Controleer ook je spammap.',
    expired: 'De bevestigingslink is ongeldig of verlopen. Probeer je opnieuw te registreren of in te loggen.',
    intro: 'Je Lisiaro-account staat los van de demo.',
  },
} as const

const designCopy = {
  fr: { description: 'Accède à ton profil Lisiaro.', newHere: 'Première visite ?', accountHere: 'Déjà un compte ?', registerPending: 'Création…', show: 'Afficher', hide: 'Masquer', pending: 'Connexion…' },
  en: { description: 'Access your Lisiaro profile.', newHere: 'New here?', accountHere: 'Already have an account?', registerPending: 'Creating account…', show: 'Show', hide: 'Hide', pending: 'Signing in…' },
  nl: { description: 'Ga naar je Lisiaro-profiel.', newHere: 'Nieuw hier?', accountHere: 'Al een account?', registerPending: 'Account aanmaken…', show: 'Tonen', hide: 'Verbergen', pending: 'Bezig met inloggen…' },
} as const

type Locale = keyof typeof copy

function localeCode(locale: string): Locale {
  return locale === 'en' || locale === 'nl' ? locale : 'fr'
}

const action = 'min-h-12 rounded-lg bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-70'



export function NetlifyAccountForm({ locale, view, confirmationFailed = false, googleAllowed = false, googleFailed = false, compact = false, capture = false }: {
  locale: string; view: 'login' | 'register'; confirmationFailed?: boolean; googleAllowed?: boolean; googleFailed?: boolean; compact?: boolean; capture?: boolean
}) {
  const language = localeCode(locale)
  const t = copy[language]
  const [status, setStatus] = useState<null | 'invalid' | 'mismatch' | 'sent' | 'unavailable' | 'expired' | 'googleUnavailable'>(confirmationFailed ? 'expired' : googleFailed ? 'googleUnavailable' : null)
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [googleReady, setGoogleReady] = useState(false)
  const [googleDiagnostic, setGoogleDiagnostic] = useState<GoogleDiagnosticCode | null>(null)
  useEffect(() => {
    if (capture || view !== 'login' || !googleFailed || !netlifyIdentityAvailable(window.location.host)) return
    try {
      const code = takeGoogleDiagnostic(sessionStorage, Date.now())
      if (code) setGoogleDiagnostic(code)
    } catch { /* diagnostics must not interfere with login */ }
  }, [view, googleFailed, capture])
  const googleAvailable = googleAllowed && googleReady
  useEffect(() => {
    if (capture || !googleAllowed || !netlifyIdentityAvailable(window.location.host)) return
    let mounted = true
    void getSettings().then(settings => {
      if (mounted) setGoogleReady(allowsNetlifyGoogle(settings))
    }).catch(() => { /* preserve the password form if provider discovery fails */ })
    return () => { mounted = false }
  }, [googleAllowed, capture])
  const diagnosticLabel = language === 'en' ? 'Troubleshooting code'
    : language === 'nl' ? 'Diagnosecode' : 'Code de diagnostic'
  const diagnostic = googleFailed && status === 'googleUnavailable' && googleDiagnostic
    ? <details><summary>{diagnosticLabel}</summary><code>{googleDiagnostic}</code></details> : null
  const registering = view === 'register'
  const other = registering ? 'login' : 'register'

  function startGoogle() {
    if (capture || busy || !googleAvailable || !netlifyIdentityAvailable(window.location.host)) return
    try {
      clearGoogleDiagnostic(sessionStorage)
      setGoogleDiagnostic(null)
      const nonce = crypto.randomUUID()
      sessionStorage.setItem(googleAttemptKey, JSON.stringify({ nonce, timestamp: Date.now(), phase: 'ready' }))
      setBusy(true)
      window.location.assign('/' + language + '/member/google?attempt=' + nonce)
    } catch {
      setBusy(false)
      setStatus('googleUnavailable')
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (capture || busy || !netlifyIdentityAvailable(window.location.host)) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    if (registering && (!validIdentityPassword(password) || password !== data.get('repeat'))) {
      setStatus('mismatch')
      return
    }
    setBusy(true)
    setStatus(null)
    try {
      const settings = await getSettings()
      if (settings.autoconfirm !== false || (registering && settings.disableSignup)) {
        setStatus('unavailable')
        return
      }
      if (registering) {
        try {
          const account = await signup(email, password)
          if (account.confirmedAt) {
            await logout()
            setStatus('unavailable')
            return
          }
        } catch (error) {
          const status = (error as { status?: number } | null)?.status
          setStatus(status === 400 || status === 409 || status === 422 ? 'sent' : 'unavailable')
          return
        }
        form.reset()
        setStatus('sent')
      } else {
        const user = await login(email, password)
        if (!user.confirmedAt) {
          await logout()
          setStatus('invalid')
          return
        }
        window.location.assign('/' + language + '/member/netlify-account')
      }
    } catch {
      setStatus(registering ? 'unavailable' : 'invalid')
    } finally {
      setBusy(false)
    }
  }

  const googleControl = (capture || googleAvailable) && <button type="button" onClick={capture ? undefined : startGoogle} disabled={capture || busy}
    className={googleStyle.googleButton}>
    <img src="/images/lisiaro/auth/google.svg" alt="" width={20} height={20} />
    {t.google}
  </button>

  const design = designCopy[language]
  const emailId = registering ? 'netlify-register-email' : 'netlify-login-email'
  const passwordId = registering ? 'netlify-register-password' : 'netlify-login-password'
  const groupedLinks = <div data-lisiaro-login-other>
    <a data-lisiaro-login-guest href={'/' + language + '/projects'}>{t.guest}<span aria-hidden="true">→</span></a>
    <a href={'/' + language + '/privacy'}>{t.privacy}</a>
  </div>
  const statusNotice = <div role="status" aria-atomic="true">
    {status && <p data-lisiaro-login-error data-lisiaro-auth-feedback={status === 'sent' ? 'info' : 'error'}>{t[status]}</p>}
  </div>

  const Fields = capture ? 'div' : 'form'
  const fieldProps = capture ? { 'data-lisiaro-auth-capture-fields': '' } : { method: 'post', onSubmit: submit }
  return <NetlifyAuthShell locale={language} mode={view} title={t[view]} compact={compact}
    description={registering ? t.intro : design.description}>
    {capture && <p data-lisiaro-auth-hint>{{
      fr: 'Aperçu de l’interface · aucun compte créé, aucune donnée envoyée.',
      en: 'Interface preview · no account is created and no data is sent.',
      nl: 'Voorbeeld · geen account wordt aangemaakt en er worden geen gegevens verzonden.',
    }[language]}</p>}
    {(capture || googleAvailable) && <div data-lisiaro-auth-providers>
      {googleControl}
      <p data-lisiaro-auth-divider>{t.orEmail}</p>
    </div>}
    {(status === 'googleUnavailable' || status === 'expired' || status === 'sent') && statusNotice}
    {diagnostic}
    <Fields {...fieldProps}>
      <label htmlFor={emailId}>{t.email}</label>
      <input id={emailId} name="email" type="email" disabled={capture} autoComplete="username" maxLength={254} required />
      <label htmlFor={passwordId}>{t.password}</label>
      <div data-lisiaro-login-password>
        <input id={passwordId} name="password" disabled={capture} type={showPassword ? 'text' : 'password'}
          autoComplete={registering ? 'new-password' : 'current-password'} maxLength={registering ? 72 : 256}
          aria-describedby={registering ? 'netlify-password-hint' : undefined} required />
        <button type="button" disabled={capture} aria-controls={passwordId} aria-label={(showPassword ? design.hide : design.show) + ': ' + t.password}
          onClick={() => setShowPassword(!showPassword)}>{showPassword ? design.hide : design.show}</button>
      </div>
      {registering && <>
        <p id="netlify-password-hint" data-lisiaro-auth-hint>{t.passwordHelp}</p>
        <label htmlFor="netlify-register-repeat">{t.repeat}</label>
        <input id="netlify-register-repeat" name="repeat" type="password" disabled={capture} autoComplete="new-password" maxLength={72} required />
      </>}
      {status !== 'googleUnavailable' && status !== 'expired' && status !== 'sent' && statusNotice}
      <button data-lisiaro-login-submit type={capture ? "button" : "submit"} disabled={capture || busy}>{busy ? (registering ? design.registerPending : design.pending) : t[view]}</button>
    </Fields>
    <p data-lisiaro-login-new>{registering ? design.accountHere : design.newHere}{' '}<a href={'/' + language + (capture ? '/apercu-compte/' : '/') + other}>{t[other]}</a></p>
    {groupedLinks}
  </NetlifyAuthShell>
}

export function NetlifySignOut({ locale }: { locale: string }) {
  const language = localeCode(locale)
  const t = copy[language]
  const [failed, setFailed] = useState(false)
  async function signOut() {
    try {
      await logout()
      window.location.replace('/' + language + '/login')
    } catch { setFailed(true) }
  }
  return <div className="grid gap-3">
    {failed && <p role="status">{t.unavailable}</p>}
    <button className={action} type="button" onClick={signOut}>{t.logout}</button>
  </div>
}
