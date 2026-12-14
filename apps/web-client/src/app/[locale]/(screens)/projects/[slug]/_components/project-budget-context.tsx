import styles from './project-budget-context.module.css'

const copy = {
  fr: {
    target: 'Budget de référence pour l’essai',
    proposed: 'À quoi servirait le soutien ?',
    disclaimer: 'Aucun prélèvement. Le budget de référence n’est ni un montant collecté ni un résultat mesuré.',
    trialOnly: 'Parcours d’essai, sans prélèvement.',
    observations: 'Les effets du projet',
    notReported: 'Aucun résultat mesuré n’est affiché ici. Les observations ou nouvelles éventuelles sont à retrouver dans le suivi du projet.',
  },
  en: {
    target: 'Reference budget for the trial',
    proposed: 'What would support go towards?',
    disclaimer: 'No payment. The reference budget is neither money raised nor a measured outcome.',
    trialOnly: 'Trial only. No payment will be taken.',
    observations: 'Project outcomes',
    notReported: 'No measured results are shown here. Any published observations or updates are available in the project’s follow-up section.',
  },
  nl: {
    target: 'Referentiebudget voor de proef',
    proposed: 'Waarvoor zou de steun dienen?',
    disclaimer: 'Geen afschrijving. Het referentiebudget is geen ingezameld bedrag of gemeten resultaat.',
    trialOnly: 'Dit is een proef. Er wordt niets afgeschreven.',
    observations: 'Resultaten van het project',
    notReported: 'Hier staan geen gemeten resultaten. Eventuele gepubliceerde waarnemingen of updates vind je bij de opvolging van het project.',
  },
} as const

const projectLanguage = (locale: string) => locale === 'nl' || locale === 'en' ? locale : 'fr'

export function ProjectBudgetContext({ locale, isSimulation, targetBudget, proposedUse, hasIllustratedPlan = false }: {
  locale: string
  isSimulation: boolean
  targetBudget?: number | null
  proposedUse: string
  hasIllustratedPlan?: boolean
}) {
  const language = projectLanguage(locale)
  const t = copy[language]
  // Only a reference value, never mock progress, money raised, or modeled outcomes.
  const referenceBudget = isSimulation && typeof targetBudget === 'number' && Number.isFinite(targetBudget) && targetBudget > 0
    ? new Intl.NumberFormat(language, { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(targetBudget)
    : null
  const showUses = !hasIllustratedPlan && proposedUse.trim().length > 0
  if (!showUses && !isSimulation) return null

  return (
    <div className={styles.context} data-project-budget-context>
      {showUses && (
        <section className={styles.uses}>
          <h3>{t.proposed}</h3>
          <p>{proposedUse}</p>
        </section>
      )}
      {isSimulation && (
        <aside className={styles.note} data-project-budget-reference={referenceBudget ? true : undefined}>
          {referenceBudget && (
            <dl className={styles.reference}>
              <div>
                <dt>{t.target}</dt>
                <dd>{referenceBudget}</dd>
              </div>
            </dl>
          )}
          <p className={styles.disclaimer}>{referenceBudget ? t.disclaimer : t.trialOnly}</p>
        </aside>
      )}
    </div>
  )
}

export function ProjectObservationStatus({ locale }: { locale: string }) {
  const t = copy[projectLanguage(locale)]
  return (
    <section data-project-observation-status className="mx-4 mt-6 space-y-2 rounded-lg border border-border p-5 sm:mx-5">
      <h3 className="text-xl font-semibold text-foreground">{t.observations}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{t.notReported}</p>
    </section>
  )
}
