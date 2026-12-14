'use client'

import { ArrowRight, Bird, Newspaper } from 'lucide-react'
import Image from 'next/image'
import { useLocale } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { MarketingSection } from '@/app/[locale]/(site)/_features/marketing-section'

const copy = {
  fr: {
    title: 'Après le soutien, les nouvelles du terrain.',
    description: 'Suis les projets qui te tiennent à cœur et découvre les espèces qui y vivent.',
    update: 'Nouvelles du terrain',
    updateBody: 'Retrouve les dernières nouvelles dans la fiche de chaque projet.',
    species: 'Les espèces, dans leur milieu',
    speciesBody: 'Le BioDex explique le rôle des espèces et leur lien avec les projets.',
    projects: 'Découvrir les projets',
    biodex: 'Ouvrir le BioDex',
  },
  en: {
    title: 'After you support, follow what happens.',
    description: 'Follow the projects you care about and discover the species that live there.',
    update: 'Updates from the field',
    updateBody: 'Find the latest news on each project page.',
    species: 'Species in their habitats',
    speciesBody: 'The BioDex explains what species do and how they relate to each project.',
    projects: 'Explore projects',
    biodex: 'Open the BioDex',
  },
  nl: {
    title: 'Volg wat er gebeurt na je steun.',
    description: 'Volg de projecten die je belangrijk vindt en ontdek de soorten die er leven.',
    update: 'Nieuws uit het veld',
    updateBody: 'Op elke projectpagina vind je het laatste nieuws.',
    species: 'Soorten in hun leefomgeving',
    speciesBody: 'De BioDex legt uit welke rol soorten spelen en hoe ze bij de projecten horen.',
    projects: 'Ontdek de projecten',
    biodex: 'Open de BioDex',
  },
} as const

export function HomeGamificationSection({
  variant = 'default',
}: {
  variant?: 'default' | 'muted'
}) {
  const locale = useLocale()
  const t = locale === 'en' ? copy.en : locale === 'nl' ? copy.nl : copy.fr

  return (
    <MarketingSection
      title={t.title}
      description={t.description}
      variant={variant}
      size="lg"
      className="bg-[#121619] text-white"
    >
      <div className="grid gap-3 md:grid-cols-2">
        <article className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Newspaper className="size-4 text-lime-300" aria-hidden="true" />
            {t.update}
          </h3>
          <p className="text-sm leading-relaxed text-white/65">{t.updateBody}</p>
          <Link href="/projects" className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 pt-2 text-sm font-bold text-lime-300 hover:underline">
            {t.projects} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </article>
        <article className="relative isolate flex min-h-52 flex-col justify-end gap-3 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6">
          <Image src="/images/chouette-effrai.png" alt="" fill sizes="(max-width: 767px) 100vw, 45vw" className="-z-20 object-cover object-[70%_45%]" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/80 to-black/35" aria-hidden="true" />
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Bird className="size-4 text-lime-300" aria-hidden="true" />
            {t.species}
          </h3>
          <p className="max-w-72 text-sm leading-relaxed text-white/85">{t.speciesBody}</p>
          <Link href="/profile/biodex" className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold text-lime-300 hover:underline">
            {t.biodex} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </article>
      </div>
    </MarketingSection>
  )
}
