import { ImpactCreditIcon } from './impact-credit-icon'
import { formatImpactCredits, impactCopy } from './impact-credit-copy'

export function ImpactCreditValue({ value, locale, className }: { value: number; locale: string; className?: string }) {
  return <span className={className} style={{ display: 'inline-flex', gap: '0.375em', alignItems: 'center', fontVariantNumeric: 'tabular-nums' }}>
    <ImpactCreditIcon size={16} />
    <span>{formatImpactCredits(value, locale)} {impactCopy(locale).unit}</span>
  </span>
}
