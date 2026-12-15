import { LisiaroMarketingCompact } from '@/app/[locale]/(site)/(home)/lisiaro-marketing-compact'
import { EditorialFooter, EditorialMast } from '@/app/[locale]/_components/editorial-desktop'
import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { LisiaroBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'
import { buildPublicAppUrl } from '@/lib/public-url'
import { copy, partnerLanguage } from './copy'
import styles from './partners.module.css'

type Props = PageProps<'/[locale]/partners'>
const localizedUrls = () => ({
  fr: buildPublicAppUrl('/fr/partners'),
  en: buildPublicAppUrl('/en/partners'),
  nl: buildPublicAppUrl('/nl/partners'),
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const language = partnerLanguage((await params).locale)
  const { title, description, shareAlt } = copy[language]
  const languages = localizedUrls()
  const canonical = languages[language]
  const image = buildPublicAppUrl('/images/lisiaro/studio-partenaires-partage.jpg')

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: 'website', siteName: 'Lisiaro', title, description, url: canonical,
      images: [{ url: image, width: 1200, height: 630, alt: shareAlt }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [{ url: image, alt: shareAlt }] },
  }
}

export default async function PartnersPage({ params }: Props) {
  const language = partnerLanguage((await params).locale)
  setRequestLocale(language)
  const t = copy[language]
  const briefUrl = `/documents/lisiaro/projet-partenaire-${language}.txt`
  return (
    <div className={styles.page} data-partner-vitrine data-lisiaro-editorial="partners">
      <EditorialMast active="partners" locale={language} />
      <header className={styles.mast} data-lisiaro-editorial-mobile="">
        <div className={styles.wrap + ' ' + styles.bar}>
          <Link className={styles.brand} href="/" prefetch={false} aria-label={t.home}><LisiaroBrand surface="support" decorative /></Link>
          <div className="flex items-center gap-2"><a className={styles.secondary} href="#studio">{t.studio}<span aria-hidden>↓</span></a><LisiaroMarketingCompact locale={language} active="/partners" /></div>
        </div>
      </header>
      <main id="main-content">
        <section data-lisiaro-partner-opening="" className={styles.wrap + ' ' + styles.hero} aria-labelledby="partner-title">
          <div>
            <p className={styles.kicker}><i aria-hidden />{t.title}</p>
            <h1 id="partner-title">{t.intro[0]}{' '}<em>{t.intro[1]}</em></h1>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#preparer" aria-describedby="partner-prep-note">{t.cta}<span aria-hidden>↘</span></a>
              <a className={styles.textLink + ' ' + styles.exampleJump} href="#exemple">{t.preview}<span aria-hidden>↓</span></a>
              <a className={styles.textLink} data-lisiaro-editorial-only="" href="#studio">{t.studio}<span aria-hidden>↓</span></a>
            </div>
            <p className={styles.helper} id="partner-prep-note">{t.downloadMeta}</p>
          </div>
          <figure className={styles.example} id="exemple" tabIndex={-1}>
            <div className={styles.art}>
              <img src="/images/lisiaro/partenaire-carnet-recif.svg" width={800} height={520} fetchPriority="high" alt="" />
              <span>{t.artLabel}</span>
            </div>
            <div className={styles.proof}>
            <div className={styles.exampleLabel}><span>01</span> {t.exampleLabel}</div>
            <article className={styles.draft}>
              <div className={styles.cardTop}><span>{t.draft}</span><span className={styles.badge}>{t.draftBadge}</span></div>
              <h2>{t.draftTitle}</h2><p>{t.draftText}</p>
            </article>
            <div className={styles.connector} aria-hidden>↓</div>
            <article className={styles.publicCard}>
              <div className={styles.cardTop}><span>{t.public}</span><span className={styles.badge}>{t.publicBadge}</span></div>
              <h2>{t.publicTitle}</h2><p>{t.publicText}</p>
              <p className={styles.next}><strong>{t.next}</strong> {t.publicNext}</p>
            </article>
            </div>
            <figcaption>{t.exampleCaption}</figcaption>
          </figure>
        </section>
        <section className={styles.wrap + ' ' + styles.prep} id="preparer" tabIndex={-1} aria-labelledby="partner-prep">
          <div><p className={styles.kicker}>{t.field}</p><h2 id="partner-prep">{t.fieldTitle}</h2><p className={styles.lead}>{t.fieldText}</p></div>
          <div className={styles.checklist}>
            <ul>{t.checklist.map(item => <li key={item}><span aria-hidden>✓</span>{item}</li>)}</ul>
            <a className={styles.primary} href={briefUrl} download>{t.download}<span aria-hidden>↓</span></a>
            <p className={styles.downloadMeta}>{t.downloadMeta}</p>
            <a href={'mailto:hello@makethechange.app?subject=' + encodeURIComponent(t.title)} className={styles.textLink}>
              {language === 'en' ? 'Contact us about your project' : language === 'nl' ? 'Neem contact op over je project' : 'Nous écrire au sujet du projet'}<span aria-hidden>↗</span>
            </a>
          </div>
        </section>
        <section data-lisiaro-partner-process="" className={styles.process} aria-labelledby="partner-steps">
          <div className={styles.wrap}>
            <p className={styles.kicker}>{t.process}</p><h2 id="partner-steps">{t.processTitle}</h2>
            <ol className={styles.steps}>
              {t.steps.map(([title, detail], i) => <li key={title}><span className={styles.number} aria-hidden>{String(i + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{detail}</p></li>)}
            </ol>
          </div>
        </section>
        <section className={styles.studio} id="studio" tabIndex={-1} aria-labelledby="partner-studio">
          <div className={styles.wrap + ' ' + styles.studioInner}>
            <div><p className={styles.kicker}>{t.studio}</p><h2 id="partner-studio">{t.accessTitle}</h2><p>{t.access}</p></div>
            <a className={styles.secondary} href="https://lisiaro-studio-partenaire.vercel.app/" target="_blank" rel="noopener noreferrer">{t.studioSignIn}<span aria-hidden>↗</span></a>
          </div>
        </section>
      </main>
      <div className={styles.wrap + ' ' + styles.foot}>
        <Link className={styles.textLink} href="/" prefetch={false} data-lisiaro-editorial-mobile="">{t.back}</Link>
        <p>{t.inputNote}</p>
      </div>
      <EditorialFooter locale={language} />
    </div>
  )
}
