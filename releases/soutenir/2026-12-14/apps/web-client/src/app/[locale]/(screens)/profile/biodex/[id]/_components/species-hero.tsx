'use client'

import { Leaf } from 'lucide-react'
import { useLocale } from 'next-intl'
import { biodexHeroSources, getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { SpeciesContext } from '@/types/species'
import { getSpeciesEcologicalRole, getSpeciesHeroImage } from './species-helpers'
import styles from './species-portrait.module.css'
import { fieldLanguage, fieldLanguages } from './species-desktop-copy'
import type { SpeciesReading } from './species-reading'

interface SpeciesHeroProps {
  species: SpeciesContext
  editorial?: boolean
  reading?: SpeciesReading | null
}

export function SpeciesHero({ species, editorial = false, reading }: SpeciesHeroProps) {
  const locale = useLocale()
  const language = fieldLanguages[fieldLanguage(locale)]
  const portrait = species.studio_portrait ? null : getBiodexPortrait(species.id, species.scientific_name)
  const heroImage = getSpeciesHeroImage(species)
  const generated = !species.studio_portrait && (Boolean(portrait) || species.image_provenance === 'generated_illustration')
  const note = locale === 'nl'
    ? { generated: 'Naturalistische illustratie · geen veldfoto', indicative: 'Indicatieve weergave' }
    : locale === 'en'
      ? { generated: 'Natural history illustration · not a field photograph', indicative: 'Indicative depiction' }
      : { generated: 'Illustration naturaliste · pas une photo de terrain', indicative: 'Représentation indicative' }

  const kicker = locale === 'en' ? 'BioDex / Species profile' : locale === 'nl' ? 'BioDex / Soortenfiche' : 'BioDex / Fiche espèce'
  const role = getSpeciesEcologicalRole(species)
  const roleRepeatsFact = role === 'Espèce documentée' || role.toLowerCase() === species.diet?.trim().toLowerCase()
  return (
    <div data-mtc-species-hero data-species-editorial-hero={editorial || undefined} data-biodex-portrait-hero className={styles.hero}>
      <div className={styles.pictureFrame} data-lz-organic-light={editorial && heroImage ? true : undefined}>
        <div className={styles.picture}>
          {heroImage ? (
            <img
              src={heroImage}
              {...(portrait ? biodexHeroSources(portrait) : photoSrcSet(heroImage, 'detail'))}
              width={portrait?.width}
              height={portrait?.width}
              alt={generated ? '' : species.name_default}
              fetchPriority="high"
              decoding="async"
            />
          ) : <Leaf aria-hidden="true" size={44} />}
        </div>
        {editorial && generated && <p data-lz-fiche-caption className={styles.plateCaption}>{language.format}</p>}
        {species.studio_portrait_credit && <p data-lz-fiche-caption className={styles.plateCaption}>{species.studio_portrait_credit}</p>}
      </div>
      <div className={styles.caption}>
        {editorial && <p className={styles.kicker}>{kicker}</p>}
        <h1 className={styles.title}>{species.name_default}</h1>
        {species.scientific_name && <p data-lz-species-latin className={styles.latin}>{species.scientific_name}</p>}
        {reading?.lead && <p data-lz-fiche-copy className={styles.fieldIntro}>{reading.lead}</p>}
        {!editorial && <p className={styles.role} data-role-repeats-fact={roleRepeatsFact || undefined}>{role}</p>}
        {editorial && species.studio_portrait_credit && <p data-lz-fiche-caption className={styles.notice}>{species.studio_portrait_credit}</p>}
        {generated && (
          <p data-biodex-illustration data-lz-fiche-caption className={styles.notice}>
            {editorial ? language.format : <>{note.generated}{portrait?.indicative && <><br />{note.indicative}</>}</>}
          </p>
        )}
      </div>
    </div>
  )
}
