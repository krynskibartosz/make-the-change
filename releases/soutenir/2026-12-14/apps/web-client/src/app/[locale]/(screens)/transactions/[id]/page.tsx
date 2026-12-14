import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { TransactionReceipt } from '@/app/[locale]/(screens)/profile/contributions/_features/transaction-receipt'
import { Link } from '@/i18n/navigation'

export const metadata: Metadata = {
  title: "Détail de l’opération | Lisiaro",
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ type?: string | string[] }>
}

export default async function TransactionPage({ params, searchParams }: Props) {
  const { id } = await params
  const { type } = await searchParams
  if (!id || (type !== 'support' && type !== 'donation' && type !== 'order')) notFound()

  return (
    <Screen className="bg-[#0B0F15] text-white">
      <header className="px-6 pt-6">
        <Link href="/profile/contributions" className="underline underline-offset-4">
          Retour aux contributions
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Détail de l’opération</h1>
      </header>
      <TransactionReceipt transactionId={id} transactionType={type} />
    </Screen>
  )
}
