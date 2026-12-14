'use client'

import { useLocale } from 'next-intl'

const stepLabels = {
  fr: ['Montant', 'Récapitulatif', 'Confirmation'],
  en: ['Amount', 'Review', 'Confirmation'],
} as const

export function DesktopCheckoutHeader({
  projectName,
  kind,
  stepIndex,
}: {
  projectName: string
  kind: 'support' | 'contribution'
  stepIndex: number
}) {
  const isEnglish = useLocale().startsWith('en')
  const label = kind === 'support'
    ? (isEnglish ? 'Projects / Support' : 'Projets / Soutien')
    : (isEnglish ? 'Projects / Contribution' : 'Projets / Contribution')

  return (
    <header className="mtc-checkout-desktop-header">
      <div>
        <p>{label}</p>
        <h1>{projectName}</h1>
      </div>
      <ol aria-label={isEnglish ? 'Checkout steps' : 'Étapes du parcours'}>
        {stepLabels[isEnglish ? 'en' : 'fr'].map((stepLabel, index) => (
          <li key={stepLabel} aria-current={index === stepIndex ? 'step' : undefined}>
            <span aria-hidden="true">{index < stepIndex ? '✓' : index + 1}</span> {stepLabel}
          </li>
        ))}
      </ol>
    </header>
  )
}
