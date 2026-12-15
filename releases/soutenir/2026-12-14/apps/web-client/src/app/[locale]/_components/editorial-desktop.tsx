import { EditorialThemeMenu } from './editorial-theme-menu'
import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { ArrowDownRight, ArrowUpRight, Mail } from 'lucide-react'
import { LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'
import { photoSrcSet } from '@/lib/media/photo-srcset'

const pages = [
  ['projects', '/projects'],
  ['blog', '/blog'],
  ['about', '/about'],
  ['partners', '/partners'],
  ['contact', '/contact'],
] as const

type EditorialPage = (typeof pages)[number][0] | 'faq'

const words = {
  fr: {
    nav: ['Projets', 'Le journal', 'À propos', 'Devenir partenaire', 'Contact'],
    app: 'Ouvrir l’app', home: 'Accueil Lisiaro', foot: 'Liens utiles', faq: 'Aide et FAQ', privacy: 'Confidentialité',
    aboutProject: 'Voir le projet d’Antsirabe',
    navigation: 'Navigation du site', projects: 'Découvrir les projets',
    aboutKicker: 'Notre raison d’être', aboutTitle: 'Relier les gens au travail de terrain.',
    aboutLead: 'Qui agit, qu’est-ce qu’un soutien rend possible, et comment suivre la suite ? Lisiaro rassemble ces réponses, projet par projet.',
    aboutPhoto: 'Un apiculteur près de ses ruches à Antsirabe, Madagascar.',
    place: 'Antsirabe, Madagascar', chapter: 'Notre démarche', aboutChapter: 'Suivre un projet, pas seulement le découvrir.',
    principles: [
      ['Savoir qui agit', 'Chaque fiche présente le porteur du projet, le lieu et l’action prévue.'],
      ['Comprendre ce qu’on soutient', 'On distingue les besoins du terrain, les objectifs et les résultats effectivement documentés.'],
      ['Voir ce qui évolue', 'Les nouvelles publiées permettent de suivre les avancées, mais aussi de savoir quand aucune mise à jour n’est disponible.'],
    ],
    partnerKicker: 'Vous portez un projet ?', partnerLead: 'Découvrez ce qu’il faut préparer pour présenter votre action et partager vos nouvelles.',
    contactKicker: 'Gardons le lien', contactTitle: 'Parlons de ce qui compte.',
    contactLead: 'Une question sur Lisiaro ou sur un projet ? Voici le chemin le plus simple pour trouver une réponse ou nous écrire.',
    contactEmail: 'Écrire à Lisiaro',
    emailHelp: 'Les liens ouvrent votre messagerie. Aucun message n’est envoyé automatiquement.',
    contactOptions: [
      ['Une question sur l’application', 'Précisez la page concernée et ce que vous cherchiez à faire.', 'Question sur Lisiaro'],
      ['Un projet à présenter', 'Indiquez le lieu, l’action prévue et la personne qui la porte.', 'Projet à présenter à Lisiaro'],
      ['Presse, idées et autres demandes', 'Donnez un peu de contexte pour que votre message soit facile à orienter.', 'Contact Lisiaro'],
    ],
    help: 'Consulter les questions fréquentes',
  },
  en: {
    nav: ['Projects', 'Journal', 'About', 'Become a partner', 'Contact'],
    app: 'Open the app', home: 'Lisiaro home', foot: 'Useful links', faq: 'Help and FAQs', privacy: 'Privacy',
    aboutProject: 'View the Antsirabe project',
    navigation: 'Site navigation', projects: 'Explore projects',
    aboutKicker: 'Why we exist', aboutTitle: 'Connecting people to work in the field.',
    aboutLead: 'Who is doing the work, what makes it possible, and how can we follow it? Lisiaro brings those answers together, one project at a time.',
    aboutPhoto: 'A beekeeper by their hives in Antsirabe, Madagascar.',
    place: 'Antsirabe, Madagascar', chapter: 'Our approach', aboutChapter: 'Follow a project beyond the first visit.',
    principles: [
      ['Meet the people doing the work', 'Every project introduces the people behind it, the place and the work planned.'],
      ['Know what support makes possible', 'We distinguish field needs, goals and documented outcomes.'],
      ['See what changes', 'Published field notes show progress, and make it clear when no update is available.'],
    ],
    partnerKicker: 'Running a project?', partnerLead: 'See what to prepare to introduce your work and share updates.',
    contactKicker: 'Get in touch', contactTitle: 'Let’s talk about what matters.',
    contactLead: 'Have a question about Lisiaro or a project? Find the simplest way to get an answer or write to us.',
    contactEmail: 'Email Lisiaro',
    emailHelp: 'These links open your email app. No message is sent automatically.',
    contactOptions: [
      ['A question about the app', 'Include the page and what you were trying to do.', 'Question about Lisiaro'],
      ['A project to share', 'Tell us where it is, what is planned and who leads it.', 'Project for Lisiaro'],
      ['Press, ideas and other enquiries', 'Include some context so we can direct your message.', 'Contact Lisiaro'],
    ],
    help: 'Read frequently asked questions',
  },
  nl: {
    nav: ['Projecten', 'Dagboek', 'Over ons', 'Partner worden', 'Contact'],
    app: 'Open de app', home: 'Lisiaro-startpagina', foot: 'Handige links', faq: 'Hulp en vragen', privacy: 'Privacy',
    aboutProject: 'Bekijk het project in Antsirabe',
    navigation: 'Sitenavigatie', projects: 'Ontdek de projecten',
    aboutKicker: 'Waarom we bestaan', aboutTitle: 'Dichter bij het werk op het terrein.',
    aboutLead: 'Wie doet het werk, wat maakt steun mogelijk en hoe volg je de voortgang? Lisiaro brengt die antwoorden per project samen.',
    aboutPhoto: 'Een imker bij de bijenkasten in Antsirabe, Madagaskar.',
    place: 'Antsirabe, Madagaskar', chapter: 'Onze aanpak', aboutChapter: 'Volg een project ook na je eerste bezoek.',
    principles: [
      ['Leer de mensen achter het project kennen', 'Elk project toont wie erachter zit, waar het plaatsvindt en wat er gepland is.'],
      ['Begrijp wat je steun mogelijk maakt', 'We onderscheiden de noden op het terrein, de doelen en de gedocumenteerde resultaten.'],
      ['Volg wat er verandert', 'Gepubliceerde berichten tonen de voortgang. Je ziet ook wanneer er nog geen update is.'],
    ],
    partnerKicker: 'Leid je een project?', partnerLead: 'Ontdek wat je moet voorbereiden om je werk voor te stellen en updates te delen.',
    contactKicker: 'Neem contact op', contactTitle: 'Samen vinden we een antwoord.',
    contactLead: 'Een vraag over Lisiaro of een project? Vind de snelste weg naar een antwoord of stuur ons een bericht.',
    contactEmail: 'Mail naar Lisiaro',
    emailHelp: 'De links openen je mailprogramma. Er wordt niets automatisch verstuurd.',
    contactOptions: [
      ['Een vraag over de app', 'Vermeld om welke pagina het gaat en wat je wilde doen.', 'Vraag over Lisiaro'],
      ['Een project voorstellen', 'Vertel waar het plaatsvindt, wat je plant en wie het leidt.', 'Project voor Lisiaro'],
      ['Pers, ideeën en andere vragen', 'Geef wat context zodat we je bericht goed kunnen doorverwijzen.', 'Contact Lisiaro'],
    ],
    help: 'Bekijk veelgestelde vragen',
  },
} as const

function labels(locale: string) {
  return words[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

export function EditorialMast({ active, locale, nested = false }: { active: EditorialPage; locale: string; nested?: boolean }) {
  const t = labels(locale)
  return (
    <header data-lisiaro-editorial-mast="">
      <div className="lz-editorial-wrap lz-editorial-bar">
        <Link href="/" className="lz-editorial-brand" aria-label={t.home}><span aria-hidden="true"><LisiaroSupportHeaderBrand /></span></Link>
        <nav aria-label={t.navigation}>
          <ul>{pages.map(([key, href], i) => <li key={key}><Link href={href} data-lz-pending-link="" aria-current={key === active ? nested ? 'location' : 'page' : undefined}>{t.nav[i]}<NavigationPending /></Link></li>)}</ul>
        </nav>
        <div className="lz-editorial-actions">
          <EditorialThemeMenu locale={locale} />
          <Link href="/accueil" className="lz-editorial-projects">{t.app}<ArrowUpRight size={16} aria-hidden /></Link>
        </div>
      </div>
    </header>
  )
}

export function EditorialFooter({ locale, current }: { locale: string; current?: 'faq' | 'contact' }) {
  const t = labels(locale)
  return (
    <footer data-lisiaro-editorial-only="" className="lz-editorial-footer">
      <nav className="lz-editorial-wrap" aria-label={t.foot}>
        <Link href="/">{t.home}</Link>
        <Link href="/faq" aria-current={current === 'faq' ? 'page' : undefined}>{t.faq}</Link>
        <Link href="/contact" aria-current={current === 'contact' ? 'page' : undefined}>{t.nav[4]}</Link>
        <Link href="/privacy">{t.privacy}</Link>
      </nav>
    </footer>
  )
}

export function AboutEditorialDesktop({ locale }: { locale: string }) {
  const t = labels(locale)
  const photo = '/images/projects/antsirabe-ruchers-1.jpg'
  return (
    <div data-lisiaro-editorial-only="" data-lisiaro-editorial="about">
      <EditorialMast active="about" locale={locale} />
      <section className="lz-editorial-wrap lz-about-opening" aria-labelledby="about-editorial-title">
        <div>
          <p className="lz-editorial-kicker">{t.aboutKicker}</p>
          <h1 className="lz-editorial-title" id="about-editorial-title">{t.aboutTitle}</h1>
          <p className="lz-editorial-lead">{t.aboutLead}</p>
          <Link className="lz-editorial-button" href="/projects">{t.projects}<ArrowDownRight size={17} aria-hidden /></Link>
        </div>
        <figure>
          {/* This existing field photo shows the actual subject, not a reconstruction. */}
          {/* biome-ignore lint/performance/noImgElement: uses the shared responsive photo set */}
          <img src={photo} {...photoSrcSet(photo, 'editorialHero')} alt={t.aboutPhoto} width={600} height={480} fetchPriority="high" decoding="async" />
          <figcaption>
            <span>{t.place}</span>
            <Link href="/projects/ruchers-apiculteurs-independants-antsirabe">
              {t.aboutProject}<ArrowUpRight size={14} aria-hidden />
            </Link>
          </figcaption>
        </figure>
      </section>
      <section className="lz-about-chapter">
        <div className="lz-editorial-wrap">
          <p className="lz-editorial-kicker">{t.chapter}</p>
          <h2>{t.aboutChapter}</h2>
          <ol>{t.principles.map(([title, detail], i) => <li key={title}><span aria-hidden>0{i + 1}</span><h3>{title}</h3><p>{detail}</p></li>)}</ol>
        </div>
      </section>
      <aside className="lz-editorial-wrap lz-about-outro">
        <div><h2>{t.partnerKicker}</h2><p>{t.partnerLead}</p></div>
        <Link href="/partners" className="lz-editorial-button">{t.nav[3]}<ArrowUpRight size={17} aria-hidden /></Link>
      </aside>
      <EditorialFooter locale={locale} />
    </div>
  )
}

const contactAddress = 'hello@makethechange.app'

export function ContactEditorialDesktop({ locale }: { locale: string }) {
  const t = labels(locale)
  return (
    <div data-lisiaro-editorial-only="" data-lisiaro-editorial="contact">
      <EditorialMast active="contact" locale={locale} />
      <section className="lz-editorial-wrap lz-contact-opening" aria-labelledby="contact-editorial-title">
        <div>
          <p className="lz-editorial-kicker">{t.contactKicker}</p>
          <h1 className="lz-editorial-title" id="contact-editorial-title">{t.contactTitle}</h1>
          <p className="lz-editorial-lead">{t.contactLead}</p>
          <Link className="lz-editorial-inline" href="/faq">{t.help}<ArrowUpRight size={17} aria-hidden /></Link>
        </div>
        <div className="lz-contact-desk" aria-labelledby="lz-contact-email">
          <div className="lz-contact-address">
            <h2 id="lz-contact-email"><Mail size={21} aria-hidden />{t.contactEmail}</h2>
            <a href={`mailto:${contactAddress}`}>{contactAddress}</a>
          </div>
          <ul>{t.contactOptions.map(([title, detail, subject]) => <li key={title}>
            <a href={`mailto:${contactAddress}?subject=${encodeURIComponent(subject)}`}>
              <span><strong>{title}</strong><small>{detail}</small></span><ArrowUpRight size={19} aria-hidden />
            </a>
          </li>)}</ul>
          <p>{t.emailHelp}</p>
        </div>
      </section>
      <EditorialFooter locale={locale} current="contact" />
    </div>
  )
}
