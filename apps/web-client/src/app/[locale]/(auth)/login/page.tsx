import { isMockDataSource } from '@/lib/mock/data-source'
import { connection } from 'next/server'
import { LoginForm } from '@/app/[locale]/(auth)/_components/login-form'
import { supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ account?: string }> }) {
  await connection()
  const { account } = await searchParams
  return <LoginForm trialAvailable={isMockDataSource && process.env.MTC_APP_SURFACE === 'support' && !supportPilotEnabled} verified={supportPilotEnabled || (supportVerifiedAccountEnabled && account === 'verified')} offerVerified={supportVerifiedAccountEnabled && !supportPilotEnabled} />
}
