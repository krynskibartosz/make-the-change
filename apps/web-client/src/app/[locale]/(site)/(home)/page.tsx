import { LisiaroAccueilFinal } from './lisiaro-accueil-final'
import { LisiaroLanding, LisiaroLandingFooter } from './lisiaro-landing'
import { LisiaroBrand } from '@/components/lisiaro/brand'
import type { Locale } from '@make-the-change/core/i18n'
import { defaultLocale, isLocale } from '@make-the-change/core/i18n'
import type { Metadata } from 'next'
import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { HomeEcosystemSection } from '@/app/[locale]/(site)/(home)/_components/sections/home-ecosystem-section'
import { HomeFaqSection } from '@/app/[locale]/(site)/(home)/_components/sections/home-faq-section'
import { HomeFinalCtaSection } from '@/app/[locale]/(site)/(home)/_components/sections/home-final-cta-section'
import { HomeFeaturedProductsSection } from '@/app/[locale]/(site)/(home)/_components/sections/home-featured-products-section'
import { HomeFeaturedProjectsSection } from '@/app/[locale]/(site)/(home)/_components/sections/home-featured-projects-section'
import { HomeGamificationSection } from '@/app/[locale]/(site)/(home)/_components/sections/home-gamification-section'
import { HomeHeroContent } from '@/app/[locale]/(site)/(home)/_components/layout/home-hero-content'
import { HomeReveal } from '@/app/[locale]/(site)/(home)/_components/layout/home-reveal'
import { MarketingStepsSection } from '@/app/[locale]/(site)/(home)/_components/sections/marketing-steps-section'
import { Logo } from '@/components/ui/logo'
import { Link } from '@/i18n/navigation'
import { getPublicAppUrl } from '@/lib/public-url'
import { getLocalizedContent } from '@/lib/utils'
import { getHomeServerData } from './_api/home.server-data'

const HERO_POSTER_URL = '/images/projects/antsirabe-ruchers-1.jpg'
const demo = process.env.NEXT_PUBLIC_MTC_DATA_SOURCE === 'mock'

function toLocaleForOpenGraph(locale: string) {
  if (locale === 'fr') return 'fr_FR'
  if (locale === 'nl') return 'nl_NL'
  return 'en_US'
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'metadata' })
  const baseUrl = getPublicAppUrl()

  const isLisiaro = process.env.MTC_LISIARO_PREVIEW === '1'
  const pageLocale = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const brand = {
    fr: { title: 'Soutenir le vivant', description: 'Découvrez les projets de biodiversité, ce que le soutien pourrait financer et les nouvelles du terrain.' },
    en: { title: 'Support nature', description: 'Explore biodiversity projects, what support could fund and the updates from the field.' },
    nl: { title: 'Steun de natuur', description: 'Ontdek biodiversiteitsprojecten, wat steun kan financieren en het nieuws uit het veld.' },
  }[pageLocale]
  const title = isLisiaro ? brand.title : t('title')
  const description = isLisiaro ? brand.description : t('description')
  const image = isLisiaro ? {
    url: `${baseUrl}/images/lisiaro/support-partage.jpg`, width: 1200, height: 630, alt: 'Lisiaro',
  } : undefined

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: isLisiaro ? 'Lisiaro' : 'Make the Change',
      locale: toLocaleForOpenGraph(locale),
      url: `${baseUrl}/${locale}`,
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      ...(image ? { title, description, images: [image] } : {}),
    },
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        fr: `${baseUrl}/fr`,
        en: `${baseUrl}/en`,
        nl: `${baseUrl}/nl`,
      },
    },
  }
}

