import { defaultLocale, isLocale } from '@make-the-change/core/i18n'

type AppSurface = 'support' | 'learn'

const learnRoots = new Set(['learn', 'academy'])
const learningExperiments = new Set(['kinnu', 'kinnu-v2'])

const atlasOrigin = 'https://lisiaro-atlas.vercel.app'
const legacyAtlasPath = /^\/(fr|en|nl)\/(learn(?:\/[a-z0-9][a-z0-9-]*)*|academy)\/?$/

export function getSurfaceRedirect(pathname: string, surface: AppSurface, method = 'GET'): string | null {
  // Keep old public bookmarks on the corresponding Atlas page. Only safe navigation
  // methods may cross origins; callers pass the pathname, never query or cookie data.
  if (surface === 'support' && (method === 'GET' || method === 'HEAD')) {
    const match = legacyAtlasPath.exec(pathname)
    if (match) return `${atlasOrigin}/${match[1]}/${match[2]}`
  }

  const segments = pathname.split('/').filter(Boolean)
  const locale = isLocale(segments[0] ?? '') ? segments.shift()! : defaultLocale
  const root = segments[0] ?? ''
  const isLearningRoute = learnRoots.has(root)
  const isLearningExperiment =
    learningExperiments.has(root) ||
    (root === 'lab' && segments[1] === 'atlas-prototype') ||
    (root === 'ecosysteme' && segments[1] === 'lab' && segments[2] === 'interactions')

  if (surface === 'learn' && !isLearningRoute && !isLearningExperiment) return `/${locale}/learn`
  if (surface === 'support' && (isLearningRoute || isLearningExperiment)) return `/${locale}/projects`
  if (surface === 'support' && root === 'onboarding' && /^step-[1-6]$/.test(segments[1] ?? '')) {
    return `/${locale}/projects`
  }
  // The faction prototypes stay in the repository, outside the support journey.
  if (surface === 'support' && (root === 'collectif' || root === 'impact' || root === 'ecosysteme')) {
    return `/${locale}/accueil`
  }
  return null
}
