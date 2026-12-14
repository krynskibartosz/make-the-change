import { simulationCopy } from './simulation-copy'

type Step = 'infos' | 'paiement' | 'confirmation'

const STEPS: Array<{ key: Step; label: string }> = [
  { key: 'infos', label: 'Informations' },
  { key: 'paiement', label: 'Simulation' },
  { key: 'confirmation', label: 'Récapitulatif' },
]

export function CheckoutSteps({ currentStep, simulationLocale }: { currentStep: Step; simulationLocale?: string }) {
  const copy = simulationCopy(simulationLocale ?? 'fr')
  const steps = simulationLocale ? [{key:'cart',label:copy.cart},{key:'paiement',label:copy.review},{key:'confirmation',label:copy.done}] : STEPS
  const currentIndex = steps.findIndex((s) => s.key === currentStep)

  return (
    <div className="mb-5 flex items-center gap-2 text-xs font-semibold" role="list" aria-label={copy.steps} data-lz-checkout-steps>
      {steps.map((step, index) => (
        <span key={step.key} role="listitem" className="flex items-center gap-2" data-lz-checkout-step={index === currentIndex ? 'current' : index < currentIndex ? 'complete' : 'upcoming'}>
          {index > 0 && <span className="text-white/20" aria-hidden="true">›</span>}
          <span aria-current={index === currentIndex ? 'step' : undefined}
            className={
              index === currentIndex
                ? 'text-white'
                : index < currentIndex
                  ? 'text-lime-300'
                  : 'text-white/25'
            }
          >
            {step.label}
          </span>
        </span>
      ))}
    </div>
  )
}
