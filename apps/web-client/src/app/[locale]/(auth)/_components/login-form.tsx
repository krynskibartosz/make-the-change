'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
  Form,
  Input,
  PasswordInput,
  PasswordInputField,
  PasswordVisibilityToggle,
} from '@make-the-change/core/ui'
import { LisiaroBrand } from '@/components/lisiaro/brand'
import { Lock, Mail } from 'lucide-react'
import { AuthSubmitButton } from '@/app/[locale]/(auth)/_components/auth-submit-button'
import { FormErrorAlert } from '@/app/[locale]/(auth)/_components/form-error-alert'
import { useSearchParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useActionState, useEffect } from 'react'
import { type AuthState, login, startPublicTrial } from '@/app/[locale]/(auth)/actions'
import { Link, useRouter } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

type LoginFormProps = {
  modal?: boolean
  verified?: boolean
  offerVerified?: boolean
  trialAvailable?: boolean
  trialPurpose?: 'register' | 'recovery'
  memberAccess?: boolean
}

export function LoginForm({ modal = false, verified = false, offerVerified = false, trialAvailable = false, trialPurpose, memberAccess = false }: LoginFormProps) {
  const t = useTranslations('auth')
  const locale = useLocale()
  const copy = locale === 'en'
    ? ['Verified account', 'Invitation only. This account is separate from the demo.', 'Connect a verified account', 'Back to trial access']
    : locale === 'nl'
      ? ['Geverifieerd account', 'Op uitnodiging. Dit account staat los van de demo.', 'Geverifieerd account koppelen', 'Terug naar de demo']
      : ['Compte vérifié', 'Sur invitation. Ce compte est distinct de la session d’essai.', 'Connecter un compte vérifié', 'Revenir à la session d’essai']
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(login, {})
  const searchParams = useSearchParams()
  const router = useRouter()
  const returnTo = searchParams.get('returnTo') || ''
  const [trial, trialAction, trialPending] = useActionState<AuthState, FormData>(startPublicTrial, {})
  const trialEntry = !verified && trialAvailable
  const recoveringHref = returnTo ? `/forgot-password?returnTo=${encodeURIComponent(returnTo)}` : '/forgot-password'
  const registerHref = returnTo ? `/register?returnTo=${encodeURIComponent(returnTo)}` : '/register'

  useEffect(() => {
    const redirectUrl = state.redirectUrl

    if (!state.success || !redirectUrl) {
      return
    }

    router.replace(redirectUrl)
    router.refresh()
  }, [router, state])

  if (trialEntry) {
    const content = locale === 'en'
      ? { tag:'LISIARO · TRIAL ACCESS', title:'Try Lisiaro', about:'Explore your journal, the projects and partner benefits with a demo profile.', action:'Continue with a demo profile', pending:'Opening the trial…', detail:'No email or password needed. No payment or real booking.', resume:'You’ll return to the experience and review your slot before continuing.', error:'The trial is currently unavailable.', active:'A verified session is already active. Sign out of that account first if you want to try the demo.' }
      : locale === 'nl'
        ? { tag:'LISIARO · PROEFTOEGANG', title:'Probeer Lisiaro', about:'Ontdek je logboek, projecten en partnervoordelen met een demoprofiel.', action:'Doorgaan met een demoprofiel', pending:'Proefsessie wordt geopend…', detail:'Geen e-mail of wachtwoord nodig. Geen betaling of echte reservering.', resume:'Je keert terug naar de activiteit en controleert je tijdslot voor je doorgaat.', error:'De proefsessie is momenteel niet beschikbaar.', active:'Er is al een geverifieerde sessie actief. Meld je eerst af als je de demo wilt proberen.' }
        : { tag:'LISIARO · ACCÈS D’ESSAI', title:'Essayer Lisiaro', about:'Explore le carnet, les projets et les avantages partenaires avec un profil fictif.', action:'Continuer avec un profil fictif', pending:'Ouverture de la session…', detail:'Sans e-mail ni mot de passe. Aucun paiement ni réservation réelle.', resume:'Tu retrouveras l’expérience et pourras vérifier ton créneau avant de continuer.', error:'La session d’essai est momentanément indisponible.', active:'Un compte vérifié est déjà connecté. Déconnecte-toi de ce compte avant d’essayer la démo.' }
    const trialPurposeCopy = locale === 'en'
      ? { register: 'This trial creates no account and collects no email or password.', recovery: 'The trial has no password to reset. No email will be sent.', member: 'Sign in to my account' }
      : locale === 'nl'
        ? { register: 'Deze proef maakt geen account aan en vraagt geen e-mail of wachtwoord.', recovery: 'De proef heeft geen wachtwoord om te herstellen. Er wordt geen e-mail verzonden.', member: 'Inloggen op mijn account' }
        : { register: 'Cette session d’essai ne crée pas de compte et ne collecte ni e-mail ni mot de passe.', recovery: 'La session d’essai n’a pas de mot de passe à réinitialiser. Aucun e-mail ne sera envoyé.', member: 'Me connecter à mon compte' }
    const destination = returnTo.split(/[?#]/, 1)[0]
    const context = destination === '/profile/contributions' ? 'history'
      : destination === '/advantages/balance' || destination === '/products/balance' ? 'wallet'
      : destination?.startsWith('/profile/settings') ? 'settings'
      : destination?.startsWith('/advantages/') ? (new URLSearchParams(returnTo.split('?')[1]).has('slot') ? 'experience' : 'benefit')
      : null
    const contextCopy = {
      fr: { experience: content.resume, benefit: 'Tu retrouveras l’avantage pour consulter ses conditions. Rien ne sera débloqué automatiquement.', history: 'Tu retrouveras l’historique de ton espace d’essai.', wallet: 'Tu retrouveras le portefeuille et son solde fictif.', settings: 'Tu retrouveras les paramètres de ton espace d’essai.' },
      en: { experience: content.resume, benefit: 'You’ll return to the benefit and its terms. Nothing will unlock automatically.', history: 'You’ll return to your trial history.', wallet: 'You’ll return to the wallet and its demo balance.', settings: 'You’ll return to your trial settings.' },
      nl: { experience: content.resume, benefit: 'Je keert terug naar het voordeel en de voorwaarden. Er wordt niets automatisch ontgrendeld.', history: 'Je keert terug naar je proefgeschiedenis.', wallet: 'Je keert terug naar je portefeuille en fictief saldo.', settings: 'Je keert terug naar je proefinstellingen.' },
    }[locale === 'en' || locale === 'nl' ? locale : 'fr']
    return <section data-lisiaro-trial-entry className="w-full text-foreground">
      <p className="text-xs font-bold tracking-widest text-primary">{content.tag}</p>
      <h1 className="mt-3 text-4xl">{content.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{trialPurpose ? trialPurposeCopy[trialPurpose] : content.about}</p>
      {context && <p className="mt-3 border-s border-primary ps-3 text-sm leading-relaxed">{contextCopy[context]}</p>}
      <form className="mt-5 grid gap-2" action={trialAction}>
        <input type="hidden" name="returnTo" value={returnTo} />
        {trial.error && <p role="alert" className="text-sm text-destructive">{trial.error === 'verified_session_active' ? content.active : content.error}</p>}
        <button type="submit" disabled={trialPending} className="min-h-12 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-70">{trialPending ? content.pending : content.action}</button>
        <p className="text-xs leading-relaxed text-muted-foreground">{content.detail}</p>
      </form>
      {memberAccess && <div className="mt-6 border-t border-border pt-4">
        <Link prefetch={false} href="/member/login" className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">{trialPurposeCopy.member}</Link>
      </div>}
      {offerVerified && <div className="mt-6 border-t border-border pt-4">
        <a className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4" href={`/${locale}/login?account=verified`}>{copy[2]}</a>
        <p className="text-xs leading-relaxed text-muted-foreground">{copy[1]}</p>
      </div>}
    </section>
  }

  return (
    <Card
      data-mtc-auth-card
      data-lisiaro-legacy-trial={!verified && trialAvailable ? true : undefined}
      className={cn(
        'mx-auto w-full overflow-hidden',
        modal
          ? 'flex h-full min-h-0 flex-col max-w-none rounded-none border-0 bg-background/95 shadow-none backdrop-blur-none sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:max-w-md sm:rounded-[2.5rem] sm:border sm:bg-background/60 sm:shadow-2xl sm:backdrop-blur-xl'
          : 'max-w-md rounded-[2.5rem] border bg-background/60 shadow-2xl backdrop-blur-xl',
      )}
    >
      <CardHeader className="p-8 pb-4 text-center space-y-2">
        {modal && <LisiaroBrand surface="support" decorative className="mx-auto mb-2 h-9 w-[118px]" />}
        <CardTitle className="text-3xl font-black tracking-tight">{verified ? copy[0] : t('login')}</CardTitle>
        <CardDescription className="text-sm font-medium">{verified ? copy[1] : t('login_subtitle')}</CardDescription>
      </CardHeader>
      <CardContent
        className={cn(
          modal ? 'min-h-0 flex-1 overflow-y-auto p-6 pt-4 sm:p-8 sm:pt-4' : 'p-8 pt-4',
        )}
      >
        <Form action={formAction} errors={state.errors} className="space-y-6">
          {verified && <input type="hidden" name="account" value="verified" />}
          <input type="hidden" name="returnTo" value={returnTo} />
          <FormErrorAlert error={state.formError ?? state.error} />

          <div className="space-y-4">
            <Field name="email" className="relative group">
              <FieldLabel className="block text-sm font-medium text-muted-foreground mb-1.5">
                {t('email')}
              </FieldLabel>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary z-10 pointer-events-none" />
                <FieldControl
                  render={
                    <Input
                      className="pl-12 h-14 rounded-2xl bg-muted/30 border-none focus-visible:ring-primary/20"
                    />
                  }
                  type="email"
                  required
                  placeholder={t('email_placeholder')}
                  autoComplete="email"
                />
              </div>
              <FieldError className="mt-1.5 text-sm text-destructive" />
            </Field>

            <Field name="password" className="relative group">
              <FieldLabel className="block text-sm font-medium text-muted-foreground mb-1.5">
                {t('password')}
              </FieldLabel>
              <PasswordInputField>
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary z-10 pointer-events-none" />
                <FieldControl
                  render={
                    <PasswordInput
                      className="pl-12 h-14 rounded-2xl bg-muted/30 border-none focus-visible:ring-primary/20"
                    />
                  }
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <PasswordVisibilityToggle />
              </PasswordInputField>
              <FieldError className="mt-1.5 text-sm text-destructive" />
            </Field>
          </div>

          {!verified && <div className="flex justify-end">
            <Link
              href={recoveringHref}
              className="text-xs font-bold text-primary hover:underline uppercase tracking-widest"
            >
              {t('forgot_password')}
            </Link>
          </div>}

          <AuthSubmitButton loading={isPending}>{t('login_button')}</AuthSubmitButton>
        </Form>
      </CardContent>
      <CardFooter
        className={cn(
          'flex justify-center border-t border-border/50 bg-muted/20',
          modal ? 'shrink-0 p-6 pt-0 sm:p-8 sm:pt-0' : 'p-8 pt-0',
        )}
      >
        {verified ? (offerVerified && <Link className="mt-6 text-sm underline" href="/login">{copy[3]}</Link>) : <div className="mt-6 grid gap-2 text-center"><p className="text-sm font-medium text-muted-foreground">
          {t('no_account')}{' '}
          <Link
            href={registerHref}
            className="text-primary font-black hover:underline uppercase tracking-tight"
          >
            {t('register')}
          </Link>
        </p>{offerVerified && <a className="text-sm underline" href={`/${locale}/login?account=verified`}>{copy[2]}</a>}</div>}
      </CardFooter>
    </Card>
  )
}
