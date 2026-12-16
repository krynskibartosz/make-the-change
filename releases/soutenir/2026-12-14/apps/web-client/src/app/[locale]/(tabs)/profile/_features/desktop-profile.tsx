import { LisiaroDomainIcon } from '@/components/lisiaro/domain-icon'
import { ProfileUtilities } from './profile-utilities'
import { ArrowDownRight, ArrowLeft, ArrowUpRight, BookOpen, Bug, Cloud, Droplets, Gift, NotebookPen, Settings2 } from 'lucide-react'
import { ImpactCreditIcon } from '@/components/currency/impact-credit-icon'
import type { Profile } from '@/lib/mock/types'
import { Link } from '@/i18n/navigation'
import { getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockExistingViewerSession, getMockProfile } from '@/lib/mock/mock-viewer'
import { MOCK_PROJECT_HABEEBEE_SLUG, MOCK_SPECIES_ACROPORA_ID, MOCK_SPECIES_HEDGEHOG_ID, MOCK_SPECIES_LADYBUG_ID } from '@/lib/mock/mock-ids'
import styles from './desktop-profile.module.css'
import type { PublicNotebookCounts } from './public-notebook-counts'

type Lang = 'fr' | 'en' | 'nl'
const copy = {
  fr: {
    title: 'Votre carnet du vivant.', guest: 'Un endroit pour retrouver les projets que vous suivez, les nouvelles du terrain et vos avantages.',
    member: 'Explorez le carnet, des exemples d’activité et les espèces liées aux projets de terrain.',
    trial: 'Session d’essai – aucune activité réelle', trialNote: 'Cette session n’utilise ni votre nom ni votre photo.',
    metrics: 'Indicateurs de la simulation', metricNote: 'Ces chiffres illustrent le fonctionnement du profil. Ils ne mesurent pas votre impact.',
    bees: 'Abeilles associées (est.)', harvest: 'Récolte estimée', carbon: 'CO₂ associé', credits: 'Crédits Impact de simulation',
    history: 'Historique d’essai', balanceTrial: 'Portefeuille de simulation', trialSupport: 'Consultez des exemples de soutiens.', trialBenefits: 'Découvrez les offres et le portefeuille de simulation.',
    progress: 'Progression personnelle', progressNote: 'Cette session ne suit pas de progression réelle. Les fiches ci-dessous sont accessibles à tous.',
    login: 'Se connecter', projects: 'Découvrir les projets', settings: 'Paramètres', profile: 'Espace personnel',
    public: 'En accès libre', index: 'Dans votre carnet', follow: 'Soutiens', followDesc: 'Retrouvez les projets que vous avez soutenus.',
    news: 'Nouvelles du terrain', newsDesc: 'Consultez les nouvelles disponibles sur chaque fiche projet.',
    benefits: 'Avantages', benefitDesc: 'Retrouvez les offres et vos Crédits Impact.', loginNote: 'Un compte est nécessaire pour retrouver vos soutiens. Le BioDex se consulte sans compte.',
    lab: 'BioDex', biodiversity: 'Le vivant, de près.', full: 'Toutes les espèces',
    species: ['Coccinelle à sept points', 'Hérisson d’Europe', 'Acropora corne de cerf'],
    habitats: ['Prairies et jardins', 'Haies et lisières', 'Récifs tropicaux'],
  },
  en: {
    title: 'Your field notebook.', guest: 'One place to return to the projects you choose to follow, their updates and your benefits.',
    member: 'Explore the notebook, see sample activity and discover the species linked to field projects.',
    trial: 'Trial session – no real activity', trialNote: 'This session does not use your name or photo.',
    metrics: 'Simulation indicators', metricNote: 'These figures show how the profile works. They do not measure your impact.',
    bees: 'Bees associated (est.)', harvest: 'Estimated harvest', carbon: 'Associated CO₂', credits: 'Simulated Impact Credits',
    history: 'Trial activity', balanceTrial: 'Simulation wallet', trialSupport: 'See examples of support activity.', trialBenefits: 'Browse offers and the simulation wallet.',
    progress: 'Personal progress', progressNote: 'This session does not track real progress. The species below are open to everyone.',
    login: 'Sign in', projects: 'Discover projects', settings: 'Settings', profile: 'Your space',
    public: 'Open to everyone', index: 'Inside your notebook', follow: 'Your support', followDesc: 'Return to the projects you have supported.',
    news: 'Field updates', newsDesc: 'Find available updates on each project page.',
    benefits: 'Benefits', benefitDesc: 'Browse offers and see your Impact Credits.', loginNote: 'Sign in to find your support activity. You can browse the BioDex without an account.',
    lab: 'BioDex', biodiversity: 'A closer look at nature.', full: 'All species',
    species: ['Seven-spot ladybird', 'European hedgehog', 'Staghorn coral'],
    habitats: ['Meadows and gardens', 'Hedgerows and woodland edges', 'Tropical reefs'],
  },
  nl: {
    title: 'Jouw veldboek.', guest: 'Eén plek voor de projecten die je wilt volgen, hun nieuws en je voordelen.',
    member: 'Verken het veldboek, bekijk voorbeeldactiviteiten en ontdek de soorten bij terreinprojecten.',
    trial: 'Proefsessie – geen echte activiteit', trialNote: 'Deze sessie gebruikt je naam of foto niet.',
    metrics: 'Indicatoren van de simulatie', metricNote: 'Deze cijfers tonen hoe het profiel werkt. Ze meten je impact niet.',
    bees: 'Betrokken bijen (schatting)', harvest: 'Geschatte oogst', carbon: 'Bijbehorende CO₂', credits: 'Gesimuleerde Impactcredits',
    history: 'Proefactiviteiten', balanceTrial: 'Simulatieportemonnee', trialSupport: 'Bekijk voorbeelden van steun.', trialBenefits: 'Bekijk de aanbiedingen en de simulatieportemonnee.',
    progress: 'Persoonlijke voortgang', progressNote: 'Deze sessie houdt geen echte voortgang bij. De soorten hieronder zijn voor iedereen toegankelijk.',
    login: 'Inloggen', projects: 'Ontdek de projecten', settings: 'Instellingen', profile: 'Jouw ruimte',
    public: 'Vrij toegankelijk', index: 'In je veldboek', follow: 'Jouw steun', followDesc: 'Bekijk de projecten die je hebt gesteund.',
    news: 'Nieuws van het terrein', newsDesc: 'Lees de beschikbare updates op elke projectpagina.',
    benefits: 'Voordelen', benefitDesc: 'Ontdek aanbiedingen en bekijk je Impactcredits.', loginNote: 'Log in om je steun te bekijken. Je kunt de BioDex zonder account verkennen.',
    lab: 'BioDex', biodiversity: 'De natuur van dichtbij.', full: 'Alle soorten',
    species: ['Zevenstippelig lieveheersbeestje', 'Europese egel', 'Hertshoornkoraal'],
    habitats: ['Weiden en tuinen', 'Hagen en bosranden', 'Tropische riffen'],
  },
} as const

