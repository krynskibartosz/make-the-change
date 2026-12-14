'use server'

import { supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getCurrentMember, endMemberSession } from '@/lib/lisiaro/member-session'
import { publicSupportTrialAvailable, publicTrialOnlyMessage } from '@/lib/support-pilot/public-trial'
import { getSupportPilotProfile, signInSupportPilot, signOutSupportPilot } from '@/lib/support-pilot/session'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect as redirectAfterTrial, RedirectType } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { clearMockViewerSession, getMockViewerSession, setMockViewerSession } from '@/lib/mock/mock-session-server'
import { createMockRegisteredViewerSession, getMockExistingViewerSession } from '@/lib/mock/mock-viewer'
import type { Faction } from '@/lib/domain/types'
import { sanitizeReturnTo } from '@/lib/mock/mock-session'
import { buildPublicAppUrl } from '@/lib/public-url'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { asString } from '@/lib/type-guards'

export type AuthState = {
  error?: string
  success?: string
  redirectUrl?: string
  simulated?: boolean
  errors?: Record<string, string>
  formError?: string
}

function getFormDataString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? asString(value) : ''
}

function trialDestination(raw: string): string {
  if (!raw.startsWith('/') || raw.startsWith('//') || /[\\\u0000-\u001f]/.test(raw)) return '/profile'
  try {
    const base = 'https://lisiaro.invalid'
    const target = new URL(raw, base)
    if (target.origin !== base || !target.pathname.startsWith('/') || target.pathname.startsWith('//')) return '/profile'
    return target.pathname + target.search + target.hash
  } catch {
    return '/profile'
  }
}

export async function startPublicTrial(_state: AuthState, formData: FormData): Promise<AuthState> {
  if (process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' || process.env.MTC_APP_SURFACE !== 'support' || supportPilotEnabled) {
    return { error: 'trial_unavailable' }
  }
  if (await getCurrentMember() || (supportVerifiedAccountEnabled && await getSupportPilotProfile())) {
    return { error: 'verified_session_active' }
  }
  await setMockViewerSession(getMockExistingViewerSession())
  revalidatePath('/', 'layout')
  const locale = await getLocale()
  redirectAfterTrial(`/${locale}${trialDestination(getFormDataString(formData, 'returnTo'))}`, RedirectType.replace)
}

