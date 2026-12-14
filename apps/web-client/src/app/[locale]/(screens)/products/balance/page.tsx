import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'

export default async function ProductsBalancePage() {
  const locale = await getLocale()
  redirect({ href: '/advantages/balance', locale })
}
