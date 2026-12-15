'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { getLocalizedContent } from '@/lib/utils'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { getSpeciesHeroImage } from './species-helpers'
import { SpeciesFieldPlate } from '@/components/lisiaro/species-field-plate'
import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import type { SpeciesContext } from '@/types/species'
import type { LinkedProject } from './species-linked-projects'
import type { SpeciesLinkedPartnerData } from './species-linked-partners'
import styles from './species-editorial.module.css'
import { fieldLanguage, fieldLanguages } from './species-desktop-copy'
import { type EcologyDetails, speciesReadingLabels, type SpeciesReading } from './species-reading'
import { sanitizeImageUrl } from '@/lib/image-url'

type Chapter = { id: string; label: string }
function FieldNav({ chapters, label, name, portrait }: { chapters: readonly Chapter[]; label:string; name:string; portrait:string | null }) {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string>()
  const [showIdentity, setShowIdentity] = useState(false)
  useEffect(() => {
    const scroll = ref.current?.closest<HTMLElement>('[data-modal-scroll-root]')
    const desktop = window.matchMedia('(min-width: 64rem)')
    if (!scroll) return
    const hero = ref.current?.closest('[data-species-desktop-edition]')?.querySelector('[data-biodex-portrait-hero]')
    const headings = chapters.flatMap(c => {
      const section = document.getElementById(c.id)
      return section ? [section] : []
    })
    let frame = 0
    const refresh = () => {
      frame = 0
      if (!desktop.matches) { setShowIdentity(false); setActive(undefined); return }
      const top = scroll.getBoundingClientRect().top
      setShowIdentity(Boolean(hero && hero.getBoundingClientRect().bottom <= top + 1))
      const line = top + 125
      let section = headings[0]
      for (const heading of headings) if (heading.getBoundingClientRect().top <= line) section = heading
      if (scroll.scrollTop > 0 && scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 3) section = headings.at(-1)
      setActive(section?.id)
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(refresh) }
    const resize = new ResizeObserver(queue)
    resize.observe(scroll)
    if (hero) resize.observe(hero)
    headings.forEach(h => resize.observe(h))
    scroll.addEventListener('scroll', queue, { passive: true })
    desktop.addEventListener('change', queue)
    queue()
    return () => { scroll.removeEventListener('scroll', queue); desktop.removeEventListener('change', queue); resize.disconnect(); cancelAnimationFrame(frame) }
  }, [chapters])
  return <nav ref={ref} className={styles.carnetNav} aria-label={label}>
    {showIdentity && <div className={styles.carnetIdentity} data-species-nav-identity aria-hidden="true">
      {portrait && <img src={portrait} {...photoSrcSet(portrait, 'newsThumb')} width={36} height={36} alt="" decoding="async" loading="lazy"
        onError={event => { event.currentTarget.hidden = true }} />}
      <span>{name}</span>
    </div>}
    <div className={styles.navLabel} aria-hidden="true">{label}</div>
    {chapters.map((c,i) => <a key={c.id} href={`#${c.id}`} aria-current={active === c.id ? 'location' : undefined}>
      <span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{c.label}
    </a>)}
  </nav>
}

function EcologyEntry({ label, details }: { label: string; details: EcologyDetails }) {
  if (details.length === 0) return null
  return <div>
    <dt>{label}</dt>
    <dd>{typeof details === 'string' ? details : <ul className={styles.ecologyList} role="list">
      {details.map((item, index) => <li key={index}>
        {index > 0 && <span className={styles.ecologySeparator} aria-hidden="true"> · </span>}
        {item}
      </li>)}
    </ul>}</dd>
  </div>
}

