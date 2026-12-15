import { getNetlifyMember } from '@/lib/lisiaro/netlify-account'
import { getCurrentMember } from '@/lib/lisiaro/member-session'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { TabScreen } from '../_components/tab-screen'
import { isMockDataSource } from '@/lib/mock/data-source'
import { ResponsiveProfile } from './_features/desktop-profile'
import { getPublicNotebookCounts } from './_features/public-notebook-counts'
import { supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { getCurrentProfile } from '@/lib/mock/mock-session-server'
import AuthenticatedProfile from './_features/authenticated-profile'
import GuestProfile from './_features/guest-profile'

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Profil' }
}

export default async function ProfilePage() {
  if (await getNetlifyMember()) redirect('/' + await getLocale() + '/member/netlify-account')
  if (await getCurrentMember()) redirect('/' + await getLocale() + '/member/profile')
  const profile = isMockDataSource ? await getCurrentProfile() : null
  const branded = process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE !== 'learn'

  if (branded) {
    const simulation = profile && {
      beesSaved: profile.beesSaved,
      honeyGeneratedKg: profile.honeyGeneratedKg,
      co2CapturedKg: profile.co2CapturedKg,
      impactCreditsBalance: profile.impactCreditsBalance,
    }
    const [locale, identity] = await Promise.all([getLocale(), supportVerifiedAccountEnabled ? getSupportPilotProfile() : null])
    const catalogue = identity ? await getPublicNotebookCounts() : undefined
    return <TabScreen><ResponsiveProfile locale={locale} simulation={identity ? null : simulation} verifiedName={identity?.displayName} catalogue={catalogue} /></TabScreen>
  }

  if (profile) {
    return <AuthenticatedProfile profile={profile} />
  }

  return <GuestProfile />
}
