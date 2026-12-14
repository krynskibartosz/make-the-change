import { reefRestorationAnchor } from '@/lib/lisiaro/reef-restoration'
import { ArrowDown } from 'lucide-react'
import { FieldTriptych } from './field-triptych'
import styles from './field-visual.module.css'

const copy = {
  fr: {
    title: 'Ce que votre soutien pourrait financer',
    desktopTitle: 'Méthode proposée',
    followLabel: 'Ce que l’équipe comparerait',
    followDetail: 'Lors des visites, les photos prises aux mêmes endroits permettraient de vérifier quels fragments sont toujours en place.',
    updates: 'Voir les nouvelles publiées',
    caption: 'Schéma de principe · 3 étapes',
    alt: 'Le même support vide, puis portant un fragment de corail fixé, puis observé au même endroit.',
  },
  en: {
    title: 'What your support could fund',
    desktopTitle: 'Proposed method',
    followLabel: 'What the team would compare',
    followDetail: 'Photos from the same locations on repeat visits would help the team check which fragments are still in place.',
    updates: 'See published updates',
    caption: 'How it works · 3 stages',
    alt: 'The same support, first empty, then with a coral fragment attached, and then inspected in the same place.',
  },
  nl: {
    title: 'Wat je steun zou kunnen financieren',
    desktopTitle: 'Voorgestelde werkwijze',
    followLabel: 'Wat het team zou vergelijken',
    followDetail: 'Met foto’s van dezelfde plekken bij verschillende bezoeken zou het team nagaan welke fragmenten nog op hun plek zitten.',
    updates: 'Bekijk gepubliceerde updates',
    caption: 'Werkwijze · 3 stappen',
    alt: 'Dezelfde drager: eerst leeg, dan met een vastgemaakt koraalfragment en tenslotte op dezelfde plek bekeken.',
  },
} as const

export function ReefFieldDiagram({ locale, steps }: {
  locale: string
  steps: readonly (readonly [string, string])[]
}) {
  const t = locale === 'en' || locale === 'nl' ? copy[locale] : copy.fr
  return (
    <section className={styles.restoration} id={reefRestorationAnchor}
      aria-labelledby="reef-restoration-heading" tabIndex={-1} data-lisiaro-reef-diagram>
      <h3 id="reef-restoration-heading">
        <span data-reef-method-mobile-title>{t.title}</span>
        <span data-reef-desktop-method-title>{t.desktopTitle}</span>
      </h3>
      <FieldTriptych kind="recif" caption={t.caption} alt={t.alt} steps={steps} ordered />
      <div data-reef-method-follow>
        <div>
          <p data-reef-method-label>{t.followLabel}</p>
          <p>{t.followDetail}</p>
        </div>
        <a href="#suivi">{t.updates}<ArrowDown size={15} aria-hidden="true" /></a>
      </div>
    </section>
  )
}
