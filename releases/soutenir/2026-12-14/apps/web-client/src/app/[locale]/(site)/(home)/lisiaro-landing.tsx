import Image from 'next/image'
import { LisiaroBrand, LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'
import { LandingMenu } from './lisiaro-menu'
import './lisiaro-landing.css'

const copy = {
  fr: {
    label: 'Soutenir des projets de biodiversité', title: 'Soutenir le vivant.', emphasis: 'Suivre la suite.',
    intro: 'Des récifs aux ruchers, découvrez qui agit pour la biodiversité, ce que votre soutien peut financer et comment suivre les projets.',
    nav: ['Projets', 'Le blog', 'À propos', 'Devenir partenaire', 'Contact'], footer: ['FAQ', 'Confidentialité'], navigation: 'Site', footLabel: 'Pied de page',
    app: 'Ouvrir l’app', menu: 'Menu', action: 'Découvrir les projets', journal: 'Voir le projet à la une', 
    location: 'Karimunjawa · Indonésie', photo: 'Illustration du récif', reef: '01 / LE RÉCIF', field: '01 / Le projet à la une',
    fieldTitle: 'Du corail au récif.', fieldCopy: 'À Karimunjawa, des fragments de corail peuvent aider à recréer un habitat pour la vie marine. La fiche du projet explique comment les équipes les installent et les suivent.',
    example: 'Restauration marine', delayed: 'Restaurer le récif de Karimunjawa', note: 'Ce que le soutien peut financer : la préparation des structures, l’installation des fragments de corail et leur suivi.',
    next: '', pending: '', project: 'Voir la fiche du projet',
    img: 'Des poissons-clowns nagent près de coraux.', detail: 'Gros plan illustratif de branches de corail.',
  },
  en: {
    label: 'Support biodiversity projects', title: 'Support nature.', emphasis: 'See what follows.',
    intro: 'Explore biodiversity projects, what your support could fund, and the updates you can expect from the field.',
    nav: ['Projects', 'Blog', 'About', 'Become a partner', 'Contact'], footer: ['FAQ', 'Privacy'], navigation: 'Site', footLabel: 'Footer',
    app: 'Open the app', menu: 'Menu', action: 'Explore projects', journal: 'Read the field note', 
    location: 'Karimunjawa · Indonesia', photo: 'Reef illustration', reef: '01 / THE REEF', field: '01 / Field notebook',
    fieldTitle: 'Support is only the start.', fieldCopy: 'See what’s moving forward and what we don’t know yet.',
    example: 'Monitoring', delayed: 'When a survey is postponed.', note: 'Sea conditions can delay a visit. Field notes distinguish observations already made from measurements still to come.',
    next: 'Next step:', pending: 'share a new survey date when it’s known.', project: 'Explore the project',
    img: 'Clownfish swimming near coral.', detail: 'Illustrative close-up of coral branches.',
  },
  nl: {
    label: 'Steun biodiversiteitsprojecten', title: 'Steun de natuur.', emphasis: 'Volg het vervolg.',
    intro: 'Ontdek biodiversiteitsprojecten, wat je steun zou kunnen financieren en welk nieuws je uit het veld kunt verwachten.',
    nav: ['Projecten', 'Blog', 'Over ons', 'Word partner', 'Contact'], footer: ['FAQ', 'Privacy'], navigation: 'Site', footLabel: 'Voettekst',
    app: 'Open de app', menu: 'Menu', action: 'Ontdek de projecten', journal: 'Lees de veldnotitie', 
    location: 'Karimunjawa · Indonesië', photo: 'Illustratie van het rif', reef: '01 / HET RIF', field: '01 / Veldnotities',
    fieldTitle: 'Steun is nog maar het begin.', fieldCopy: 'We tonen wat vooruitgaat én wat we nog niet weten.',
    example: 'Opvolging', delayed: 'Wanneer een meting wordt uitgesteld.', note: 'Omstandigheden op zee kunnen een bezoek vertragen. De veldnotities maken onderscheid tussen beschikbare en geplande metingen.',
    next: 'Volgende stap:', pending: 'de nieuwe datum delen zodra die bekend is.', project: 'Ontdek het project',
    img: 'Clownvissen zwemmen bij koraal.', detail: 'Illustratieve close-up van koraaltakken.',
  },
} as const

const hrefs = ['/projects', '/blog', '/about', '/partners', '/contact'] as const
const reefProject = '/projects/recifs-coraux-karimunjawa'
const language = (locale: string) => locale === 'en' || locale === 'nl' ? locale : 'fr'

export function LisiaroLanding({ locale }: { locale: string }) {
  const editorialDesktop = locale === 'fr'
  const t = copy[language(locale)]
  const links = hrefs.map((href, i) => <Link key={href} href={href} prefetch={href === '/partners' ? false : undefined}>{t.nav[i]}</Link>)
  return (
    <div className="lz-landing" data-lisiaro-landing data-lz-field-edition={editorialDesktop ? true : undefined}>
      <header className="lz-landing-top">
        <div className="lz-landing-wrap lz-landing-bar">
          <Link className="lz-landing-brand" href="/" aria-label="Lisiaro">
            {editorialDesktop ? <>
              <span className="lz-field-desktop" aria-hidden="true"><LisiaroSupportHeaderBrand /></span>
              <span className="lz-field-compact"><LisiaroBrand surface="support" decorative /></span>
            </> : <LisiaroBrand surface="support" decorative />}
          </Link>
          <nav className="lz-landing-nav" aria-label={t.navigation}>{links}</nav>
          <Link className="lz-landing-button lz-landing-app" href="/accueil">{t.app} <span aria-hidden>↗</span></Link>
          <LandingMenu locale={locale} label={t.menu} navigation={t.navigation}>{links}<Link href="/accueil">{t.app} <span aria-hidden>↗</span></Link></LandingMenu>
        </div>
      </header>
      <section className="lz-landing-wrap lz-landing-hero" aria-labelledby="lz-landing-title">
        <div>
          <p className="lz-landing-kicker lz-landing-dot">{t.label}</p>
          <h1 id="lz-landing-title"><span>{t.title}</span><em>{t.emphasis}</em></h1>
          <p className="lz-landing-lead">{t.intro}</p>
          <div className="lz-landing-calls">
            <Link href="/projects" className="lz-landing-button lz-landing-primary">{t.action} <span aria-hidden>↗</span></Link>
            <a href="#lz-field-notes" className="lz-landing-text-link">{t.journal} <span aria-hidden>↓</span></a>
          </div>
        </div>
        <figure className="lz-landing-frame">
          <div className="lz-landing-frame-image">
            <Image src="/images/projects/coral-karimunjawa.jpg" alt={t.img} fill sizes="(max-width:760px) 96vw, 48vw" fetchPriority={editorialDesktop ? 'auto' : 'high'} />
            <span className="lz-landing-index" aria-hidden>{t.reef}</span>
          </div>
          <figcaption><span>{t.location}</span><span>{t.photo}</span></figcaption>
        </figure>
      </section>
      <section className="lz-landing-field" id="lz-field-notes" aria-labelledby="lz-field-title">
        <div className="lz-landing-wrap lz-landing-field-inner">
          <div><p className="lz-landing-kicker">{t.field}</p><h2 id="lz-field-title">{t.fieldTitle}</h2><p className="lz-landing-lead">{t.fieldCopy}</p></div>
          <article className="lz-landing-entry">
            <div className="lz-landing-entry-image"><Image src="/images/species-thumbnails/acropora-corail-cerf.png" alt={t.detail} fill sizes="(max-width:760px) 94vw, 25vw" /></div>
            <div className="lz-landing-note">
              <p className="lz-landing-kicker">{t.location}</p><span className="lz-landing-badge">{t.example}</span>
              <h3>{t.delayed}</h3><p>{t.note}</p>{t.pending && <p className="lz-landing-next"><strong>{t.next}</strong> {t.pending}</p>}
              <Link href={reefProject} className="lz-landing-text-link">{t.project} <span aria-hidden>↗</span></Link>
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}

export function LisiaroLandingFooter({ locale }: { locale: string }) {
  const t = copy[language(locale)]
  return <footer className="lz-landing"><div className="lz-landing-wrap lz-landing-foot">
    <span>Lisiaro</span>
    <nav aria-label={t.footLabel}>
      {hrefs.slice(1).map((href, i) => <Link key={href} href={href} prefetch={href === '/partners' ? false : undefined}>{t.nav[i + 1]}</Link>)}
      <Link href="/faq">{t.footer[0]}</Link><Link href="/privacy">{t.footer[1]}</Link>
    </nav>
  </div></footer>
}
