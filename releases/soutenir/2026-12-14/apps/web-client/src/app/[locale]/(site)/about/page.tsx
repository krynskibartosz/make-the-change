import { AboutEditorialDesktop } from '@/app/[locale]/_components/editorial-desktop'
import { getLocale, getTranslations } from 'next-intl/server'
import { AboutGenesis } from './_features/about-genesis'
import { AboutHeroManifest } from './_features/about-hero-manifest'
import { AboutLetter } from './_features/about-letter'
import { AboutModelBento } from './_features/about-model-bento'
import { AboutScrollShell } from './_features/about-scroll-shell'
import { AboutStickyCta } from './_features/about-sticky-cta'
import { AboutTeamCarousel } from './_features/about-team-carousel'
import { AboutFieldProof } from './_features/about-field-proof'
import { AboutChronologyTimeline } from './_features/about-chronology-timeline'
import { buildAboutViewModel } from './_features/about.view-model'

export default async function AboutPage() {
  const locale = await getLocale()
  const t = await getTranslations('about')
  const viewModel = await buildAboutViewModel(t)

  return (
    <>
      {process.env.MTC_LISIARO_PREVIEW === '1' ? <AboutEditorialDesktop locale={locale} /> : null}
      <div data-lisiaro-editorial-mobile="">
        <AboutScrollShell title="À propos">
      <AboutHeroManifest {...viewModel.hero} />
      <AboutGenesis {...viewModel.genesis} />
      <AboutModelBento {...viewModel.model} />
      <AboutChronologyTimeline {...viewModel.timeline} />
      <AboutTeamCarousel {...viewModel.team} />
      <AboutFieldProof {...viewModel.fieldProof} />
      <AboutLetter {...viewModel.letter} />
      <AboutStickyCta {...viewModel.cta} />
        </AboutScrollShell>
      </div>
    </>
  )
}
