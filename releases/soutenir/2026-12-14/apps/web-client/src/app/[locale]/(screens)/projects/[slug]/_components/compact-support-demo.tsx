'use client'

import { SupportRewardVisual } from '@/components/lisiaro/support-reward-visual'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowRight, Info } from 'lucide-react'
import { useLocale } from 'next-intl'
import { support } from '@make-the-change/core'
import type { SupportRewardTier } from '@/types/project'
import { useStripeSandboxCheckout } from '@/lib/lisiaro/stripe-sandbox-client'
import { verifySupportWindow } from '@/app/[locale]/(screens)/projects/_actions/verify-support-window'
import styles from './compact-support-demo.module.css'
import { FixedStripeTestOption } from './fixed-stripe-test-option'
import { MobileProducerSupportView } from './mobile-producer-support-view'
import { parseProducerSupportAmount } from '../_utils/producer-support-amount'
import { producerSupportTierCopy } from '../_utils/producer-support-copy'

const strings = {
  fr: {
    simulation:'Simulation', choose:'Choix', review:'Récapitulatif', completed:'étape terminée',
    title:'Choisir un soutien', intro:'Choisissez un montant libre ou une option proposée par le projet.',
    free:'Montant libre', freeNote:'Vous choisissez le montant.', onChoice:'Au choix', choices:'Options de soutien',
    none:'Sans contrepartie', item:'Contrepartie physique', experience:'Expérience sans colis',
    amount:'Votre montant', range:(l:number,h:number)=>'En euros entiers, entre '+l+' € et '+h+' €.',
    include:'Inclure la contrepartie dans l’essai', unchanged:'Le montant simulé reste inchangé.', noContact:'Aucune adresse, aucun e-mail et aucune carte ne sont demandés.',
    noPay:'Aucun paiement ni envoi.', noSelection:'Le montant et la contrepartie dépendent de votre choix.',
    recap:'Vérifier le soutien', recapIntro:'Vérifiez le montant et la contrepartie avant de terminer.',
    option:'Option de soutien', reward:'Contrepartie simulée', noReward:'Aucune', demoTotal:'Montant simulé',
    details:'Ce que montre la simulation', detail:'Le montant illustre votre choix. Cet essai ne mesure aucun impact et ne confirme pas une somme versée au partenaire.',
    continue:'Voir le récapitulatif', back:'Modifier le montant ou la contrepartie', removed:'non incluse', included:'incluse dans l’essai', noReservation:'Aucune réservation réelle.', submit:'Terminer la simulation', pending:'Vérification…',
    done:'Simulation terminée', doneIntro:(n:string)=>'Vous avez testé un soutien de '+n+'. Rien n’a été débité.',
    noAfter:'Aucun article n’est expédié, aucun e-mail n’est envoyé et aucun avantage n’est activé.', projectBack:'Retour au projet',
    selectError:'Choisissez une option de soutien.', amountError:'Indiquez un montant valide en euros entiers.', closed:'Ce projet n’accepte plus de soutiens.', unavailable:'Impossible de vérifier le projet. Réessayez si vous le souhaitez.',
  },
  en: {
    simulation:'Simulation', choose:'Choose', review:'Review', completed:'step complete',
    title:'Choose your support', intro:'Choose your own amount or select an option from the project.',
    free:'Custom amount', freeNote:'Choose your amount.', onChoice:'Your choice', choices:'Support options',
    none:'No reward', item:'Physical reward', experience:'Experience, no shipment',
    amount:'Your amount', range:(l:number,h:number)=>'Enter '+l+'–'+h+' euros without decimals.',
    include:'Include the reward in the trial', unchanged:'The simulated amount stays the same.', noContact:'No address, email or card is needed.',
    noPay:'No payment or shipment.', noSelection:'Your choice determines the amount and any reward.',
    recap:'Review your support', recapIntro:'Check the amount and any reward before finishing.',
    option:'Support option', reward:'Simulated reward', noReward:'None', demoTotal:'Simulated amount',
    details:'What this simulation shows', detail:'This amount illustrates your choice. It does not measure impact or confirm a transfer to the partner.',
    continue:'Review selection', back:'Edit amount or reward', removed:'not included', included:'included in the trial', noReservation:'No real booking is made.', submit:'Finish simulation', pending:'Checking…',
    done:'Simulation complete', doneIntro:(n:string)=>'You tried giving '+n+'. You were not charged.',
    noAfter:'No items were shipped, no emails sent and no benefits activated.', projectBack:'Back to project',
    selectError:'Choose a support option.', amountError:'Enter a valid whole amount in euros.', closed:'This project no longer accepts support.', unavailable:'We could not check the project. You can try again.',
  },
  nl: {
    simulation:'Simulatie', choose:'Kiezen', review:'Overzicht', completed:'stap voltooid',
    title:'Kies je steun', intro:'Kies zelf een bedrag of selecteer een optie van het project.',
    free:'Vrij bedrag', freeNote:'Kies zelf het bedrag.', onChoice:'Naar keuze', choices:'Steunopties',
    none:'Geen tegenprestatie', item:'Fysieke tegenprestatie', experience:'Ervaring zonder verzending',
    amount:'Jouw bedrag', range:(l:number,h:number)=>'Vul '+l+' tot '+h+' euro in, zonder decimalen.',
    include:'Neem de tegenprestatie op in de proef', unchanged:'Het gesimuleerde bedrag blijft hetzelfde.', noContact:'Geen adres, e-mailadres of kaart nodig.',
    noPay:'Geen betaling of verzending.', noSelection:'Je keuze bepaalt het bedrag en een eventuele tegenprestatie.',
    recap:'Controleer je steun', recapIntro:'Controleer het bedrag en de tegenprestatie voordat je afrondt.',
    option:'Steunoptie', reward:'Gesimuleerde tegenprestatie', noReward:'Geen', demoTotal:'Gesimuleerd bedrag',
    details:'Wat deze simulatie toont', detail:'Dit bedrag illustreert je keuze. Het is geen effectmeting of betaling aan de partner.',
    continue:'Bekijk het overzicht', back:'Wijzig het bedrag of de tegenprestatie', removed:'niet inbegrepen', included:'inbegrepen in de proef', noReservation:'Er wordt niet echt gereserveerd.', submit:'Simulatie afronden', pending:'Controleren…',
    done:'Simulatie voltooid', doneIntro:(n:string)=>'Je testte '+n+' steun. Er is niets afgeschreven.',
    noAfter:'Geen artikel verzonden, geen e-mail verstuurd en geen voordeel geactiveerd.', projectBack:'Terug naar het project',
    selectError:'Kies een steunoptie.', amountError:'Vul een geldig heel bedrag in euro in.', closed:'Dit project aanvaardt geen steun meer.', unavailable:'We konden het project niet controleren. Probeer het opnieuw.',
  },
} as const

