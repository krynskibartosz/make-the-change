'use client'

/**
 * [ACTUEL_CODE] [SOURCE_PROTOTYPE]
 * Page producteur - Architecture éditoriale premium
 *
 * Structure:
 * 1. Hero immersif (double localisation)
 * 2. Mission (pourquoi ils existent)
 * 3. Preuves (crédibilité terrain)
 * 4. Projets (actions terrain) — estimation intégrée ici
 * 5. Espèces (lien biodiversité)
 * 6. Histoire (modulaire)
 * 7. Avantages Make the Change
 * 8. Produits (conséquence naturelle)
 * 9. CTA (engagement)
 *
 * Mobile-first, storytelling, preuves, rythme.
 */

import type { Advantage } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { useLocale } from 'next-intl'
import { PartnerFacts, PartnerMission, PartnerPractices, partnerWords } from './_components/partner-carnet'
import { PartnerMethodPlate } from './_components/partner-method-plate'
import { CtaFinal } from './_components/cta-final'
import { MissionSection } from './_components/mission-section'
import { ProducerAdvantagesSection } from './_components/producer-advantages-section'
import { ProducerChapterNav, ProducerMobileChapterNav } from './_components/producer-chapter-nav'
import { mobileProducerChapters } from './_components/producer-mobile-chapters'
import { ProducerHero } from './_components/producer-hero'
import { ProductsSection } from './_components/products-section'
import { ProjectsSection } from './_components/projects-section'
import { ProofGrid } from './_components/proof-grid'
import { SpeciesSection } from './_components/species-section'
import { TrilogyFieldNote } from './_components/trilogy-field-note'
import { StoryBlocks } from './_components/story-blocks'
import { LisiaroDomainIcon } from '@/components/lisiaro/domain-icon'
import { PartnerPhotoGallery, partnerGalleryCopy } from './_components/partner-photo-gallery'
import { partnerGalleryPhotos } from './_components/partner-gallery-data'
import type { PublicProducer } from './producer-detail-data'
import './producer-editorial.css'
import './partner-carnet.css'
import './partner-photos.css'

type ProducerDetailsProps = {
  producer: PublicProducer
  producerAdvantages: Advantage[]
  enablePhotoGallery?: boolean
  enableMobileChapters?: boolean
}

