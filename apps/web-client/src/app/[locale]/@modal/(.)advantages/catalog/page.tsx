import { getLocale } from 'next-intl/server'
import { getAdvantagesData } from '@/app/[locale]/(tabs)/advantages/_features/advantages-data'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { AdvantagesCatalogClient, catalogCopy } from '@/app/[locale]/(screens)/advantages/_features/advantages-catalog-client'
import {
  filterAdvantagesByType,
} from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'

type Props = {
  searchParams: Promise<{ type?: string }>
}

export default async function AdvantagesCatalogModalPage({ searchParams }: Props) {
  const [{ type }, locale] = await Promise.all([searchParams, getLocale()])
  const { title } = catalogCopy(locale, type)
  const advantages = filterAdvantagesByType((await getAdvantagesData()).availableAdvantages, type)

  return (
    <FullScreenSlideModal
      fallbackHref="/advantages"
      headerMode="back"
      title={title}
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      className="bg-[#0B0F15]"
      contentClassName="overflow-y-auto"
    >
      <AdvantagesCatalogClient advantages={advantages} filter={type} locale={locale} />
    </FullScreenSlideModal>
  )
}
