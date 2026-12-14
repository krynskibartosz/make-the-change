import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  LEARNING_DOMAIN_LABELS,
  LearningCourseCard,
  LearningPlayButton,
  LearningScreenIntro,
} from '@/app/[locale]/(tabs)/learn/_features/learning-cards'
import { getLearningCourseById } from '@/lib/learning/catalog'
import { getRecommendedAfterCourses } from '@/lib/learning/selectors'

type LearningCourseDetailPageProps = {
  params: Promise<{
    courseId: string
    locale: string
  }>
}

export async function generateMetadata({
  params,
}: LearningCourseDetailPageProps): Promise<Metadata> {
  const { courseId } = await params
  const course = getLearningCourseById(courseId)

  return {
    title: course
      ? `${course.title} | Apprendre | Make the Change`
      : 'Cours non trouvé | Make the Change',
  }
}

export default async function LearningCourseDetailPage({ params }: LearningCourseDetailPageProps) {
  const { courseId } = await params
  const course = getLearningCourseById(courseId)

  if (!course) {
    notFound()
  }

  const recommendedAfterCourses = getRecommendedAfterCourses(course)

  return (
    <main className="min-h-[100dvh] bg-[#0B0F15] text-white">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.75rem,env(safe-area-inset-top))]">
        <LearningScreenIntro eyebrow={LEARNING_DOMAIN_LABELS[course.domain]} title={course.title}>
          {course.subtitle}
        </LearningScreenIntro>

        <section className="rounded-[1.45rem] border border-white/8 bg-white/[0.025] p-5">
          <div className="flex flex-wrap gap-2 text-[11px] font-black uppercase tracking-[0.14em] text-white/35">
            <span>{course.theme}</span>
            <span>·</span>
            <span>{course.durationMinutes} min</span>
            <span>·</span>
            <span>
              {course.level === 'base'
                ? 'Base'
                : course.level === 'intermediaire'
                  ? 'Intermédiaire'
                  : 'Avancé'}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <LearningPlayButton course={course} returnTo={`/learn/courses/${course.id}`} />
          </div>
        </section>

        {recommendedAfterCourses.length > 0 && (
          <section>
            <h2 className="mb-3 px-1 text-[18px] font-black text-white">Recommandé après</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {recommendedAfterCourses.map((entry) => (
                <LearningCourseCard key={entry.id} course={entry} compact />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="rounded-[1.25rem] border border-white/8 bg-white/[0.025] p-4">
            <h2 className="text-[16px] font-black text-white">Tags & contextes</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {[course.subject, ...course.tags.slice(0, 8)].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white/48"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