export function ProducerDetails({ producer, producerAdvantages, enablePhotoGallery = false, enableMobileChapters = false }: ProducerDetailsProps) {
  const locale = useLocale()
  const desktop = partnerWords(locale)
  const galleryPhotos = enablePhotoGallery ? partnerGalleryPhotos(producer.slug, producer.visualAssets?.story, locale) : []
  const galleryTitle = partnerGalleryCopy[locale === 'en' || locale === 'nl' ? locale : 'fr'].title
  const isTrilogy = producer.slug === 'trilogy-ocean-restoration'
  const hasMethodPlate = producer.slug === 'habeebee-belgique'
  const methodNotesTitle = locale === 'en' ? 'Practices and certifications'
    : locale === 'nl' ? 'Werkwijzen en certificeringen' : 'Repères et certifications'
  const fieldLabel = locale === 'en' ? 'In the field' : locale === 'nl' ? 'Op het terrein' : 'Sur le terrain'
  const firstCertif = producer.proofCards?.find((c) => c.proofType === 'certification')
  const certifName = firstCertif?.label.replace(/^Certification\s+/i, '')
  const trustLine = producer.editorialIdentity?.foundedYear
    ? `Depuis ${producer.editorialIdentity.foundedYear}${certifName ? ` • ${certifName}` : ''}`
    : undefined

  const firstProject = producer.projects.find((project) => project.slug && project.name_default)
  const featuredProject =
    producer.slug === 'ilanga-nature' && firstProject?.slug && firstProject.name_default
      ? { href: `/projects/${firstProject.slug}`, name: firstProject.name_default }
      : undefined

  const chapters = [
    { id: 'producer-mission', label: 'La mission', show: Boolean(producer.missionPillars?.length) },
    { id: 'producer-practices', label: 'Les repères', desktopLabel: isTrilogy ? fieldLabel : undefined, show: Boolean(producer.proofCards?.length) },
    { id: 'producer-photos', label: galleryTitle, show: galleryPhotos.length >= 2 },
    { id: 'producer-projects', label: 'Les projets', show: producer.projects.length > 0 },
    { id: 'producer-biodiversity', label: 'Le vivant', desktopLabel: desktop.live, show: producer.species.length > 0 },
    { id: 'producer-story', label: 'L’histoire', show: Boolean(producer.storyBlocks?.length) },
    { id: 'producer-benefits', label: 'Les avantages', show: producerAdvantages.length > 0 },
    { id: 'producer-products', label: 'Les produits', desktopLabel: producer.products.length ? desktop.shop : desktop.programs, show: Boolean(producer.products.length || producer.partnerCatalogOverview?.families.length) },
  ].filter(chapter => chapter.show)

  const mobileChapters = enableMobileChapters ? mobileProducerChapters(locale, chapters.length, {
    practices: Boolean(producer.proofCards?.length),
    projects: producer.projects.length > 0,
    products: producer.products.length > 0,
  }) : []

  return (
    <div className="lz-producer bg-[#0B0F15] text-white pb-8" data-partner-carnet data-partner-slug={producer.slug}>
      {/* 1. Hero immersif */}
      <ProducerHero
        slug={producer.slug}
        name={producer.name_default}
        tagline={producer.tagline}
        partnerType={producer.partnerType}
        locations={producer.locations}
        images={producer.images}
        visualAssets={producer.visualAssets}
        editorialIdentity={producer.editorialIdentity}
        trustLine={trustLine}
        featuredProject={featuredProject}
        hasProjects={producer.projects.length > 0}
        overviewAnchor={mobileChapters.length > 0}
      />
      {mobileChapters.length > 0 ? <ProducerMobileChapterNav chapters={mobileChapters} locale={locale} /> : null}
      <PartnerFacts producer={producer} locale={locale} officialSite={isTrilogy ? 'https://www.trilogyoceanrestoration.org/' : undefined} />

      <div className="lz-producer-layout mx-auto mt-6 w-full max-w-[70rem] md:mt-10 md:px-6 lg:px-10">
        {chapters.length > 0 && <ProducerChapterNav chapters={chapters} name={producer.name_default} logoUrl={producer.visualAssets?.logo} />}
        <div className="lz-producer-article">
          {producer.publicPresentation && (
            <section aria-label={producer.name_default} className="lz-producer-presentation mx-auto my-6 max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-5 md:p-8">
              <p className="whitespace-pre-line text-sm leading-relaxed md:text-base">{producer.publicPresentation}</p>
            </section>
          )}
          {/* 2. Mission */}
          {producer.missionPillars?.length ? (
            <div className="lz-producer-chapter" id="producer-mission" tabIndex={-1}>
              <PartnerMission pillars={producer.missionPillars} subtitle={producer.editorialIdentity?.missionIntro} locale={locale} />
              <div className="lz-partner-handheld">
              <MissionSection
                partnerName={producer.name_default}
                pillars={producer.missionPillars}
                subtitle={producer.editorialIdentity?.missionIntro}
              />
              </div>
            </div>
          ) : null}

          {/* 3. Preuves & crédibilité */}
          <div className="lz-producer-chapter mt-10" id="producer-practices" tabIndex={-1} data-producer-empty={!producer.proofCards?.length}>
            {hasMethodPlate && <PartnerMethodPlate locale={locale} title={desktop.method} />}
            {isTrilogy
              ? <TrilogyFieldNote locale={locale} hasProject={producer.projects.length > 0} />
              : <PartnerPractices cards={producer.proofCards ?? []} locale={locale} heading={hasMethodPlate ? methodNotesTitle : undefined} />}
            <div className="lz-partner-handheld"><ProofGrid partnerSlug={producer.slug} partnerName={producer.name_default} cards={producer.proofCards} heading={hasMethodPlate ? methodNotesTitle : undefined} /></div>
          </div>

          {galleryPhotos.length >= 2 && (
            <section className="lz-producer-chapter lz-partner-photos mt-16" id="producer-photos" aria-labelledby="producer-photos-title" tabIndex={-1}>
              <h2 id="producer-photos-title"><LisiaroDomainIcon name="galerie" size={20} />{galleryTitle}</h2>
              <PartnerPhotoGallery photos={galleryPhotos} locale={locale} name={producer.name_default} />
            </section>
          )}

          {/* 4. Projets — estimation intégrée dans le sous-titre */}
          <div className="lz-producer-chapter mt-16" id="producer-projects" tabIndex={-1} data-producer-empty={!producer.projects.length}>
            <ProjectsSection
              projects={producer.projects}
              impactSummary={producer.impactSummary}
              producerName={producer.editorialIdentity?.shortName || producer.name_default}
            />
          </div>

          {/* 5. Espèces */}
          <div className="lz-producer-chapter mt-16" id="producer-biodiversity" tabIndex={-1} data-producer-empty={!producer.species.length}>
            <SpeciesSection
              species={producer.species}
              desktopTitle={desktop.live}
              subtitle={
                producer.editorialIdentity?.speciesSubtitle ??
                `Espèces et milieux associés aux projets portés par ${producer.editorialIdentity?.shortName || producer.name_default}.`
              }
            />
          </div>

          {/* 6. Histoire modulaire */}
          <div className="lz-producer-chapter mt-20" id="producer-story" tabIndex={-1} data-producer-empty={!producer.storyBlocks?.length}>
            <StoryBlocks
              blocks={producer.storyBlocks}
              assets={producer.visualAssets?.story}
              desktopIntro={isTrilogy ? (
                locale === 'en' ? 'Above the reef, the team prepares equipment before going into the water.'
                  : locale === 'nl' ? 'Boven het rif bereidt het team het materiaal voor voordat het te water gaat.'
                  : 'Avant la mise à l’eau, l’équipe prépare le matériel à bord.'
              ) : undefined}
              producerName={producer.editorialIdentity?.shortName || producer.name_default}
            />
          </div>

          {/* 7. Avantages Make the Change */}
          {producerAdvantages.length > 0 ? (
            <div className="lz-producer-chapter mt-20" id="producer-benefits" tabIndex={-1}>
              <ProducerAdvantagesSection
                advantages={producerAdvantages}
                producerName={producer.editorialIdentity?.shortName || producer.name_default}
              />
            </div>
          ) : null}

          {/* 8. Produits - filières puis produits app */}
          <div className="lz-producer-chapter mt-20" id="producer-products" tabIndex={-1} data-producer-empty={!chapters.some(chapter => chapter.id === 'producer-products')}>
            <ProductsSection
              products={producer.products}
              partnerCatalog={producer.partnerCatalogOverview}
            />
          </div>

          {/* 9. CTA */}
          <div className="lz-producer-outro mt-20">
            <CtaFinal
              website={producer.contact_website}
              contextText={
                producer.editorialIdentity?.shortName
                  ? `Explorez les projets documentés liés à ${producer.editorialIdentity.shortName} dans l'app.`
                  : producer.tagline
              }
              internalHref="/projects"
              hasProjects={producer.projects.length > 0}
              partnerName={producer.editorialIdentity?.shortName || producer.name_default}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
