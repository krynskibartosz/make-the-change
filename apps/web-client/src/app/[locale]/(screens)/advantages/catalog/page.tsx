import { getAdvantagesData } from '@/app/[locale]/(tabs)/advantages/_features/advantages-data'
import { getLocale } from 'next-intl/server'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { filterAdvantagesByType } from '../_features/mock-advantages'
import { AdvantagesCatalogClient, catalogCopy } from '../_features/advantages-catalog-client'

type Props = {
  searchParams: Promise<{ type?: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: catalogCopy(await getLocale()).title }
}

export default async function AdvantagesCatalogPage({ searchParams }: Props) {
  const [{ type }, locale] = await Promise.all([searchParams, getLocale()])
  const { title, back } = catalogCopy(locale, type)
  const advantages = filterAdvantagesByType((await getAdvantagesData()).availableAdvantages, type)

  return (
    <Screen
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      desktopBreadcrumb={{ title, fallbackHref: '/advantages' }}
      header={
        <div className="flex w-full items-center gap-3">
          <Link
            href="/advantages"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-colors active:bg-white/10"
            aria-label={back}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <span className="text-sm font-black text-white">{title}</span>
        </div>
      }
      className="bg-[#0B0F15]"
    >
      <AdvantagesCatalogClient advantages={advantages} filter={type} locale={locale} />
    </Screen>
  )
}