const verifiedCopy = {
  fr: {
    lead: 'Votre compte, vos projets et les espèces à découvrir, au même endroit.',
    activity: 'Votre activité réelle',
    empty: 'Les soutiens réels ne sont pas suivis dans ce carnet',
    detail: 'Les soutiens et crédits de la simulation ne sont pas des données de votre compte.',
    example: 'Simulation · exemple fictif',
    title: 'Comprendre les indicateurs.',
    note: 'Un exemple de carnet pour comprendre ce qui pourrait y apparaître. Ces chiffres ne sont ni les vôtres, ni des résultats mesurés.',
    action: 'Essayer un soutien sans paiement',
  },
  en: {
    lead: 'Your account, projects and species to discover, in one place.',
    activity: 'Your real activity',
    empty: 'This notebook does not track real contributions',
    detail: 'Simulated contributions and credits are not part of your account data.',
    example: 'Simulation · fictional example',
    title: 'Understanding the indicators.',
    note: 'This example notebook shows what you might see here. These figures are neither yours nor measured outcomes.',
    action: 'Try supporting a project without payment',
  },
  nl: {
    lead: 'Je account, projecten en soorten om te ontdekken, op één plek.',
    activity: 'Jouw echte activiteit',
    empty: 'Dit veldboek houdt geen echte bijdragen bij',
    detail: 'Gesimuleerde bijdragen en credits horen niet bij je accountgegevens.',
    example: 'Simulatie · fictief voorbeeld',
    title: 'De indicatoren begrijpen.',
    note: 'Dit voorbeeldveldboek toont wat hier zou kunnen staan. De cijfers zijn niet van jou en zijn geen gemeten resultaten.',
    action: 'Probeer steun zonder betaling',
  },
} as const

const species = [
  { id: MOCK_SPECIES_LADYBUG_ID, image: getBiodexPortrait(MOCK_SPECIES_LADYBUG_ID)?.portrait ?? '/images/species-thumbnails/coccinelle-a-7-points.png', scientific: 'Coccinella septempunctata' },
  { id: MOCK_SPECIES_HEDGEHOG_ID, image: getBiodexPortrait(MOCK_SPECIES_HEDGEHOG_ID)?.portrait ?? '/images/species-thumbnails/herisson-europeen.png', scientific: 'Erinaceus europaeus' },
  { id: MOCK_SPECIES_ACROPORA_ID, image: getBiodexPortrait(MOCK_SPECIES_ACROPORA_ID)?.portrait ?? '/images/species-thumbnails/acropora-corail-cerf.png', scientific: 'Acropora muricata' },
] as const

