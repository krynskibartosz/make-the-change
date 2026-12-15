import { ArrowLeft } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import '@/styles/soutenir-commerce-chrome.css'

const destinations = { shop: '/products', cart: '/products/cart', info: '/products/checkout/infos' } as const
const labels = {
  fr: { shop:'Retour à la boutique', cart:'Retour au panier', info:'Retour aux informations', brand:'Boutique partenaire', mode:'Mode simulation', step:(n:number,t:number)=>`Étape ${n} sur ${t}` },
  en: { shop:'Back to the shop', cart:'Back to cart', info:'Back to your details', brand:'Partner shop', mode:'Simulation mode', step:(n:number,t:number)=>`Step ${n} of ${t}` },
  nl: { shop:'Terug naar de winkel', cart:'Terug naar de winkelwagen', info:'Terug naar je gegevens', brand:'Partnerwinkel', mode:'Simulatiemodus', step:(n:number,t:number)=>`Stap ${n} van ${t}` },
} as const
const copy = (locale: string) => locale === 'en' ? labels.en : locale === 'nl' ? labels.nl : labels.fr
type Stage = 'cart' | 'info' | 'review' | 'done'

export function CommerceFlowHeader({ locale, stage, back }: { locale: string; stage: Stage; back: keyof typeof destinations }) {
  const t = copy(locale)
  return (
    <header data-lz-commerce-chrome={stage}>
      <div data-lz-commerce-rail>
        <Link href={destinations[back]}><ArrowLeft size={17} aria-hidden="true" />{t[back]}</Link>
        <span><img src="/brand/lisiaro-support.svg" alt="" width={18} height={18} />{t.brand}</span>
      </div>
    </header>
  )
}

export function CommerceFlowContext({ locale, current, total }: { locale: string; current?: number; total?: number }) {
  const t = copy(locale)
  return (
    <div data-lz-commerce-context>
      <span data-lz-commerce-mode>{t.mode}</span>
      {current !== undefined && total !== undefined && <span data-lz-commerce-progress>
        <span data-lz-commerce-marks aria-hidden="true">
          {Array.from({ length: total }, (_, index) => <i key={index} data-current={index < current ? '' : undefined} />)}
        </span>
        {t.step(current, total)}
      </span>}
    </div>
  )
}
