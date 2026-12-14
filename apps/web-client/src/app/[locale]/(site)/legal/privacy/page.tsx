import { redirect } from '@/i18n/navigation'

export default async function LegacyPrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  redirect({ href: '/privacy#privacy-data', locale })
}