type SimulationMetrics = Pick<Profile, 'beesSaved' | 'honeyGeneratedKg' | 'co2CapturedKg' | 'impactCreditsBalance'>

const catalogueCopy = {
  fr:{title:'À explorer sur Lisiaro', note:'Les chiffres du catalogue, pas ceux de votre activité.', projects:'Fiches projet',species:'Espèces en accès libre',offers:'Avantages à essayer'},
  en:{title:'Explore Lisiaro', note:'Catalogue totals, not your personal activity.', projects:'Project pages',species:'Open species profiles',offers:'Benefits to try'},
  nl:{title:'Verken Lisiaro', note:'Cijfers uit de catalogus, niet uit je persoonlijke activiteit.', projects:'Projectfiches',species:'Vrij toegankelijke soorten',offers:'Voordelen om te proberen'},
} as const

export function ResponsiveProfile({ locale, simulation, verifiedName, catalogue }: { locale:string; simulation:SimulationMetrics | null; verifiedName?:string; catalogue?:PublicNotebookCounts }) {
  const language: Lang = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = copy[language]
  const verified = verifiedCopy[language]
  const example = verifiedName ? getMockProfile(getMockExistingViewerSession()) : null
  const verifiedLabel = language === 'en' ? 'Verified account' : language === 'nl' ? 'Geverifieerd account' : 'Compte vérifié'
  const accountLabel = language === 'en' ? 'My account' : language === 'nl' ? 'Mijn account' : 'Mon compte'
  const homeLabel = language === 'en' ? 'Back to Home' : language === 'nl' ? 'Terug naar Home' : 'Retour à l’accueil'
  const member = simulation !== null
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const stats = simulation && [
    { key: 'bees', icon: Bug, label: t.bees, value: simulation.beesSaved, unit: '' },
    { key: 'harvest', icon: Droplets, label: t.harvest, value: simulation.honeyGeneratedKg, unit: ' kg' },
    { key: 'carbon', icon: Cloud, label: t.carbon, value: simulation.co2CapturedKg, unit: ' kg' },
    { key: 'credits', icon: ImpactCreditIcon, label: t.credits, value: simulation.impactCreditsBalance, unit: '' },
  ]
  const publicCopy = catalogueCopy[language]
  const publicRows = catalogue ? ([
    ['projects','/projects'],['species','/profile/biodex'],['offers','/advantages'],
  ] as const).flatMap(([key,href]) => {
    const value=catalogue[key]
    return typeof value === 'number' && value > 0 ? [{ key,href,value }] : []
  }) : []
  const topics = [
    { icon: <LisiaroDomainIcon name="soutiens" size={20} />, title: t.follow, description: member ? t.trialSupport : t.followDesc },
    { icon: <LisiaroDomainIcon name="nouvelles" size={20} />, title: t.news, description: t.newsDesc },
    { icon: <Gift size={20} aria-hidden />, title: t.benefits, description: member ? t.trialBenefits : t.benefitDesc },
  ]
  return (
    <main className={styles.profile} data-lisiaro-profile-desktop="" data-lisiaro-profile="">
      <div className={styles.wrap}>
        <div className={styles.eyebrow}>
          <span><Link className={styles.mobileProfileBack} href="/accueil" aria-label={homeLabel}><ArrowLeft size={20} aria-hidden /></Link><BookOpen size={16} aria-hidden /> {t.profile}</span>
          <Link className={styles.settings} href="/profile/settings"><Settings2 size={17} aria-hidden />{t.settings}</Link>
        </div>
        <section className={styles.cover} data-verified-cover={verifiedName ? true : undefined} aria-labelledby="profile-desktop-title">
          <div className={styles.lead}>
            <h1 id="profile-desktop-title">{t.title}</h1>
            {verifiedName && <div className={styles.identity} data-verified-profile>
              <img src="/api/profile/portrait" width={52} height={52} className={styles.verifiedPortrait} alt="" />
              <div><strong>{verifiedName}</strong><p>{verifiedLabel}</p></div>
            </div>}
            {member && <div className={styles.identity} data-profile-simulation>
              <BookOpen size={21} aria-hidden />
              <div><strong>{t.trial}</strong><p>{t.trialNote}</p></div>
            </div>}
            <p className={verifiedName ? styles.verifiedLegacy : undefined}>{member ? t.member : t.guest}</p>
            {verifiedName && <p className={styles.verifiedOnly}>{verified.lead}</p>}
            <div className={styles.actions}>
              <Link className={styles.primary} href={verifiedName ? '/profile/account' : member ? '/profile/contributions' : '/login'}>
                {verifiedName ? accountLabel : member ? t.history : t.login}<ArrowUpRight size={17} aria-hidden />
              </Link>
              <Link className={styles.textLink} href={member ? '/advantages/balance' : '/projects'}>
                {member ? t.balanceTrial : t.projects}<ArrowDownRight size={16} aria-hidden />
              </Link>
            </div>
            {!member && !verifiedName && <small>{t.loginNote}</small>}
          </div>
          <aside className={verifiedName ? `${styles.index} ${styles.verifiedLegacy}` : styles.index} aria-label={t.index}>
            <h2>{t.index}</h2>
            <ul>{topics.map(({ icon, title, description }) => <li key={title}>
              {icon}<div><strong>{title}</strong><p>{description}</p></div>
            </li>)}</ul>
          </aside>
          {verifiedName && <aside className={`${styles.verifiedOnly} ${styles.activity}`} aria-labelledby="profile-activity-title">
            <span className={styles.chapter}><NotebookPen size={16} aria-hidden />{verified.activity}</span>
            <h2 id="profile-activity-title">{verified.empty}</h2>
            <p>{verified.detail}</p>
          </aside>}
        </section>
        {publicRows.length > 0 && <section className={styles.metrics} data-profile-public-catalogue aria-labelledby="profile-public-catalogue-title">
          <h2 id="profile-public-catalogue-title">{publicCopy.title}</h2><p>{publicCopy.note}</p>
          <dl>{publicRows.map(({key,href,value})=><div key={key}>
            <dt><Link href={href}>{publicCopy[key]} <ArrowUpRight size={14} aria-hidden /></Link></dt>
            <dd>{format.format(value)}</dd>
          </div>)}</dl>
        </section>}
        {example && <section className={`${styles.verifiedOnly} ${styles.example}`} data-profile-example aria-labelledby="profile-example-title">
          <div className={styles.exampleLead}>
            <span className={styles.chapter}><BookOpen size={16} aria-hidden />{verified.example}</span>
            <h2 id="profile-example-title">{verified.title}</h2>
            <p>{verified.note}</p>
          </div>
          <div>
            <dl className={styles.exampleStats}>
              {[
                { label: t.bees, value: example.beesSaved, unit: '', icon: Bug },
                { label: t.harvest, value: example.honeyGeneratedKg, unit: ' kg', icon: Droplets },
                { label: t.credits, value: example.impactCreditsBalance, unit: '', icon: ImpactCreditIcon },
              ].map(({ label, value, unit, icon: Icon }) => <div key={label}>
                <dt><Icon size={17} aria-hidden />{label}</dt>
                <dd>{typeof value === 'number' && Number.isFinite(value) ? `${format.format(value)}${unit}` : '—'}</dd>
              </div>)}
            </dl>
            {isMockDataSource && <Link className={styles.textLink} href={`/projects/${MOCK_PROJECT_HABEEBEE_SLUG}/support?source=profile_example`} prefetch={false}>
              {verified.action}<ArrowUpRight size={16} aria-hidden />
            </Link>}
          </div>
        </section>}
        {stats && <section className={styles.metrics} aria-labelledby="profile-metrics-title">
          <h2 id="profile-metrics-title">{t.metrics}</h2>
          <p>{t.metricNote}</p>
          <dl data-profile-simulation-metrics>
            {stats.map(({ key, icon: Icon, label, value, unit }) => <div data-profile-metric={key} key={key}>
              <dt><Icon size={20} aria-hidden />{label}</dt>
              <dd>{typeof value === 'number' && Number.isFinite(value) ? `${format.format(value)}${unit}` : '—'}</dd>
            </div>)}
          </dl>
        </section>}
        <section className={styles.biodex} aria-labelledby="profile-biodex-title">
          <div className={styles.biodexHeading}>
            <div><p>{t.lab} <span aria-hidden>·</span> {t.public}</p><h2 id="profile-biodex-title">{t.biodiversity}</h2></div>
            <Link className={styles.textLink} href="/profile/biodex">{t.full}<ArrowUpRight size={17} aria-hidden /></Link>
          </div>
          {member && <aside className={styles.progress} aria-label={t.progress}>
            <strong>{t.progress}</strong><p>{t.progressNote}</p>
          </aside>}
          <ul className={styles.species}>
            {species.map((item, index) => <li key={item.id}>
              <Link className={styles.card} href={`/profile/biodex/${item.id}`}>
                <img src={item.image} {...photoSrcSet(item.image, 'speciesCard')} alt="" loading="lazy" decoding="async" />
                <div>
                  <span className={styles.habitat}>{t.habitats[index]}</span>
                  <h3>{t.species[index]} <ArrowUpRight size={18} aria-hidden /></h3>
                  <i lang="la">{item.scientific}</i>
                </div>
              </Link>
            </li>)}
          </ul>
        </section>
        <ProfileUtilities locale={locale} />
      </div>
    </main>
  )
}