const stableTiers: SupportRewardTier[] = []

export function CompactSupportDemo({ project, initialTierId, initialAmount, onClose, headingRef, fixedStripeTestHref, mobilePresentation }: {
  project: { slug: string; name: string; type: Parameters<typeof support.getSupportRules>[0]; coverImage?: string | null; supportRewardTiers?: SupportRewardTier[] | null }
  initialTierId?: string
  initialAmount?: number
  onClose: () => void
  headingRef?: RefObject<HTMLHeadingElement | null>
  fixedStripeTestHref?: string
  mobilePresentation?: 'page' | 'modal'
}) {
  const language = useLocale()
  const stripe = useStripeSandboxCheckout()
  const t = strings[language === 'en' || language === 'nl' ? language : 'fr']
  const money = new Intl.NumberFormat(language, { style:'currency',currency:'EUR',maximumFractionDigits:0 })
  const tiers = (project.supportRewardTiers ?? stableTiers).filter(x=>Number.isSafeInteger(x.amount)&&x.amount>0)
  const rules = support.getSupportRules(project.type)
  const min = rules?.min_amount ?? 1
  const max = rules?.max_amount ?? 200
  const [selected, setSelected] = useState(initialTierId && tiers.some(x=>x.id===initialTierId) ? initialTierId : initialAmount ? 'free' : '')
  const [draft, setDraft] = useState(initialAmount ? String(initialAmount) : '')
  const [rewardChoice, setRewardChoice] = useState<Partial<Record<string, boolean>>>({})
  const [stage, setStage] = useState<'choose'|'review'|'done'>('choose')
  const [error,setError] = useState('')
  const [pending,setPending] = useState(false)
  const localTitleRef = useRef<HTMLHeadingElement>(null)
  const titleRef = headingRef ?? localTitleRef
  const scrollRef = useRef<HTMLDivElement>(null)
  const freeRef = useRef<HTMLInputElement>(null)
  const optionsRef = useRef<HTMLFieldSetElement>(null)
  const lock = useRef(false)
  const tier = tiers.find(x=>x.id===selected)
  const amount = tier?.amount ?? (selected === 'free' ? parseProducerSupportAmount(draft, min, max) : null)
  const tierCopy = tier ? producerSupportTierCopy(tier, language) : null
  const hasReward = Boolean(tier?.rewardLabel)
  const keep = tier ? (rewardChoice[tier.id] ?? true) : true
  const rewardName = tierCopy?.rewardLabel
  const experience = tier?.rewardType === 'experience' || tier?.rewardType === 'digital'
  useEffect(()=>{
    // Leave initial autofocus to the enclosing dialog; subsequent steps
    // announce their heading and start the single inner scroller at the top.
    if(mobilePresentation) return
    if(scrollRef.current) scrollRef.current.scrollTop=0
    if(stage!=='choose') titleRef.current?.focus({ preventScroll:true })
  },[stage,titleRef,mobilePresentation])
  useEffect(()=>{
    // The compact body is loaded lazily; Base UI may already have focused
    // Close. Move to the heading only if the visitor has not focused a choice.
    if(mobilePresentation) return
    const request = requestAnimationFrame(() => {
      const title = titleRef.current
      const dialog = title?.closest('[role="dialog"]')
      const active = document.activeElement
      const close = dialog?.querySelector('button[aria-label]')
      if (title && dialog && (!active || active === document.body || active === close || active === dialog)) {
        title.focus({ preventScroll: true })
      }
    })
    return ()=>cancelAnimationFrame(request)
  },[headingRef,titleRef,mobilePresentation])
  const select = (value:string) => { setSelected(value);setError('') }
  const goChoose = () => { setStage('choose');setError('');requestAnimationFrame(()=>titleRef.current?.focus({preventScroll:true})) }
  const next = async () => {
    if(stage==='done'){onClose();return}
    if(stage==='choose'){
      if(!selected){setError(t.selectError);optionsRef.current?.querySelector('input')?.focus();return}
      if(amount===null){setError(t.amountError+' '+t.range(min,max));freeRef.current?.focus();return}
      setError('');setStage('review');return
    }
    if(lock.current || stripe.pending || amount===null)return
    lock.current=true;setPending(true);setError('')
    try {
      if (stripe.enabled) {
        await stripe.open({
          kind: 'producer',
          slug: project.slug,
          amountCents: amount * 100,
          ...(tier ? { selectionId: tier.id } : {}),
        })
        return
      }
      const state=await verifySupportWindow(project.slug)
      if(state==='open')setStage('done')
      else setError(state==='closed'?t.closed:t.unavailable)
    } catch {setError(t.unavailable)}
    finally {lock.current=false;setPending(false)}
  }
  const complete = stage==='done'
  const submitting = pending || stripe.pending
  const display = amount===null ? '' : money.format(amount)
  if (mobilePresentation && !stripe.enabled) {
    return <MobileProducerSupportView
      presentation={mobilePresentation} name={project.name} slug={project.slug} locale={language}
      tiers={tiers} stage={stage} selected={selected} draft={draft} amount={amount} min={min} max={max}
      keep={keep} error={error} busy={submitting} fixedStripeTestHref={fixedStripeTestHref}
      titleRef={titleRef} freeRef={freeRef} optionsRef={optionsRef}
      select={select} changeAmount={value=>{setDraft(value);setError('')}}
      changeReward={include=>{if(tier)setRewardChoice(prev=>({...prev,[tier.id]:include}))}}
      format={value=>money.format(value)} goChoose={goChoose} next={next} onClose={onClose}
    />
  }
  return <div className={styles.frame} data-lz-compact-support data-mtc-checkout="support" data-mtc-checkout-demo="" data-mtc-checkout-stage={stage==='choose'?'impact':stage==='review'?'payment':'success'}>
    <header className={styles.head}>
      <div className={styles.context}><span>{t.simulation}</span><p>{project.name}</p></div>
      <ol className={styles.steps} aria-label={t.simulation}>
        <li aria-current={stage==='choose'?'step':undefined}><b aria-hidden>{stage==='choose'?'1':'✓'}</b>{t.choose}{stage!=='choose'&&<small className="sr-only"> : {t.completed}</small>}</li>
        <li aria-current={stage==='review'?'step':undefined}><b aria-hidden>{complete?'✓':'2'}</b>{t.review}{complete&&<small className="sr-only"> : {t.completed}</small>}</li>
      </ol>
    </header>
    <div className={styles.scroll} ref={scrollRef}>
      <h2 tabIndex={-1} ref={titleRef}>{stage==='choose'?t.title:stage==='review'?t.recap:t.done}</h2>
      <p className={styles.intro}>{stage==='choose'?t.intro:stage==='review'?t.recapIntro:t.doneIntro(display)}</p>
      {stage==='choose' && <div className={styles.grid}>
        <fieldset ref={optionsRef} className={styles.options} aria-describedby={error&&!selected?'compact-support-error':undefined}>
          <legend className="sr-only">{t.choices}</legend>
          <label className={styles.option}>
            <input type="radio" name="compact-support-tier" value="free" checked={selected==='free'} onChange={()=>select('free')} />
            <span className={styles.label}><span><strong>{t.free}</strong><small>{t.freeNote}</small></span></span><strong>{t.onChoice}</strong>
          </label>
          {tiers.map(item=><label key={item.id} className={styles.option}>
            <input type="radio" name="compact-support-tier" value={item.id} checked={selected===item.id} onChange={()=>select(item.id)} />
            <span className={styles.label}><SupportRewardVisual reward={item} slug={project.slug} locale={language} /><span><strong>{producerSupportTierCopy(item, language).title}</strong><small>{item.rewardType==='physical'?t.item:item.rewardType==='experience'||item.rewardType==='digital'?t.experience:t.none}</small></span></span>
            <strong>{money.format(item.amount)}</strong>
          </label>)}
          {!selected&&error&&<p id="compact-support-error" role="alert" className={styles.error}>{error}</p>}
        </fieldset>
        <aside className={styles.side}>
          {selected==='free' ? <>
            <label htmlFor="compact-support-amount"><strong>{t.amount}</strong></label>
            <p id="compact-support-hint">{t.range(min,max)}</p>
            <div className={styles.input}><input id="compact-support-amount" ref={freeRef} data-mtc-amount value={draft} inputMode="numeric" autoComplete="off"
              aria-invalid={Boolean(error)} aria-describedby="compact-support-hint compact-support-amount-error" onChange={e=>{setDraft(e.target.value);setError('')}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void next()}}}/><span aria-hidden>€</span></div>
            <div className={styles.presets}>{[50,75,100,150].filter(n=>n>=min&&n<=max).slice(0,3).map(n=><button key={n} type="button" aria-pressed={amount===n} onClick={()=>{setDraft(String(n));setError('')}}>{money.format(n)}</button>)}</div>
            <p id="compact-support-amount-error" role="alert" className={styles.error}>{error}</p>
          </> : tier ? <>
            {hasReward && keep && (
              <span className={styles.selectedVisual}>
                <SupportRewardVisual reward={tier} slug={project.slug} locale={language} variant="detail" />
              </span>
            )}
            <h3>{hasReward ? rewardName : t.none}</h3>
            {hasReward && <><label className={styles.keep}><input type="checkbox" checked={keep} onChange={e=>{ const include = e.currentTarget.checked; setRewardChoice(prev => ({ ...prev, [tier.id]: include })) }}/>{t.include}</label><p>{t.unchanged}</p></>}
          </> : <p>{t.noSelection}</p>}
        </aside>
      </div>}
      {stage==='review' && <>
        <div className={styles.grid}>
          <dl className={styles.recap}>
            <div><dt>{t.option}</dt><dd>{tierCopy?.title ?? t.free}</dd></div>
            <div><dt>{t.reward}</dt><dd><SupportRewardVisual reward={tier} slug={project.slug} locale={language} included={hasReward && keep} />
              {hasReward ? <span>{rewardName} · {keep ? t.included : t.removed}{experience && keep ? <small className={styles.rewardNote}>{t.experience} · {t.noReservation}</small> : null}</span> : t.noReward}
            </dd></div>
          </dl>
          <div className={styles.side}>
            <dl className={styles.reviewTotal}><dt>{t.demoTotal}</dt><dd>{display}</dd></dl>
            <div className={styles.assurance}>
              <Info size={16} aria-hidden="true" />
              {stripe.enabled ? <p>{stripe.notice}</p> : <div><strong>{t.noPay}</strong><p>{t.noContact}</p></div>}
            </div>
          </div>
        </div>
        {!stripe.enabled && <FixedStripeTestOption href={fixedStripeTestHref} locale={language} />}
        <button className={styles.secondary + " " + styles.edit} type="button" onClick={goChoose} disabled={submitting}>{t.back}</button>
      </>}
      {complete && <div className={styles.result}>
        <SupportRewardVisual reward={tier} slug={project.slug} locale={language} included={hasReward && keep} />
        <div>
          {hasReward && keep && <p className={styles.resultName}>{rewardName}</p>}
          <p>{experience && keep ? t.noReservation + ' ' : ''}{t.noAfter}</p>
        </div>
      </div>}
    </div>
    <footer className={styles.foot}>
      {!complete && <p className={styles.footNote}><Info size={16} aria-hidden="true" />{t.noPay}</p>}
      {stage==='review' && (error || (stripe.enabled && stripe.error)) && <p role="alert" className={styles.error}>{error || stripe.error}</p>}
      <div className={styles.actions}>
        <button data-mtc-checkout-primary className={styles.primary} type="button" disabled={submitting} onClick={e=>{if(e.detail<=1)void next()}}>
          {stage==='choose'?t.continue:stage==='review'?(submitting?t.pending:stripe.enabled ? stripe.label : t.submit):t.projectBack}
          {stage!=='review'&&<ArrowRight size={16} aria-hidden/>}
        </button>
      </div>
    </footer>
  </div>
}
