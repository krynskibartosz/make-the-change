import { getImageProps } from 'next/image'
import { ArrowDown, ArrowUpRight, Sprout } from 'lucide-react'
import type { ProductCardProduct } from '@/app/[locale]/(screens)/products/_features/product-card'
import { FieldActionIcon } from '@/components/lisiaro/field-action-icon'
import { FieldArtworkImage } from '@/components/lisiaro/field-visual'
import { LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { resolveLocationDisplay } from '@/lib/location'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { HomeFeaturedProject } from './_types/home.types'
import './lisiaro-home-chapters.css'

const cilik = '/projects/recifs-coraux-karimunjawa'
const editionQuery = '(min-width: 64rem), (min-width: 48rem) and (hover: hover) and (pointer: fine)'
const coverPhoto = '/images/producteurs/trilogy/media/trilogy-Ocean-Restoration-at-Cilik-Island-Karimunjawa.png'
const steps = [
  ['Choisir un projet', 'Identifiez le lieu, les personnes qui portent le projet et les besoins du terrain.', 'projet'],
  ['Savoir ce que votre soutien finance', 'Chaque fiche précise à quoi il peut servir : du matériel, une intervention ou un suivi, selon le projet.', 'soutien'],
  ['Retrouver les nouvelles', 'Les prochaines étapes et les nouvelles, lorsqu’elles sont publiées, restent accessibles depuis la fiche du projet.', 'journal'],
] as const

function FieldImage({ src, kind = 'landscape' }: { src: string | null; kind?: 'landscape' | 'product' }) {
  const url = src ? sanitizeImageUrl(src) : null
  return (
    <div className="lz-ed-image" data-kind={kind}>
      {url ? (
        // biome-ignore lint/performance/noImgElement: existing first-party responsive assets and external catalog covers
        <img src={url} {...photoSrcSet(url, kind === 'landscape' ? 'editorialHero' : 'productCard')} loading="lazy" decoding="async" alt="" />
      ) : <Sprout size={48} aria-hidden />}
    </div>
  )
}

export function LisiaroHomeChapters({ projects, products }: {
  projects: HomeFeaturedProject[]
  products: ProductCardProduct[]
}) {
  const otherProjects = projects.filter(project => project.slug !== 'recifs-coraux-karimunjawa')
  const lead = otherProjects[0]
  const second = otherProjects.find(project => project.address_country_code && project.address_country_code !== lead?.address_country_code) ?? otherProjects[1]
  const featuredProjects = [lead, second].filter((project): project is HomeFeaturedProject => Boolean(project))
  const visibleProducts = products.filter(product => (product.stock_quantity ?? 0) > 0).slice(0, 3)
  const { props: cover } = getImageProps({
    src: coverPhoto, width: 1200, height: 675, sizes: '(max-width: 1500px) 92vw, 1360px',
    alt: 'Une équipe prépare des structures pour la restauration du récif de Cilik.', fetchPriority: 'high',
  })
  const prices = new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' })
  return (
    <div className="lz-landing lz-home-chapters" data-lisiaro-home-chapters="" data-lisiaro-edition="terrains" id="lz-ed-top">
      <section className="lz-ed-cover" aria-labelledby="lz-ed-title">
        <div className="lz-landing-wrap lz-ed-cover-title">
          <div>
            <p className="lz-landing-kicker">Lisiaro / Sur le terrain</p>
            <h1 id="lz-ed-title">Le vivant,<br/><em>sur le terrain.</em></h1>
          </div>
          <div className="lz-ed-intro">
            <p>Des projets de biodiversité à découvrir, des personnes qui les portent et des nouvelles à suivre après votre soutien.</p>
            <Link href="/projects" className="lz-landing-button lz-landing-primary">Explorer les projets <ArrowUpRight size={17} aria-hidden /></Link>
          </div>
        </div>
        <figure className="lz-landing-wrap lz-ed-cover-figure">
          <div className="lz-ed-cover-image">
            <picture>
              <source media={editionQuery} srcSet={cover.srcSet} sizes={cover.sizes} />
              {/* biome-ignore lint/performance/noImgElement: desktop-only source using the Next image loader */}
              <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt={cover.alt} fetchPriority={cover.fetchPriority} width={1200} height={675} />
            </picture>
          </div>
          <figcaption className="lz-ed-cover-caption">
            <span>01 / Restauration corallienne</span>
            <span>Île de Cilik · Indonésie</span>
            <a href="#lz-ed-cilik">Sur le récif <ArrowDown size={16} aria-hidden /></a>
          </figcaption>
        </figure>
      </section>

      <section className="lz-ed-terrain" id="lz-ed-cilik" aria-labelledby="lz-ed-cilik-title">
        <div className="lz-landing-wrap lz-ed-spotlight">
          <div>
            <p className="lz-landing-kicker">01 / Île de Cilik, Indonésie</p>
            <h2 id="lz-ed-cilik-title">Redonner au récif<br/>un espace pour vivre.</h2>
            <p>À Karimunjawa, des fragments de corail sont installés sur des structures pour recréer un habitat marin. Le soutien peut financer leur préparation, leur installation et le suivi sous l’eau.</p>
            <Link href={cilik} className="lz-ed-link">Découvrir le projet de Cilik <ArrowUpRight size={17} aria-hidden /></Link>
          </div>
          <figure>
            <FieldImage src="/images/producteurs/trilogy/media/story-1-coral-diver-karimunjawa.jpg" />
            <figcaption>Restauration corallienne à Karimunjawa</figcaption>
          </figure>
        </div>
      </section>

      {featuredProjects.length > 0 && (
        <section className="lz-ed-projects" aria-labelledby="lz-ed-projects">
          <div className="lz-landing-wrap lz-ed-section">
            <div className="lz-ed-heading">
              <div><p className="lz-landing-kicker">02 / D’autres terrains</p><h2 id="lz-ed-projects">Des ruchers aux oliveraies.</h2></div>
              <Link href="/projects?view=map" className="lz-ed-link">Voir la carte <ArrowUpRight size={17} aria-hidden /></Link>
            </div>
            <ul className="lz-ed-grid">
              {featuredProjects.map((project, i) => <li key={project.id}>
                <Link href={`/projects/${project.slug}`} className="lz-ed-story">
                  <FieldImage src={project.hero_image_url} />
                  <div className="lz-ed-story-meta"><span>0{i + 2}</span>{resolveLocationDisplay(project.address_country_code, project.address_city, 'fr')?.label}</div>
                  <h3>{project.name_default || 'Voir le projet'} <ArrowUpRight size={21} aria-hidden /></h3>
                </Link>
              </li>)}
            </ul>
          </div>
        </section>
      )}

      <section className="lz-ed-method" aria-labelledby="lz-ed-method">
        <div className="lz-landing-wrap lz-ed-section lz-ed-method-grid">
          <div><p className="lz-landing-kicker">03 / Comment ça marche</p><h2 id="lz-ed-method">Du premier geste aux prochaines nouvelles.</h2></div>
          <ol>
            {steps.map(([title, detail, icon], i) => <li key={title}>
              <span aria-hidden>0{i + 1}</span><div><h3>{title}</h3><p>{detail}</p></div><FieldActionIcon name={icon} />
            </li>)}
          </ol>
        </div>
      </section>

      <section className="lz-ed-discover" aria-labelledby="lz-ed-discover">
        <div className="lz-landing-wrap lz-ed-section">
          <p className="lz-landing-kicker">04 / Le vivant de plus près</p>
          <h2 id="lz-ed-discover">Apprendre à regarder.</h2>
          <div className="lz-ed-discover-grid">
            <Link href="/profile/biodex" className="lz-ed-story">
              <div className="lz-ed-species-plate"><FieldArtworkImage asset="abeille-planche" alt="Dessin d’une abeille transportant du pollen" /></div>
              <div className="lz-ed-story-meta">Les espèces et leurs habitats</div>
              <h3>Explorer le BioDex <ArrowUpRight size={21} aria-hidden /></h3>
            </Link>
            <div className="lz-ed-aside">
              <p>Un projet n’existe pas seul. Autour de lui, il y a un milieu, des espèces et des personnes qui apprennent à les connaître.</p>
              <Link href="/blog" className="lz-ed-link">Lire le journal de Lisiaro <ArrowUpRight size={17} aria-hidden /></Link>
            </div>
          </div>
        </div>
      </section>

      {visibleProducts.length > 0 && (
        <section className="lz-ed-shop" aria-labelledby="lz-ed-shop">
          <div className="lz-landing-wrap lz-ed-section lz-ed-shelf">
            <div>
              <p className="lz-landing-kicker">05 / La boutique</p><h2 id="lz-ed-shop">Le savoir-faire des producteurs.</h2>
              <p>Découvrez leurs produits dans la boutique, distincte du soutien aux projets.</p>
              <Link className="lz-ed-link" href="/products">Voir la boutique <ArrowUpRight size={17} aria-hidden /></Link>
            </div>
            <ul>
              {visibleProducts.map(product => <li key={product.id}>
                <Link href={`/products/${product.slug || product.id}`} className="lz-ed-story">
                  <FieldImage src={product.images[0] ?? null} kind="product" />
                  <h3>{product.name_default || 'Voir le produit'}</h3>
                  {typeof product.price_eur_equivalent === 'number' && <p>{prices.format(product.price_eur_equivalent)}</p>}
                </Link>
              </li>)}
            </ul>
          </div>
        </section>
      )}

      <section className="lz-ed-final" aria-labelledby="lz-ed-final">
        <div className="lz-landing-wrap lz-ed-final-inner">
          <div><p className="lz-landing-kicker">La suite du carnet</p><h2 id="lz-ed-final">Quel terrain<br/>allez-vous suivre ?</h2>
            <p>Un récif, des ruchers, une oliveraie. Chaque projet commence par un lieu.</p>
            <Link href="/projects" className="lz-landing-button lz-landing-primary">Voir les projets <ArrowUpRight size={17} aria-hidden /></Link></div>
          <div className="lz-ed-corridor" aria-hidden="true" />
        </div>
      </section>
      <footer className="lz-ed-footer">
        <div className="lz-landing-wrap">
          <Link href="/" className="lz-landing-brand" aria-label="Lisiaro, accueil"><span aria-hidden="true"><LisiaroSupportHeaderBrand /></span></Link>
          <nav aria-label="Explorer"><strong>Explorer</strong><Link href="/projects">Projets</Link><Link href="/profile/biodex">BioDex</Link><Link href="/products">Boutique</Link><Link href="/blog">Le journal</Link></nav>
          <nav aria-label="Lisiaro"><strong>Lisiaro</strong><Link href="/about">À propos</Link><Link href="/partners">Devenir partenaire</Link></nav>
          <nav aria-label="Aide et confidentialité"><strong>Aide et confidentialité</strong><Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link><Link href="/privacy">Confidentialité</Link></nav>
        </div>
      </footer>
    </div>
  )
}
