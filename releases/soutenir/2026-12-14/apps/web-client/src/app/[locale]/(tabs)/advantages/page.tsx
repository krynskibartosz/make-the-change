import { PublishedCatalogueTeaser } from '@/components/lisiaro/published-catalogue'
import { getLocale } from 'next-intl/server'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { TabScreen } from '@/app/[locale]/(tabs)/_components/tab-screen'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getCurrentMockImpactCreditsBalance } from '@/lib/mock/mock-member-data-server'
import { getCurrentViewer } from '@/lib/mock/mock-session-server'
import {
  AdvantagesFloatingBalance,
  AdvantagesMembership,
  AdvantagesOffers,
  AdvantagesShell,
  AdvantagesWallet,
  AdvantagesWalletFallback,
  AvailableBenefitsFallback,
} from './_features/advantages-tab'
import { getAdvantagesData } from './_features/advantages-data'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return { title: locale === 'en' ? 'Benefits' : locale === 'nl' ? 'Voordelen' : 'Avantages' }
}

async function loadViewer() {
  // Session-specific data is never part of a cached catalogue response.
  await connection()
  const viewer = isMockDataSource ? await getCurrentViewer() : null
  return {
    isConnected: viewer !== null,
    impactCredits: viewer ? await getCurrentMockImpactCreditsBalance(viewer.viewerId, viewer.faction) : 0,
  }
}

type ViewerPromise = ReturnType<typeof loadViewer>

async function Wallet({ locale, viewer }: { locale: string; viewer: ViewerPromise }) {
  return <AdvantagesWallet locale={locale} {...await viewer} />
}
async function FloatingBalance({ viewer }: { viewer: ViewerPromise }) {
  return <AdvantagesFloatingBalance {...await viewer} />
}
async function Membership({ locale, viewer }: { locale: string; viewer: ViewerPromise }) {
  return <AdvantagesMembership locale={locale} isConnected={(await viewer).isConnected} />
}
async function Offers({ locale, data, viewer }: {
  locale: string
  data: ReturnType<typeof getAdvantagesData>
  viewer: ViewerPromise
}) {
  const catalogue = await data
  return <>
    <AdvantagesOffers data={catalogue} locale={locale}
      membership={<Suspense fallback={null}><Membership viewer={viewer} locale={locale} /></Suspense>} />
    <Suspense fallback={null}>
      <PublishedCatalogueTeaser kind="benefit" locale={locale} knownSlugs={new Set(catalogue.availableAdvantages.map(item => item.id))} />
    </Suspense>
  </>
}

export default async function AdvantagesPage() {
  const locale = await getLocale()
  const viewer = loadViewer()
  const data = getAdvantagesData()
  return (
    <TabScreen className="bg-[#0B0F15]">
      <div className="relative w-full">
        <AdvantagesShell locale={locale}
          wallet={<Suspense fallback={<AdvantagesWalletFallback />}><Wallet locale={locale} viewer={viewer} /></Suspense>}
          badges={<Suspense fallback={null}><FloatingBalance viewer={viewer} /></Suspense>}
        >
          <Suspense fallback={<AvailableBenefitsFallback locale={locale} />}>
            <Offers data={data} locale={locale} viewer={viewer} />
          </Suspense>
        </AdvantagesShell>
      </div>
    </TabScreen>
  )
}
