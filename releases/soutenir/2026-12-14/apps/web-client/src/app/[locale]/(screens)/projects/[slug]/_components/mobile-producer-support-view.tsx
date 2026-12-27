'use client'

import { DialogClose } from '@make-the-change/core/ui'
import { Check } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { SupportRewardVisual } from '@/components/lisiaro/support-reward-visual'
import type { SupportRewardTier } from '@/types/project'
import { FixedStripeTestOption } from './fixed-stripe-test-option'
import { producerSupportTierCopy } from '../_utils/producer-support-copy'
import styles from './mobile-producer-support.module.css'

const copy = {
  fr: {
    demo: 'Démo · sans paiement', choose: '1 sur 2 · Choix', review: '2 sur 2 · Vérification',
    title: 'Choisissez votre soutien', intro: 'Comparez les options avec ou sans contrepartie.',
    quit: 'Quitter l’essai', noReward: 'Sans contrepartie', withReward: 'Avec contrepartie',
    free: 'Montant libre', freeHint: 'Choisissez votre montant.', shortFree: 'Libre', fixed: 'Palier du projet',
    physical: 'Contrepartie physique', digital: 'Expérience sans colis',
    amount: 'Votre montant', range: (min:number,max:number) => 'De '+min+' à '+max+' € entiers.',
    include: 'Inclure la contrepartie dans l’essai', unchanged: 'Vous pouvez la retirer sans changer le montant.',
    empty: 'Aucune option sélectionnée', missingAmount: 'Montant à saisir',
    recap: 'Votre récapitulatif', recapHint: 'Vérifiez le montant et la contrepartie.',
    recapAmount: 'Montant simulé', recapReward: 'Contrepartie simulée', included: 'Incluse dans l’essai',
    noItem: 'Aucune', removed: 'Vous avez retiré cette contrepartie.',
    boundaries: 'Cet essai ne déclenche ni paiement, ni commande, ni envoi.',
    edit: 'Modifier mon choix', continue: 'Voir le récapitulatif', finish: 'Terminer la simulation', checking: 'Vérification…',
    done: 'Simulation terminée', nothingCharged: 'Aucun paiement effectué.',
    noAfter: 'Aucune commande, réservation ou expédition. Aucun avantage n’a été activé.',
    back: 'Retour au projet', stripeTest: 'Essai Stripe séparé',
  },
  en: {
    demo: 'Demo · no payment', choose: '1 of 2 · Choose', review: '2 of 2 · Review',
    title: 'Choose your support', intro: 'Compare options with or without a reward.',
    quit: 'Leave the demo', noReward: 'Without a reward', withReward: 'With a reward',
    free: 'Custom amount', freeHint: 'Choose your own amount.', shortFree: 'Custom', fixed: 'Project tier',
    physical: 'Physical reward', digital: 'Experience, no shipment',
    amount: 'Your amount', range: (min:number,max:number) => 'Enter '+min+'–'+max+' whole euros.',
    include: 'Include the reward in the demo', unchanged: 'You can remove it without changing the amount.',
    empty: 'No option selected', missingAmount: 'Enter an amount',
    recap: 'Your summary', recapHint: 'Check the amount and reward.',
    recapAmount: 'Simulated amount', recapReward: 'Simulated reward', included: 'Included in the demo',
    noItem: 'None', removed: 'You removed this reward.',
    boundaries: 'This demo does not make a payment, place an order or send anything.',
    edit: 'Edit my choice', continue: 'Review my selection', finish: 'Finish the simulation', checking: 'Checking…',
    done: 'Simulation complete', nothingCharged: 'No payment was made.',
    noAfter: 'No order, booking or shipment was made. No benefits were activated.',
    back: 'Back to project', stripeTest: 'Separate Stripe test',
  },
  nl: {
    demo: 'Demo · geen betaling', choose: '1 van 2 · Kiezen', review: '2 van 2 · Controleren',
    title: 'Kies je steun', intro: 'Vergelijk de opties met of zonder tegenprestatie.',
    quit: 'Stop de demo', noReward: 'Zonder tegenprestatie', withReward: 'Met tegenprestatie',
    free: 'Vrij bedrag', freeHint: 'Kies zelf je bedrag.', shortFree: 'Vrij', fixed: 'Vast steunbedrag',
    physical: 'Fysieke tegenprestatie', digital: 'Ervaring zonder verzending',
    amount: 'Jouw bedrag', range: (min:number,max:number) => 'Vul '+min+' tot '+max+' euro in, zonder centen.',
    include: 'Neem de tegenprestatie op in de demo', unchanged: 'Je kunt die weglaten zonder het bedrag te wijzigen.',
    empty: 'Geen optie gekozen', missingAmount: 'Vul een bedrag in',
    recap: 'Jouw overzicht', recapHint: 'Controleer het bedrag en de tegenprestatie.',
    recapAmount: 'Gesimuleerd bedrag', recapReward: 'Gesimuleerde tegenprestatie', included: 'Opgenomen in de demo',
    noItem: 'Geen', removed: 'Je hebt deze tegenprestatie weggelaten.',
    boundaries: 'Deze demo betaalt, bestelt of verstuurt niets.',
    edit: 'Wijzig mijn keuze', continue: 'Bekijk mijn keuze', finish: 'Rond de simulatie af', checking: 'Controleren…',
    done: 'Simulatie voltooid', nothingCharged: 'Er is niets betaald.',
    noAfter: 'Er is niets besteld, gereserveerd of verzonden. Er zijn geen voordelen geactiveerd.',
    back: 'Terug naar het project', stripeTest: 'Aparte Stripe-test',
  },
} as const