export async function login(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const explicitlyVerified = getFormDataString(formData, 'account') === 'verified'
  if (explicitlyVerified && !supportVerifiedAccountEnabled) return { formError: 'Connexion non autorisée' }
  if (publicSupportTrialAvailable && !explicitlyVerified) {
    return { formError: publicTrialOnlyMessage(await getLocale()) }
  }
  const email = getFormDataString(formData, 'email')
  const password = getFormDataString(formData, 'password')
  const returnToRaw = getFormDataString(formData, 'returnTo')

  const errors: Record<string, string> = {}
  if (!email) errors.email = 'Email is required'
  if (!password) errors.password = 'Password is required'
  if (Object.keys(errors).length > 0) return { errors }

  if (supportPilotEnabled || explicitlyVerified) {
    if (!await signInSupportPilot(email, password)) return { formError: 'Connexion non autorisée / Sign-in not authorized / Inloggen niet toegestaan' }
    await clearMockViewerSession()
    revalidatePath('/', 'layout')
    return { success: 'true', redirectUrl: '/profile' }
  }

  if (isMockDataSource) {
    if (supportVerifiedAccountEnabled) await signOutSupportPilot()
    await setMockViewerSession(getMockExistingViewerSession(email))
    revalidatePath('/', 'layout')

    return {
      success: 'true',
      redirectUrl: sanitizeReturnTo(returnToRaw, '/profile'),
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { formError: error.message }
  }

  revalidatePath('/', 'layout')
  const safeReturnTo =
    returnToRaw && returnToRaw.startsWith('/') && !returnToRaw.startsWith('//')
      ? returnToRaw
      : '/dashboard'

  return { success: 'true', redirectUrl: safeReturnTo }
}

export async function register(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  if (publicSupportTrialAvailable) {
    return { formError: publicTrialOnlyMessage(await getLocale()) }
  }
  const email = getFormDataString(formData, 'email')
  const password = getFormDataString(formData, 'password')
  if (supportPilotEnabled) return { formError: 'Accès sur invitation / Invitation only / Alleen op uitnodiging' }
  const confirmPassword = getFormDataString(formData, 'confirmPassword')
  const firstName = getFormDataString(formData, 'firstName')
  const lastName = getFormDataString(formData, 'lastName')
  const returnToRaw = getFormDataString(formData, 'returnTo')

  const errors: Record<string, string> = {}
  if (!firstName) errors.firstName = 'Prénom requis'
  if (!lastName) errors.lastName = 'Nom requis'
  if (!email) errors.email = 'Email requis'
  if (!password) errors.password = 'Mot de passe requis'
  if (password && password.length < 8) errors.password = '8 caractères minimum'
  if (password && password !== confirmPassword) errors.confirmPassword = 'Les mots de passe ne correspondent pas'
  if (Object.keys(errors).length > 0) return { errors }

  if (isMockDataSource) {
    const displayName = [firstName, lastName].filter(Boolean).join(' ').trim() || 'Nouveau membre'

    await setMockViewerSession(
      createMockRegisteredViewerSession({
        displayName,
        email,
      }),
    )
    revalidatePath('/', 'layout')

    return {
      success: 'true',
      redirectUrl: `/onboarding/setup?returnTo=${encodeURIComponent(
        sanitizeReturnTo(returnToRaw, '/accueil'),
      )}`,
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
      },
    },
  })

  if (error) {
    return { formError: error.message }
  }

  if (data.user?.identities?.length === 0) {
    return { errors: { email: 'Un compte avec cet email existe déjà' } }
  }

  // Record consents
  if (data.user) {
    try {
      const adminSupabase = createAdminClient()
      const headersList = await headers()
      const ip = headersList.get('x-forwarded-for') || 'unknown'
      const userAgent = headersList.get('user-agent') || 'unknown'

      await adminSupabase
        .schema('identity')
        .from('user_consents')
        .insert([
          {
            user_id: data.user.id,
            consent_type: 'terms_of_use',
            consent_version: '1.0',
            granted: true,
            ip,
            user_agent: userAgent,
          },
          {
            user_id: data.user.id,
            consent_type: 'privacy_policy',
            consent_version: '1.0',
            granted: true,
            ip,
            user_agent: userAgent,
          },
        ])
    } catch (e) {
      // Non-blocking error
      console.error('Failed to record consents', e)
    }
  }

  return { success: 'Check your email to confirm your account' }
}

export async function forgotPassword(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (publicSupportTrialAvailable) {
    return { formError: publicTrialOnlyMessage(await getLocale()) }
  }
  const email = getFormDataString(formData, 'email')
  if (!email) return { errors: { email: 'Email is required' } }
  if (supportPilotEnabled) return { formError: 'Réinitialisation indisponible / Reset unavailable / Reset niet beschikbaar' }
  if (isMockDataSource) return { success: 'true', simulated: true }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: buildPublicAppUrl('/reset-password'),
  })

  if (error) {
    return { formError: error.message }
  }

  return { success: 'Check your email for a password reset link' }
}

export async function logout() {
  const locale = await getLocale()

  if (await getCurrentMember()) await endMemberSession()
  if (isMockDataSource) {
    if (supportVerifiedAccountEnabled) await signOutSupportPilot()
    await clearMockViewerSession()
    revalidatePath('/', 'layout')
    redirect({ href: '/', locale })
  }

  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect({ href: '/', locale })
}

export async function completeMockSetup(formData: FormData) {
  const locale = await getLocale()

  if (!isMockDataSource) {
    redirect({ href: '/profile', locale })
  }

  const factionValue = getFormDataString(formData, 'faction')
  const returnToRaw = getFormDataString(formData, 'returnTo')
  const faction: Faction | null =
    factionValue === 'Vie Sauvage' ||
    factionValue === 'Terres & Forêts' ||
    factionValue === 'Gardiens des mers'
      ? factionValue
      : null

  if (!faction) {
    redirect({ href: '/onboarding/setup', locale })
  }

  const session = await getMockViewerSession()
  if (!session) {
    redirect({ href: '/login', locale })
  }

  const resolvedSession = session as NonNullable<typeof session>

  await setMockViewerSession({
    ...resolvedSession,
    faction,
  })
  revalidatePath('/', 'layout')
  redirect({ href: sanitizeReturnTo(returnToRaw, '/defis'), locale })
}
