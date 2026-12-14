import { LisiaroBrand } from '@/components/lisiaro/brand'
import { ArrowDown, ArrowRight, BookOpen, FlaskConical, GraduationCap, Route } from 'lucide-react'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import { getLearningCourseById } from '@/lib/learning/catalog'
import { getAtlasIslandViews } from '@/lib/learning/selectors'
import { LearnAtlasPreview } from './learn-atlas-preview'
import { LearningPlayButton, learningInteractiveClassName } from './learning-cards'

const ENTRY_LINKS = [
  {
    href: '/academy',
    title: 'Academy',
    description: 'Avance au fil des chapitres, avec des exercices et une progression par niveaux.',
    icon: GraduationCap,
  },
  {
    href: '/learn/parcours',
    title: 'Parcours guidés',
    description: 'Suis une suite de leçons pour comprendre un sujet étape par étape.',
    icon: Route,
  },
  {
    href: '/learn/courses',
    title: 'Tous les cours',
    description: 'Choisis une leçon par thème, niveau ou durée.',
    icon: BookOpen,
  },
] as const

const LAB_LINKS = [
  {
    href: '/lab/atlas-prototype',
    title: 'Atlas immersif',
    version: 'Prototype Voronoï',
    description: 'Teste une carte de territoires irréguliers qui se dévoilent niveau par niveau.',
  },
  {
    href: '/kinnu-v2',
    title: 'Carte hexagonale',
    version: 'Kinnu V2',
    description: 'Choisis un sujet sur la carte, puis ouvre la leçon Academy associée.',
  },
  {
    href: '/kinnu',
    title: 'La Toile',
    version: 'Kinnu V1',
    description: 'Explore un écosystème de façon non linéaire et relie ses notions de proche en proche.',
  },
  {
    href: '/ecosysteme/lab/interactions',
    title: 'Microscope des liens',
    version: 'Prototype réseau',
    description: 'Observe les relations entre espèces plutôt que de partir d’un chapitre ou d’un territoire.',
  },
] as const

export function LearnTab({ branded = false }: { branded?: boolean }) {
  const atlasIslands = getAtlasIslandViews()
  const starterCourse = getLearningCourseById('academy-le-pouvoir-du-soleil')

  const firstLesson = starterCourse && (
    <section aria-labelledby="learn-first-lesson" className={branded ? "lisiaro-atlas-lesson" : "border-t border-white/10 pt-5"}>
            <p className="text-xs font-semibold tracking-widest text-teal-200/80">
              Pour commencer · {starterCourse.durationMinutes} min
            </p>
            <h2 id="learn-first-lesson" className="mt-2 text-2xl font-black tracking-tight text-white">
              {starterCourse.title}
            </h2>
            <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-white/65">
              {starterCourse.subtitle}
            </p>
            <aside aria-label="Le conseil de Melli" className="mt-4 flex max-w-lg items-center gap-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-full bg-teal-200/10">
                {branded ? (
                  <LisiaroBrand surface="learn" variant="mark" className="absolute inset-3 size-8" decorative />
                ) : <Image
                  src="/images/mascots/melli.png"
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover object-center"
                />}
              </span>
              <p className="text-sm leading-relaxed text-white/75">
                <span className="block font-semibold text-teal-200">Melli · Ton guide</span>
                Tu hésites ? Commence par le Soleil pour comprendre comment l’énergie circule dans
                le vivant.
              </p>
            </aside>
            <div className={branded ? "mt-4 lisiaro-atlas-start" : "mt-4"}>
              <LearningPlayButton course={starterCourse} returnTo="/learn" label="Commencer la leçon" />
            </div>
          </section>
  )

  return (
    <main data-lz-learn className="relative isolate w-full overflow-x-hidden pb-12 pt-[max(2rem,env(safe-area-inset-top))]">
      <div
        data-lz-learn-wash
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[linear-gradient(180deg,rgba(22,68,62,0.25),rgba(11,15,21,0))]"
      />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 sm:px-7 md:gap-10">
        {branded ? (
          <header className="lisiaro-atlas-hero">
            <LisiaroBrand surface="learn" className="lisiaro-atlas-lockup" decorative />
            <h1 className="sr-only">Lisiaro Atlas</h1>
            <p className="lisiaro-atlas-heading">Le vivant, de proche en proche.</p>
            <p className="lisiaro-atlas-deck">Comprends comment les espèces, leurs milieux et l’énergie se relient. Une première leçon suffit pour commencer.</p>
            <a href="#learn-first-lesson" className="lisiaro-atlas-secondary">Découvrir la première leçon <ArrowDown size={16} aria-hidden /></a>
          </header>
        ) : <header className="pt-3 sm:pt-8">
          <p className="text-xs font-semibold tracking-widest text-teal-200/80">Découvrir le vivant</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">
            Make the Change Learn
          </h1>
          <p className="mt-3 max-w-[44ch] text-base leading-relaxed text-white/75">
            Explore la biodiversité, des espèces qui nous entourent aux liens qui font vivre les
            écosystèmes. Commence où ta curiosité t’emmène.
          </p>
          <a
            href="#learn-lab"
            className={`mt-3 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-teal-200 underline decoration-teal-200/40 underline-offset-4 ${learningInteractiveClassName}`}
          >
            Comparer les façons d’explorer <ArrowDown className="size-4" aria-hidden="true" />
          </a>
        </header>}

        {branded && firstLesson}

        <LearnAtlasPreview islands={atlasIslands} />

        <nav aria-label="Autres façons d’apprendre" className="grid gap-3 sm:grid-cols-3">
          {ENTRY_LINKS.map(({ href, title, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`group flex min-h-24 items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 hover:border-teal-200/30 active:bg-white/[0.07] ${learningInteractiveClassName}`}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-200/10 text-teal-200">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-white">{title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-white/65">{description}</span>
              </span>
              <ArrowRight className="mt-1 size-4 shrink-0 text-teal-200" aria-hidden="true" />
            </Link>
          ))}
        </nav>

        {!branded && firstLesson}

        <section
          id="learn-lab"
          aria-labelledby="learn-lab-title"
          className="scroll-mt-6 border-t border-white/10 pt-5"
        >
          <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-amber-200/80">
            <FlaskConical className="size-4" aria-hidden="true" /> Versions à comparer
          </p>
          <h2 id="learn-lab-title" className="mt-2 text-2xl font-black tracking-tight text-white">
            Laboratoire
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-white/65">
            L’Atlas du vivant, plus haut, sert de repère. Ici, essaie les autres cartes et façons de
            naviguer. Certaines sont encore en chantier.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {LAB_LINKS.map(({ href, title, version, description }) => (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  className={`flex h-full items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 hover:border-amber-200/30 active:bg-white/[0.07] ${learningInteractiveClassName}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-amber-200/80">{version}</span>
                    <span className="mt-1 block font-bold text-white">{title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-white/65">{description}</span>
                  </span>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-amber-200" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