type ViewProps = {
  presentation: 'page' | 'modal'
  name: string
  slug: string
  locale: string
  tiers: SupportRewardTier[]
  stage: 'choose' | 'review' | 'done'
  selected: string
  draft: string
  amount: number | null
  min: number
  max: number
  keep: boolean
  error: string
  busy: boolean
  fixedStripeTestHref?: string
  titleRef: RefObject<HTMLHeadingElement | null>
  freeRef: RefObject<HTMLInputElement | null>
  optionsRef: RefObject<HTMLFieldSetElement | null>
  select: (value: string) => void
  changeAmount: (value: string) => void
  changeReward: (keep: boolean) => void
  format: (amount: number) => string
  goChoose: () => void
  next: () => Promise<void>
  onClose: () => void
}

export function MobileProducerSupportView({
  presentation, name, slug, locale, tiers, stage, selected, draft, amount,
  min, max, keep, error, busy, fixedStripeTestHref, titleRef, freeRef, optionsRef,
  select, changeAmount, changeReward, format, goChoose, next, onClose,
}: ViewProps) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = copy[language]
  const id = useId()
  const frame = useRef<HTMLElement>(null)
  const head = useRef<HTMLElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLElement>(null)
  const initialMount = useRef(true)
  const tier = tiers.find(item => item.id === selected)
  const rewardLabel = tier ? producerSupportTierCopy(tier, language).rewardLabel : null
  const optedOut = Boolean(rewardLabel && !keep)
  const reward = rewardLabel && keep ? rewardLabel : null
  const withoutReward = tiers.filter(item => !item.rewardLabel?.trim())
  const withReward = tiers.filter(item => item.rewardLabel?.trim())
  const amountText = amount === null ? '' : format(amount)
  const amounts = [min, 50, 100, max].filter((n, i, all) => n >= min && n <= max && all.indexOf(n) === i).slice(0, 3)

  useEffect(() => {
    const fit = () => {
      const root = frame.current
      if (!root || !head.current || !foot.current) return
      const fontSize = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16
      root.toggleAttribute('data-wide-labels', root.clientWidth < 365 && fontSize >= 23)
      const area = root.clientHeight - head.current.offsetHeight - foot.current.offsetHeight
      root.toggleAttribute('data-reading-flow', area < Math.min(360, fontSize * 12))
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const resize = new ResizeObserver(fit)
    for (const element of [frame.current, head.current, foot.current]) {
      if (element) resize.observe(element)
    }
    return () => resize.disconnect()
  }, [])

  useEffect(() => {
    const first = initialMount.current
    initialMount.current = false
    const raf = requestAnimationFrame(() => {
      if (first && presentation === 'modal') {
        // Preserve the dialog's own initialization unless no usable focus was set.
        const dialog = frame.current?.closest('[role=dialog]')
        if (dialog?.contains(document.activeElement) && document.activeElement !== dialog) return
      }
      if (frame.current) frame.current.scrollTop = 0
      if (scroll.current) scroll.current.scrollTop = 0
      titleRef.current?.focus({ preventScroll:true })
    })
    return () => cancelAnimationFrame(raf)
  }, [stage, presentation, titleRef])

  function leave(label: string, className?: string) {
    return presentation === 'modal'
      ? <DialogClose render={props => <button {...props} type="button" className={className}>{label}</button>} />
      : <button type="button" className={className} onClick={onClose}>{label}</button>
  }

  function option(item: SupportRewardTier | null) {
    const value = item?.id ?? 'free'
    const checked = value === selected
    const title = item ? producerSupportTierCopy(item, language).title : t.free
    const description = !item ? t.freeHint : item.rewardType === 'physical'
      ? t.physical : item.rewardType === 'digital' || item.rewardType === 'experience' ? t.digital : t.fixed
    return <div key={value} className={styles.row}>
      <label className={styles.option} data-support-mobile-option={value}>
        <input type="radio" name={id} value={value} checked={checked} onChange={() => select(value)} />
        <span className={styles.optionLabel}>
          {item && <SupportRewardVisual reward={item} slug={slug} locale={language} />}
          <span><strong>{title}</strong><small>{description}</small></span>
        </span>
        <strong className={styles.price}>{item ? format(item.amount) : t.shortFree}</strong>
      </label>
      {checked && !item && <div className={styles.detail}>
        <label htmlFor={id+'-amount'}>{t.amount}</label>
        <div className={styles.amount}>
          <input ref={freeRef} id={id+'-amount'} data-mtc-amount value={draft} inputMode="numeric"
            autoComplete="off" maxLength={14} aria-invalid={Boolean(error)}
            aria-describedby={id+'-range'+(error?' '+id+'-error':'')}
            onChange={event => changeAmount(event.currentTarget.value)}
            onKeyDown={event => { if (event.key === 'Enter' && !event.repeat) { event.preventDefault(); void next() } }} />
          <span aria-hidden>€</span>
        </div>
        <p id={id+'-range'}>{t.range(min,max)}</p>
        <div className={styles.presets}>{amounts.map(n =>
          <button type="button" key={n} aria-pressed={amount === n} onClick={() => changeAmount(String(n))}>{format(n)}</button>)}</div>
        {error && <p role="alert" id={id+'-error'} className={styles.error}>{error}</p>}
      </div>}
      {checked && item && rewardLabel && <div className={styles.detail}>
        <label className={styles.checkbox}>
          <input type="checkbox" checked={keep} aria-describedby={id+'-include'} onChange={event => changeReward(event.currentTarget.checked)} />
          {t.include}
        </label>
        <p id={id+'-include'}>{t.unchanged}</p>
      </div>}
    </div>
  }

  const recap: ReactNode = <dl className={styles.recap}>
    <div><dt>{t.recapAmount}</dt><dd className={styles.total}>{amountText}</dd></div>
    <div><dt>{t.recapReward}</dt><dd className={styles.reward}>
      {reward && <SupportRewardVisual reward={tier} slug={slug} locale={language} />}
      <span>{reward ?? t.noItem}{reward ? <small>{t.included}</small> : optedOut ? <small>{t.removed}</small> : null}</span>
    </dd></div>
  </dl>

  return <section ref={frame} className={styles.frame} data-lz-mobile-producer-support={presentation}
    data-mtc-checkout="support" data-mtc-checkout-demo=""
    data-mtc-checkout-stage={stage==='choose'?'impact':stage==='review'?'payment':'success'}
    aria-labelledby={id+'-title'}>
    <header ref={head} className={styles.head}>
      <p>{name}</p>
      {stage!=='done' && leave(t.quit,styles.quit)}
    </header>
    <div ref={scroll} className={styles.scroll}>
      <div className={styles.intro}>
        <div className={styles.meta}><span>{stage==='done' ? t.demo.split(' · ')[0] : t.demo}</span>
          {stage!=='done' && <small>{stage==='choose'?t.choose:t.review}</small>}</div>
        <h1 id={id+'-title'} ref={titleRef} tabIndex={-1}>{stage==='choose'?t.title:stage==='review'?t.recap:t.done}</h1>
        {stage!=='done' && <p>{stage==='choose'?t.intro:t.recapHint}</p>}
      </div>
      {stage==='choose' && <fieldset ref={optionsRef} className={styles.options} aria-describedby={!selected && error ? id+'-error' : undefined}>
        <legend className="sr-only">{t.title}</legend>
        {!selected && error && <p id={id+'-error'} role="alert" className={styles.error}>{error}</p>}
        <div className={styles.group} role="group" aria-labelledby={id+'-none'}>
          <h2 id={id+'-none'}>{t.noReward}</h2>
          {option(null)}{withoutReward.map(option)}
        </div>
        {withReward.length>0 && <div className={styles.group} role="group" aria-labelledby={id+'-with'}>
          <h2 id={id+'-with'}>{t.withReward}</h2>
          {withReward.map(option)}
        </div>}
      </fieldset>}
      {stage==='review' && <>
        {recap}
        <p className={styles.note}>{t.boundaries}</p>
        <button type="button" className={styles.edit} disabled={busy} onClick={goChoose}>{t.edit}</button>
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </>}
      {stage==='done' && <>
        <p className={styles.done}><Check aria-hidden size={19} />{t.nothingCharged}</p>
        {recap}
        <p className={styles.note}>{t.noAfter}</p>
        {fixedStripeTestHref && <details className={styles.separateTest}>
          <summary>{t.stripeTest}</summary>
          <FixedStripeTestOption href={fixedStripeTestHref} locale={language} />
        </details>}
      </>}
    </div>
    <footer ref={foot} className={styles.foot}>
      {stage==='choose' && <p role="status" className={styles.selection}>
        {amountText ? <><strong>{amountText}</strong>{' · '+(reward ?? t.noReward)}</> : selected==='free'
          ? t.missingAmount+' · '+t.noReward : t.empty}
      </p>}
      {stage==='done' ? leave(t.back,styles.primary) : <button type="button" className={styles.primary}
        data-mtc-checkout-primary disabled={busy} onClick={event => { if(event.detail<=1) void next() }}>
        {stage==='choose'?t.continue:busy?t.checking:t.finish}
      </button>}
    </footer>
  </section>
}
