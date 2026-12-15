import { headers } from 'next/headers'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { memberConfigForHost } from '@/lib/lisiaro/member-config'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { RegisterForm } from '@/app/[locale]/(auth)/_components/register-form'

export default async function RegisterPage() {
  await connection()
  if (memberConfigForHost((await headers()).get('host'))?.email) redirect('/' + await getLocale() + '/member/register')
  return publicSupportTrialAvailable ? <LoginForm trialAvailable trialPurpose="register" /> : <RegisterForm />
}