export function SpeciesCarnet({ species, reading, projects, partners, locale, children }: { children?: ReactNode; species: SpeciesContext; reading:SpeciesReading; projects: LinkedProject[]; partners: SpeciesLinkedPartnerData[]; locale: string }) {
  const t = fieldLanguages[fieldLanguage(locale)]
  const copy = speciesReadingLabels(locale)
  const hasLinks = projects.some(p => p.slug) || partners.length > 0
  const chapterNames = [
    {id:'espece-observer',label:t.observe},
    {id:'espece-milieu',label:t.ecology},
    ...(hasLinks ? [{id:'espece-projets',label:t.links}] : []),
    {id:'espece-sources',label:t.references},
  ]
  return (
    <div className={styles.carnet} data-biodex-desktop-carnet data-biodex-shared-carnet>
      <aside><FieldNav chapters={chapterNames} label={t.nav} name={species.name_default} portrait={getSpeciesHeroImage(species)} /></aside>
      <div className={styles.carnetBody}>
        <section id="espece-observer" tabIndex={-1}>
          <div className={styles.carnetIndex}>01 / {t.observe}</div>
          <h2>{t.observe}</h2>
          <p>{reading.observe}</p>
          {reading.facts.length>0 && <div className={styles.keyFacts}>
            <h3>{copy.facts}</h3>
            <dl className={styles.carnetFacts} data-species-shared-facts>
              {reading.facts.map(({ label,value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>}
          <SpeciesFieldPlate latin={species.scientific_name || ''} locale={locale} />
        </section>
        <section id="espece-milieu" className={styles.ecologyChapter} aria-labelledby="espece-milieu-titre" tabIndex={-1}>
          <div className={styles.carnetIndex} aria-hidden="true">02<span className={styles.ecologyIndexLabel}> / {t.ecology}</span></div>
          <h2 id="espece-milieu-titre">{t.ecology}</h2>
          {reading.ecology && <p>{reading.ecology}</p>}
          {reading.habitat.length > 0 || reading.pressures.length > 0 ? <dl className={`${styles.carnetFacts} ${styles.ecologyFacts}`}>
            <EcologyEntry label={t.habitat} details={reading.habitat} />
            <EcologyEntry label={t.fragile} details={reading.pressures} />
          </dl> : !reading.ecology && <p>{copy.empty}</p>}
        </section>
        {hasLinks && <section id="espece-projets" tabIndex={-1}>
          <div className={styles.carnetIndex}>03 / {t.links}</div>
          <h2>{t.links}</h2><p>{t.scope}</p>
          <ul className={styles.carnetLinks}>
            {projects.filter(p=>p.slug).map(p => {
              const image = sanitizeImageUrl(p.hero_image_url)
              const responsive = photoSrcSet(image, 'newsThumb')
              return <li key={p.id ?? p.slug}><Link href={`/projects/${p.slug}`} prefetch={false} data-lz-pending-link="">
                {image && <img className={styles.carnetLinkPhoto} alt="" src={image} {...responsive} sizes={responsive.srcSet ? '4.25rem' : undefined} width={64} height={48} loading="lazy" decoding="async" />}
                <span><small>{t.project}</small>{getLocalizedContent(p.name_i18n,locale,p.name_default || t.project)}</span><ArrowRight size={17} aria-hidden="true"/><NavigationPending />
              </Link></li>
            })}
            {partners.map(p => <li key={p.slug}><Link href={`/producers/${p.slug}`}><span><small>{t.partner}</small>{p.name}</span><ArrowRight size={17} aria-hidden="true"/></Link></li>)}
          </ul>
          <div className={styles.carnetRelated}>{children}</div>
        </section>}
        <section id="espece-sources" tabIndex={-1}>
          <div className={styles.carnetIndex}>{hasLinks ? '04' : '03'} / {t.references}</div>
          <h2>{t.references}</h2>
          <p>{reading.sourceNote}</p>
          {reading.sources.length>0 && <ul className={styles.carnetSources}>{reading.sources.map(([title,url]) => <li key={title}><a href={url} target="_blank" rel="noopener noreferrer">{title}<ArrowUpRight size={15} aria-hidden="true"/></a></li>)}</ul>}
        </section>
      </div>
    </div>
  )
}
