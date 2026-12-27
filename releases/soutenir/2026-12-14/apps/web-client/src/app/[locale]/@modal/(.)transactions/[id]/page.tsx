import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { TransactionReceipt } from '@/app/[locale]/(screens)/profile/contributions/_features/transaction-receipt'

interface InterceptedTransactionPageProps {
  params: Promise<{
    locale: string
    id: string
  }>
  searchParams: Promise<{
    type?: string | string[]
  }>
}

export default async function InterceptedTransactionPage({ params, searchParams }: InterceptedTransactionPageProps) {
  const { id } = await params
  const { type } = await searchParams

  if (!id || (type !== 'support' && type !== 'donation' && type !== 'order')) {
    notFound()
  }

  if (type === 'support' && process.env.MTC_APP_SURFACE === 'support') {
    redirect({href:`/profile/contributions/support/${encodeURIComponent(id)}`,locale:await getLocale()})
  }

  return (
    <FullScreenSlideModal title="Détail de l'opération" fallbackHref="/profile/contributions" headerMode="close">
      <TransactionReceipt transactionId={id} transactionType={type} />
    </FullScreenSlideModal>
  )
}
