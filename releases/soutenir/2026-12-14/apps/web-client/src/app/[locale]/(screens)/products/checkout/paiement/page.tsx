import { ArrowLeft } from 'lucide-react'
import { isMockDataSource } from '@/lib/mock/data-source'
import { redirect } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getCurrentSimulationQuote } from '@/lib/lisiaro/simulation-quote-server'
import { getCurrentMockCart } from '@/lib/mock/mock-commerce-server'
import { getCurrentCheckoutSession } from '@/lib/mock/mock-checkout-session-server'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { PaiementClient } from './paiement-client'

type Props = {
  params: Promise<{ locale: string }>
}

export default async function CheckoutPaiementPage({ params }: Props) {
  const { locale } = await params
  const viewerSession = await getMockViewerSession()
  const [cart, checkoutSession, quote] = await Promise.all([
    getCurrentMockCart(),
    getCurrentCheckoutSession(),
    getCurrentSimulationQuote(viewerSession?.viewerId ?? null),
  ])

  if (cart.lines.length === 0) {
    redirect(`/${locale}/products/cart`)
  }
  if (!isMockDataSource && !checkoutSession.customer.email) {
    redirect(`/${locale}/products/checkout/infos`)
  }

  return (
    <Screen
      header={
        <div className="flex w-full items-center gap-3">
          <Link
            href={isMockDataSource ? "/products/cart" : "/products/checkout/infos"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white"
            aria-label={isMockDataSource ? (locale === "en" ? "Back to cart" : locale === "nl" ? "Terug naar de winkelwagen" : "Retour au panier") : "Retour aux informations"}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div>
            <p className="text-[10px] font-black uppercase text-white/35">Boutique partenaire</p>
            <p className="text-sm font-black text-white">Simulation</p>
          </div>
        </div>
      }
      className="bg-[#0B0F15]"
      headerClassName="bg-[#0B0F15]/90"
    >
      <PaiementClient
        quote={quote}
        simulationWithoutDetails={isMockDataSource}
        customer={checkoutSession.customer}
        isConnected={Boolean(viewerSession)}
        locale={locale}
      />
    </Screen>
  )
}
