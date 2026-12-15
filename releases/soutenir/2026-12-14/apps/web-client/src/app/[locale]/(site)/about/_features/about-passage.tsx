import { LisiaroMarketingCompact } from '@/app/[locale]/(site)/(home)/lisiaro-marketing-compact'
import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react'
import { LisiaroMenuTheme } from '@/app/[locale]/(site)/(home)/lisiaro-menu-theme'
import { EditorialFooter, EditorialMast } from '@/app/[locale]/_components/editorial-desktop'
import { Link } from '@/i18n/navigation'
import { aboutPassageCopy } from './about-passage-copy'
import styles from './about-passage.module.css'
import type { AboutViewModel } from './about.types'

export function AboutPassage({ locale, team, timeline }: { locale: string; team: AboutViewModel['team']; timeline: AboutViewModel['timeline'] }) {
  const t = aboutPassageCopy(locale)
  return (
    <div className={styles.surface} data-lisiaro-editorial="about-passage">
      <EditorialMast active="about" locale={locale} />
      <div className={styles.mobileBar}>
        <Link href="/" aria-label={t.back}><ArrowLeft size={20} aria-hidden="true" /></Link>
        <span>{t.page}</span>
        <LisiaroMarketingCompact locale={locale} active="/about" />
      </div>
      <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="about-title">
        <div className={styles.intro}>
          <p className={styles.kicker}>{t.kicker}</p>
          <h1 id="about-title">{t.title}</h1>
          <p className={styles.lead}>{t.intro}</p>
          <Link className={styles.cta} href="/projects">{t.projects}<ArrowUpRight size={17} aria-hidden="true" /></Link>
          <a href="#about-story" className={styles.storyLink}>{t.story}<ArrowDown size={16} aria-hidden="true" /></a>
        </div>
        <figure className={styles.figure}>
          {/* biome-ignore lint/performance/noImgElement: this first-party SVG has reserved dimensions and scales without a raster srcset. */}
          <img src="/brand/lisiaro-about-passage.svg" alt={t.artwork} width={720} height={600} fetchPriority="high" />
          <figcaption>{t.credit}</figcaption>
        </figure>
      </section>
      <section className={styles.chapter} aria-labelledby="about-story">
        <div className={`${styles.wrap} ${styles.split}`}>
          <div>
            <p className={styles.kicker}>01 · {t.origins}</p>
            <h2 id="about-story">{t.originTitle}</h2>
          </div>
          <div className={styles.statement}>{t.origin.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
      </section>
      <section className={`${styles.chapter} ${styles.tonal}`} aria-labelledby="about-today">
        <div className={styles.wrap}>
          <p className={styles.kicker}>02 · {t.today}</p>
          <h2 id="about-today">{t.how}</h2>
          <ol className={styles.cards}>{t.steps.map(([title, detail], index) => (
            <li key={title}>
              <p className={styles.kicker} aria-hidden="true">0{index + 1}</p>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}</ol>
        </div>
      </section>
      <section className={styles.chapter} aria-labelledby="about-timeline">
        <div className={`${styles.wrap} ${styles.split}`}>
          <div>
            <p className={styles.kicker}>03 · {t.milestones}</p>
            <h2 id="about-timeline">{timeline.title}</h2>
          </div>
          <ol className={styles.timeline}>
            {Object.entries(timeline.events).map(([key, event]) => (
              <li key={key}><time dateTime={key.slice(1)}>{key.slice(1)}</time>{event}</li>
            ))}
          </ol>
        </div>
      </section>
      <section className={styles.chapter} aria-labelledby="about-team">
        <div className={styles.wrap}>
          <p className={styles.kicker}>04 · {t.team}</p>
          <h2 id="about-team">{t.teamTitle}</h2>
          <ul className={styles.people}>{team.members.map(({ name }) => <li key={name}>{name}</li>)}</ul>
          <div className={styles.links}>
            <Link href="/contact">{t.contact}</Link>
            <Link href="/partners">{t.studio}</Link>
          </div>
          <div className={styles.theme}><LisiaroMenuTheme locale={locale} /></div>
        </div>
      </section>
      <EditorialFooter locale={locale} />
    </div>
  )
}
