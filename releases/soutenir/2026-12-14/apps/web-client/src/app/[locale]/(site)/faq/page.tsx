import { ArrowLeft, ArrowUpRight, Info, Mail, Minus, Plus } from 'lucide-react'
import { EditorialFooter, EditorialMast } from '@/app/[locale]/_components/editorial-desktop'
import { Link } from '@/i18n/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { isMockDataSource } from '@/lib/mock/data-source'
import { demoFaq } from '../_features/demo-faq'
import { FaqAccordion } from './_features/faq-accordion'
import { FaqShell } from './_features/faq-shell'
import { buildFaqViewModel } from './_features/faq.view-model'

import { LisiaroMarketingCompact } from '../(home)/lisiaro-marketing-compact'
import { LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import './faq-redesign.css'

const editorialFaq = {
  "fr": {
    "badge": "Centre d’aide",
    "title": "Questions fréquentes",
    "questions": "Explorer Lisiaro",
    "demoIntro": "La démo, le suivi des projets, les avantages et le BioDex : les réponses pour utiliser Lisiaro.",
    "intro": "Le suivi des projets, les avantages et le BioDex : les réponses pour utiliser Lisiaro.",
    "essential": "À savoir avant d’essayer",
    "payment": "Non. Aucun paiement, aucune commande, aucune livraison.",
    "note": "La démo vous permet d’explorer Lisiaro sans engagement.",
    "tracking": "Sur la fiche projet, retrouvez ce que le soutien pourrait financer et les nouvelles disponibles.",
    "contact": "Une autre question ?",
    "detail": "Si vous ne trouvez pas votre réponse ici, passez par la page Contact.",
    "write": "Nous contacter",
    "home": "Accueil Lisiaro",
    "privacy": "Confidentialité"
  },
  "en": {
    "badge": "Help centre",
    "title": "Frequently asked questions",
    "questions": "Explore Lisiaro",
    "demoIntro": "Find out how the demo, project updates, benefits and BioDex work in Lisiaro.",
    "intro": "Find answers about project updates, benefits and BioDex.",
    "essential": "Before you try",
    "payment": "No. No payment, no order, no delivery.",
    "note": "Use the demo to explore Lisiaro without commitment.",
    "tracking": "On the project page, you can see what support could fund and read the available updates.",
    "contact": "Still have a question?",
    "detail": "If you can’t find your answer here, visit our contact page.",
    "write": "Contact us",
    "home": "Lisiaro home",
    "privacy": "Privacy"
  },
  "nl": {
    "badge": "Helpcentrum",
    "title": "Veelgestelde vragen",
    "questions": "Ontdek Lisiaro",
    "demoIntro": "Lees hoe de demo, projectupdates, voordelen en de BioDex werken in Lisiaro.",
    "intro": "Vind antwoorden over projectupdates, voordelen en de BioDex.",
    "essential": "Goed om vooraf te weten",
    "payment": "Nee. Geen betaling, geen bestelling, geen levering.",
    "note": "Met de demo verkent u Lisiaro vrijblijvend.",
    "tracking": "Op de projectfiche ziet u wat steun zou kunnen financieren en leest u de beschikbare updates.",
    "contact": "Nog een vraag?",
    "detail": "Vindt u het antwoord hier niet? Ga naar de contactpagina.",
    "write": "Neem contact op",
    "home": "Lisiaro-startpagina",
    "privacy": "Privacy"
  }
} as const
const labels = (locale: string) => editorialFaq[locale === 'nl' || locale === 'en' ? locale : 'fr']
const useLisiaroFaq = process.env.MTC_LISIARO_PREVIEW === '1'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (useLisiaroFaq) {
    const copy = labels(locale)
    return { title: copy.title, description: isMockDataSource ? copy.demoIntro : copy.intro }
  }
  const t = await getTranslations({ locale, namespace: 'marketing_pages.faq.meta' })
  return { title: t('title'), description: t('description') }
}

