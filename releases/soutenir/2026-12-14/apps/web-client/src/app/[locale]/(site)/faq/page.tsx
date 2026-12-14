import { ArrowUpRight, Plus } from 'lucide-react'
import { EditorialFooter, EditorialMast } from '@/app/[locale]/_components/editorial-desktop'
import { Link } from '@/i18n/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { isMockDataSource } from '@/lib/mock/data-source'
import { demoFaq } from '../_features/demo-faq'
import { FaqAccordion } from './_features/faq-accordion'
import { FaqShell } from './_features/faq-shell'
import { buildFaqViewModel } from './_features/faq.view-model'

const editorialFaq = {
  fr: { questions: 'Toutes les questions', intro: 'Comprendre le soutien, suivre un projet et explorer les espèces dans le BioDex.', contact: 'Une autre question ?', detail: 'Écrivez-nous si vous ne trouvez pas votre réponse.', write: 'Nous écrire' },
  en: { questions: 'All questions', intro: 'Understand how support works, follow a project and explore species in BioDex.', contact: 'Still have a question?', detail: 'Email us if you can’t find what you’re looking for.', write: 'Email us' },
  nl: { questions: 'Alle vragen', intro: 'Ontdek hoe steun werkt, volg een project en verken soorten in de BioDex.', contact: 'Nog een vraag?', detail: 'Mail ons als u het antwoord niet vindt.', write: 'Mail ons' },
} as const

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'marketing_pages.faq.meta' })

  return {
    title: t('title'),
    description: t('description'),
  }
}

export default async function FaqPage() {
  const t = await getTranslations('marketing_pages.faq')
  const viewModel = await buildFaqViewModel(t)
  const locale = await getLocale()
  const items = isMockDataSource ? demoFaq(locale) : viewModel.items
  const copy = editorialFaq[locale === 'nl' || locale === 'en' ? locale : 'fr']

  return (
    <>
      {process.env.MTC_LISIARO_PREVIEW === '1' ? (
        <div data-lisiaro-editorial-only="" data-lisiaro-editorial="faq">
          <EditorialMast active="faq" locale={locale} />
          <div className="lz-editorial-wrap lz-faq-editorial">
            <section aria-labelledby="faq-editorial-title">
              <p className="lz-editorial-kicker">{viewModel.badge}</p>
              <h1 className="lz-editorial-title" id="faq-editorial-title">{viewModel.title}</h1>
              <p className="lz-editorial-lead">{copy.intro}</p>
              <aside className="lz-faq-contact">
                <h2>{copy.contact}</h2>
                <p>{copy.detail}</p>
                <Link href="/contact" className="lz-editorial-inline">{copy.write}<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </aside>
            </section>
            <section aria-labelledby="faq-editorial-questions">
              <h2 className="lz-editorial-kicker" id="faq-editorial-questions">{copy.questions}</h2>
              <ul className="lz-faq-questions">
                {items.map(item => (
                  <li key={item.id}>
                    <details>
                      <summary>
                        <span><small>{item.category}</small><strong>{item.q}</strong></span>
                        <Plus size={21} aria-hidden="true" />
                      </summary>
                      <p>{item.a}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <EditorialFooter locale={locale} current="faq" />
        </div>
      ) : null}
      <div data-lisiaro-editorial-mobile={process.env.MTC_LISIARO_PREVIEW === '1' ? '' : undefined}>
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
      </div>
    </>
  )
}
