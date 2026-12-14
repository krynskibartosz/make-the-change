'use client'

import { motion } from 'framer-motion'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { useLocale } from 'next-intl'
import { LisiaroBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'

const desktopCopy = {
  fr: { head: 'Le vivant, sur le terrain.', intro: 'Découvrez où les équipes agissent, ce que votre soutien pourrait financer et les nouvelles que vous pourrez consulter.', action: 'Voir les projets', back: 'Revenir à l’accueil', label: 'Soutenir le vivant' },
  en: { head: 'Life, on the ground.', intro: 'See where teams work, what your support could fund, and the updates you can follow.', action: 'Explore projects', back: 'Back to home', label: 'Support biodiversity' },
  nl: { head: 'Het leven, op het terrein.', intro: 'Ontdek waar teams werken, wat je steun zou kunnen financieren en welk nieuws je kunt volgen.', action: 'Bekijk de projecten', back: 'Terug naar start', label: 'Steun biodiversiteit' },
} as const

export function Step0Hook() {
  const locale = useLocale()
  const t = locale === 'en' || locale === 'nl' ? desktopCopy[locale] : desktopCopy.fr
  return (
    <>
      <main className="absolute inset-0 z-20 hidden overflow-auto bg-background text-foreground lg:block" data-lisiaro-desktop-entry>
        <div className="mx-auto flex min-h-full w-full max-w-[74rem] flex-col px-12 py-10 xl:px-16">
          <Link href="/accueil" className="min-h-11 w-fit rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" aria-label={t.back}>
            <LisiaroBrand surface="support" className="h-10 w-36 text-foreground" />
          </Link>
          <div className="my-auto grid grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] items-center gap-16 py-14">
            <section aria-labelledby="support-entry-title">
              <p className="mb-5 text-xs font-bold uppercase tracking-[.15em] text-muted-foreground">{t.label}</p>
              <h1 id="support-entry-title" className="text-[clamp(3.2rem,6.8vw,6.7rem)] leading-[.99] tracking-[-.045em] [font-family:Georgia,serif]">{t.head}</h1>
              <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-muted-foreground">{t.intro}</p>
              <Link href="/projects" className="mt-7 inline-flex min-h-11 items-center gap-3 rounded-sm bg-primary px-4 font-bold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                {t.action}<ArrowRight size={17} aria-hidden="true" />
              </Link>
            </section>
            <div aria-hidden="true" className="grid aspect-square place-items-center overflow-hidden rounded-sm border border-border bg-card">
              <LisiaroBrand surface="support" variant="mark" decorative className="h-44 w-44 text-primary opacity-90" />
            </div>
          </div>
        </div>
      </main>
      <div className="contents lg:hidden">
      {/* L'Image de Fond (Totalement verrouillée en arrière-plan) */}
      <img
        src="https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1000&auto=format&fit=crop"
        className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-luminosity"
        alt="Forêt"
      />

      {/* Le "Scrim" (Dégradé sombre : plus intense en bas pour lire le texte) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F15]/30 via-[#0B0F15]/70 to-[#0B0F15] opacity-95"></div>

      {/* 2. LE CONTENU (Flex-col avec espace dynamique) */}
      <div className="relative z-10 h-full w-full flex flex-col justify-end px-6 pb-8 pt-12">
        {/* Espace vide "ressort" (pousse tout le contenu vers le bas) */}
        <div className="flex-1"></div>

        {/* Le Bloc Textuel */}
        <div className="flex flex-col items-center text-center">
          {/* Badge Make the change */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A3E635" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <span className="text-[10px] font-bold text-lime-400 tracking-widest uppercase">Lisiaro</span>
          </motion.div>

          {/* Titre */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black text-white leading-[1.1] mb-4 tracking-tighter text-balance"
          >
            Soutenez la biodiversité.<br />Découvrez les projets.
          </motion.h1>

          {/* Sous-titre */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
            className="text-sm text-gray-300 font-medium leading-relaxed mb-8 max-w-sm text-pretty px-2"
          >
            Soutenez des projets producteurs, découvrez la biodiversité associée et accédez à des produits partenaires.
          </motion.p>
        </div>

        {/* Le Bouton d'Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.4 }}
        >
          <Link
            href="/projects"
            className="w-full max-w-md mx-auto h-16 shrink-0 rounded-2xl bg-lime-400 text-[#0B0F15] font-black text-lg flex items-center justify-center gap-2 group active:scale-[0.98] transition-transform shadow-[0_0_30px_rgba(132,204,22,0.2)]"
          >
            Voir les projets
            <ChevronRight size={20} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
      </div>
    </>
  )
}
