import { connection } from 'next/server'
import { publicSupportTrialAvailable } from '@/lib/support-pilot/public-trial'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { RegisterForm } from '@/app/[locale]/(auth)/_components/register-form'

export default async function RegisterPage() {
  await connection()
  return publicSupportTrialAvailable ? <LoginForm trialAvailable trialPurpose="register" /> : <RegisterForm />
}