export default async function FaqPage() {
  const locale = await getLocale()
  if (useLisiaroFaq) {
    const copy = labels(locale)
    const model = isMockDataSource ? undefined : await buildFaqViewModel(await getTranslations('marketing_pages.faq'))
    const items = model?.items ?? demoFaq(locale)
    const essential = isMockDataSource ? items.find(item => item.id === '01') : undefined
    return (
      <div className="lz-faq-redesign" data-lisiaro-editorial="faq">
        <EditorialMast active="faq" locale={locale} />
        <header className="lz-help-mobilebar">
          <Link className="lz-help-back" href="/" aria-label={copy.home}><ArrowLeft size={20} aria-hidden="true" /></Link>
          <Link className="lz-help-brand" href="/" aria-label={copy.home}><span aria-hidden="true"><LisiaroSupportHeaderBrand /></span></Link>
          <LisiaroMarketingCompact locale={locale} />
        </header>
        <div className="lz-help-frame">
          <section aria-labelledby="faq-title" className="lz-help-intro">
            <p className="lz-help-kicker"><span aria-hidden="true">✦</span>{copy.badge}</p>
            <h1 id="faq-title">{copy.title}</h1>
            <p className="lz-help-lead">{isMockDataSource ? copy.demoIntro : copy.intro}</p>
            <svg className="lz-help-contours" viewBox="0 0 320 210" fill="none" aria-hidden="true" focusable="false">
              <g stroke="currentColor" strokeWidth=".8" opacity=".36">
                <path d="M5 45h307M5 85h307M5 125h307M5 165h307M45 5v191M85 5v191M125 5v191M165 5v191M205 5v191M245 5v191M285 5v191" opacity=".35" />
                <path d="M159 45v110m-104-55h211" strokeDasharray="3 4" />
                {Array.from({ length: 10 }, (_, i) => <path key={i} transform={'translate(157 103) scale(' + (1 + i * .085) + ') translate(-157 -103)'} d="M90 105c-11-34 25-42 57-31 31 12 51 9 74 34 32 35-27 53-73 44-27-5-51 1-58-47Z" />)}
              </g>
              <circle cx="159" cy="100" r="3" fill="currentColor" opacity=".55" />
            </svg>
          </section>
          <div className="lz-help-content">
            {essential && (
              <section className="lz-help-essential" aria-labelledby="faq-essential">
                <p className="lz-help-kicker"><Info size={18} aria-hidden="true" />{copy.essential}</p>
                <h2 id="faq-essential">{essential.q}</h2>
                <p><strong>{copy.payment}</strong></p>
                <p className="lz-help-more">{copy.note}</p>
              </section>
            )}
            <section className="lz-help-questions" aria-labelledby="faq-questions">
              <h2 id="faq-questions">{copy.questions}</h2>
              <ul>
                {items.filter(item => item !== essential).map(item => (
                  <li key={item.id}>
                    <details>
                      <summary>
                        <span><small>{item.category}</small><strong>{item.q}</strong></span>
                        <span className="lz-help-expand" aria-hidden="true"><Plus size={19} /><Minus size={19} /></span>
                      </summary>
                      <p>{isMockDataSource && item.id === '02' ? copy.tracking : item.a}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
            <aside className="lz-help-contact" aria-labelledby="faq-contact">
              <Mail size={21} aria-hidden="true" />
              <div><h2 id="faq-contact">{copy.contact}</h2><p>{copy.detail}</p></div>
              <Link href="/contact">{copy.write}<ArrowUpRight size={17} aria-hidden="true" /></Link>
            </aside>
          </div>
        </div>
        <footer className="lz-help-mobilefooter">
          <nav aria-label={copy.badge}><Link href="/">{copy.home}</Link><Link href="/privacy">{copy.privacy}</Link></nav>
        </footer>
        <EditorialFooter locale={locale} current="faq" />
      </div>
    )
  }
  const viewModel = await buildFaqViewModel(await getTranslations('marketing_pages.faq'))
  const items = isMockDataSource ? demoFaq(locale) : viewModel.items
  return (
    <FaqShell title="FAQ"><div data-mtc-faq-body>
  {/* Halo lumineux */}
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-lime-500/5 blur-[100px] pointer-events-none z-0" aria-hidden="true" />

  {/* HERO */}
  <div data-mtc-faq-intro className="relative z-10 px-6 pt-24 pb-8 flex flex-col items-start">
    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.05] bg-white/[0.03] px-3 py-1.5">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" aria-hidden="true" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-lime-400">
        {viewModel.badge}
      </span>
    </div>

    <h1 className="mb-4 text-4xl font-bold tracking-tight text-balance text-white hyphens-none leading-[1.1]">
      {viewModel.title}
    </h1>

    <p className="text-base font-light leading-relaxed text-pretty text-gray-400">
      {viewModel.description}
    </p>
  </div>

  <FaqAccordion
    items={items}
    footerTitle={viewModel.footerTitle}
    footerDescription={viewModel.footerDescription}
    footerCta={viewModel.footerCta}
  />
    </div></FaqShell>
  )
}
