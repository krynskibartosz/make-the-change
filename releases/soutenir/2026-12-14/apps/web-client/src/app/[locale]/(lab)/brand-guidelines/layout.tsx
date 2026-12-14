import { NextIntlClientProvider } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { getLocale, getMessages } from 'next-intl/server'
import type { PropsWithChildren } from 'react'
import { GuidelinesHero } from '@/app/[locale]/(lab)/brand-guidelines/_features/guidelines-hero'
import { GuidelinesNav } from '@/app/[locale]/(lab)/brand-guidelines/_features/guidelines-nav'

export default async function BrandGuidelinesLayout({ children }: PropsWithChildren) {
  const [{ brand_guidelines }, locale] = await Promise.all([getMessages(), getLocale()])
  const notes = locale === 'nl'
    ? { note: 'Historische stijlgids. Niet gebruiken als de actuele huisstijl van Lisiaro.', home: 'Naar Lisiaro' }
    : locale === 'en'
      ? { note: 'Archived brand guidelines. This is not the current Lisiaro identity.', home: 'Visit Lisiaro' }
      : { note: 'Charte historique. Elle ne décrit pas l’identité actuelle de Lisiaro.', home: 'Voir Lisiaro' }
  return (
    <NextIntlClientProvider messages={brand_guidelines ? { brand_guidelines } : {}}>
      <section className="bg-muted/40">
        <div className="mx-auto hidden max-w-[1360px] items-center justify-between gap-5 px-4 py-3 text-sm text-muted-foreground lg:flex">
          <p>{notes.note}</p>
          <Link href="/" className="inline-flex min-h-11 shrink-0 items-center rounded-sm font-semibold text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{notes.home}</Link>
        </div>
        <GuidelinesHero />

        <div className="mx-auto max-w-[1360px] px-4 py-6 md:py-10">
          <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 xl:gap-8">
            <aside className="mb-4 lg:col-span-3 lg:mb-0 xl:col-span-2">
              <GuidelinesNav />
            </aside>

            <div className="min-w-0 space-y-8 pb-24 md:pb-16 lg:col-span-9 lg:pb-10 xl:col-span-10">
              {children}
            </div>
          </div>
        </div>
      </section>
    </NextIntlClientProvider>
  )
}
