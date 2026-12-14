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
} from '@make-the-change/core/ui'
import { ArrowLeft, Mail, Sparkles } from 'lucide-react'
import { AuthSubmitButton } from '@/app/[locale]/(auth)/_components/auth-submit-button'
import { FormErrorAlert } from '@/app/[locale]/(auth)/_components/form-error-alert'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useActionState } from 'react'
import { type AuthState, forgotPassword } from '@/app/[locale]/(auth)/actions'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'

const simulation = {
  fr: ['Demande simulée', 'Aucun e-mail n’a été envoyé et aucun mot de passe n’a été modifié.', 'Tu peux retourner à la connexion de démonstration.', 'L’envoi est simulé dans cette démo. Aucun e-mail ne sera envoyé.'],
  en: ['Request simulated', 'No email was sent and no password was changed.', 'You can return to the demo sign-in page.', 'This demo simulates sending a request. No email will be sent.'],
  nl: ['Aanvraag gesimuleerd', 'Er is geen e-mail verzonden en geen wachtwoord gewijzigd.', 'Ga terug naar het aanmeldscherm van de demo.', 'De verzending wordt gesimuleerd. Er wordt geen e-mail verzonden.'],
} as const

export function ForgotPasswordForm() {
  const t = useTranslations('auth')
  const locale = useLocale()
  const returnTo = useSearchParams().get('returnTo')
  const loginHref = returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login'
  const copy = simulation[locale === 'en' || locale === 'nl' ? locale : 'fr']
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(forgotPassword, {})

  if (state.success) {
    return (
      <Card data-mtc-auth-card data-lisiaro-recovery className="border bg-background/60 shadow-2xl backdrop-blur-xl rounded-[2.5rem] overflow-hidden w-full max-w-lg mx-auto">
        <CardContent className="p-10 text-center space-y-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[2rem] bg-client-emerald-500/10 border border-client-emerald-500/20">
            <Mail className="h-10 w-10 text-client-emerald-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black tracking-tight">{state.simulated ? copy[0] : t('forgot_success_title')}</h2>
            <p className="text-muted-foreground font-medium leading-relaxed">{state.simulated ? copy[1] : state.success}</p>
          </div>

          <div className="p-6 rounded-2xl bg-muted/30 text-sm font-medium text-muted-foreground leading-relaxed">
            {state.simulated ? copy[2] : t('forgot_success_hint')}
          </div>

          <Link href={loginHref} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-border font-bold">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />{t('back_to_login')}
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card data-mtc-auth-card data-lisiaro-recovery className="border bg-background/60 shadow-2xl backdrop-blur-xl rounded-[2.5rem] overflow-hidden w-full max-w-lg mx-auto">
      <CardHeader className="p-8 pb-4 text-center space-y-2">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
          <Sparkles className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-3xl font-black tracking-tight">{t('reset_password')}</CardTitle>
        <CardDescription className="text-sm font-medium">{isMockDataSource ? copy[3] : t('forgot_help_text')}</CardDescription>
      </CardHeader>
      <CardContent className="p-8 pt-4">
        <Form action={formAction} errors={state.errors} className="space-y-6">
          <FormErrorAlert error={state.formError ?? state.error} />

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

          <AuthSubmitButton loading={isPending}>{t('reset_password_button')}</AuthSubmitButton>
        </Form>
      </CardContent>
      <CardFooter className="p-8 pt-0 flex justify-center border-t border-border/50 bg-muted/20">
        <Link
          href={loginHref}
          className="text-xs font-bold text-primary hover:underline uppercase tracking-widest mt-6 flex items-center gap-2"
        >
          <ArrowLeft className="h-3 w-3" />
          {t('back_to_login')}
        </Link>
      </CardFooter>
    </Card>
  )
}
