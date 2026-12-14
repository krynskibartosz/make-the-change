import { ArrowLeft, ArrowRight, BookOpen, Handshake, Sprout, UsersRound } from 'lucide-react'
import { getLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { SupportDesktopNavigation } from '@/app/[locale]/_components/support-desktop-navigation'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getBlogPosts } from '../blog/_features/blog-data'
import styles from './discover.module.css'

const copy = {
  fr: {
    title: 'Découvrir Lisiaro', back: 'Retour à l’accueil', intro: 'Comprendre la démarche de Lisiaro et rencontrer les personnes derrière les projets.',
    about: ['À propos', 'Pourquoi Lisiaro existe et comment les projets sont présentés.'],
    people: ['Les partenaires', 'Les producteurs et organisations qui agissent sur le terrain.'],
    join: ['Devenir partenaire', 'Ce qu’il faut préparer pour présenter un projet sur Lisiaro.'],
    journal: ['Le journal', 'Lire les articles et nouvelles de Lisiaro.'],
  },
  en: {
    title: 'Discover Lisiaro', back: 'Back to home', intro: 'Learn how Lisiaro works and meet the people behind the projects.',
    about: ['About', 'Why Lisiaro exists and how we present projects.'],
    people: ['Meet our partners', 'The producers and organisations doing the work on the ground.'],
    join: ['Become a partner', 'What to prepare before presenting a project on Lisiaro.'],
    journal: ['The journal', 'Read articles and updates from Lisiaro.'],
  },
  nl: {
    title: 'Ontdek Lisiaro', back: 'Naar de startpagina', intro: 'Ontdek hoe Lisiaro werkt en maak kennis met de mensen achter de projecten.',
    about: ['Over Lisiaro', 'Waarom Lisiaro bestaat en hoe we projecten voorstellen.'],
    people: ['Onze partners', 'De producenten en organisaties die op het terrein actief zijn.'],
    join: ['Partner worden', 'Wat je kunt voorbereiden om een project op Lisiaro voor te stellen.'],
    journal: ['Het journaal', 'Lees artikelen en nieuws van Lisiaro.'],
  },
} as const

async function language() {
  const locale = await getLocale()
  return locale === 'en' || locale === 'nl' ? locale : 'fr'
}

export async function generateMetadata() {
  const locale = await language()
  return { title: copy[locale].title, description: copy[locale].intro }
}

export default async function DiscoverPage() {
  if (process.env.MTC_LISIARO_PREVIEW !== '1' || process.env.MTC_APP_SURFACE !== 'support') notFound()
  const t = copy[await language()]
  const hasJournal = !isMockDataSource && (await getBlogPosts().catch(() => [])).length > 0
  const entries = [
    { href: '/about', label: t.about, Icon: Sprout },
    { href: '/producers', label: t.people, Icon: UsersRound },
    { href: '/partners', label: t.join, Icon: Handshake },
    ...(hasJournal ? [{ href: '/blog', label: t.journal, Icon: BookOpen }] : []),
  ]
  return (
    <div data-lisiaro-discover className={styles.page}>
      <SupportDesktopNavigation />
      <div className={styles.content}>
        <Link href="/accueil" className={styles.back}><ArrowLeft size={17} aria-hidden />{t.back}</Link>
        <header className={styles.intro}>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </header>
        <ul className={styles.links}>
          {entries.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link href={href} prefetch={false} className={styles.link}>
                <span className={styles.icon}><Icon size={21} aria-hidden /></span>
                <span className={styles.label}><strong>{label[0]}</strong><span>{label[1]}</span></span>
                <ArrowRight size={18} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