async function HomePage() {
  const requestLocale = await getLocale()
  if (demo && process.env.MTC_LISIARO_PREVIEW === '1' && requestLocale === 'fr') {
    return <LisiaroAccueilFinal />
  }
  const [t, { featuredProjectsState, featuredProductsState, activeProducersState }] =
    await Promise.all([getTranslations('home_v2'), getHomeServerData()])
  const locale: Locale = isLocale(requestLocale) ? requestLocale : defaultLocale

  const brandedDemo = demo && process.env.MTC_LISIARO_PREVIEW === '1'
  const projects = featuredProjectsState.status === 'ready' ? featuredProjectsState.value.map(project => ({
    ...project,
    name_default: getLocalizedContent(project.name_i18n, locale, project.name_default || ''),
    description_default: getLocalizedContent(project.description_i18n, locale, project.description_default || ''),
  })) : []
  const products = featuredProductsState.status === 'ready' ? featuredProductsState.value.map(product => ({
    ...product,
    name_default: getLocalizedContent(product.name_i18n, locale, product.name_default || ''),
  })) : []
  return (
    <>
      {brandedDemo ? <LisiaroLanding locale={locale} /> : <section data-mtc-field-hero className="relative flex min-h-[100svh] flex-col px-6 pb-6 pt-12 overflow-hidden bg-black">
        <Image src={HERO_POSTER_URL} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="object-cover" />
        <div
          data-mtc-field-scrim className="absolute inset-0"
          aria-hidden="true"
        />

        <div data-mtc-field-brand className="absolute left-6 top-12 z-20">
          <Link href="/" className="inline-flex items-center gap-2">
            {process.env.MTC_LISIARO_PREVIEW === '1' ? (
              <span className="lisiaro-home-lockup"><LisiaroBrand surface="support" /></span>
            ) : <>
              <Logo variant="icon" width={34} height={34} className="h-8 w-8" />
              <span className="text-lg font-bold tracking-tight text-white drop-shadow-md">Make the Change</span>
            </>}
          </Link>
        </div>

        {/* Spacer to push content to bottom */}
        <div className="flex-1" aria-hidden="true" />

        <HomeHeroContent 
          title={demo ? ({fr:'Le vivant, sur le terrain.',en:'Life, on the ground.',nl:'De natuur, van dichtbij.'}[locale]) : t('hero.title')} 
          subtitle={demo ? ({fr:'Découvrez les projets, ce que leur soutien finance et les nouvelles du terrain. Ici, tout soutien est simulé, sans paiement.',en:'Explore the projects, what support pays for, and updates from the field. All support here is simulated, with no payment.',nl:'Ontdek de projecten, wat steun financiert en nieuws uit het veld. Alle steun wordt hier gesimuleerd, zonder betaling.'}[locale]) : t('hero.subtitle')} 
          cta={t('hero.cta')}
          eyebrow={demo ? ({fr:'Carnets du vivant · Démonstration',en:'Field notes · Demo',nl:'Veldnotities · Demo'}[locale]) : undefined} 
        />
      </section>}

      <div>
      <HomeReveal>
        <MarketingStepsSection variant="default" />
      </HomeReveal>

      {featuredProjectsState.status === 'ready' ? (
        <HomeReveal>
          <HomeFeaturedProjectsSection
            title={t('projects.title')}
            viewAllLabel={t('projects.view_all')}
            projects={brandedDemo ? projects.slice(0, 3) : projects}
            variant="default"
          />
        </HomeReveal>
      ) : null}

      {featuredProductsState.status === 'ready' ? (
        <HomeReveal>
          <HomeFeaturedProductsSection
            title={t('shop.title')}
            viewAllLabel={t('shop.view_all')}
            products={products}
            variant="muted"
          />
        </HomeReveal>
      ) : null}

      <HomeReveal>
        <HomeGamificationSection variant="default" />
      </HomeReveal>

      <HomeReveal>
        <HomeEcosystemSection
          producers={activeProducersState.status === 'ready' ? activeProducersState.value : []}
          variant="muted"
        />
      </HomeReveal>

      {!brandedDemo && (
        <HomeReveal>
          <HomeFaqSection variant="default" />
        </HomeReveal>
      )}

      <HomeReveal>
        <HomeFinalCtaSection variant="default" />
      </HomeReveal>
      {brandedDemo && <LisiaroLandingFooter locale={locale} />}
      </div>
    </>
  )
}

export default HomePage
