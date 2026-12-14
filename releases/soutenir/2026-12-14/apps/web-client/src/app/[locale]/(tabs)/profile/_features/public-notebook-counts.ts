import 'server-only'
import { getProjects } from '@/app/[locale]/(tabs)/projects/_features/get-projects'
import { getAdvantagesData } from '@/app/[locale]/(tabs)/advantages/_features/advantages-data'
import { getSpeciesContextList } from '@/lib/api/species-context.service'

export type PublicNotebookCounts = { projects?:number; species?:number; offers?:number }
export async function getPublicNotebookCounts(): Promise<PublicNotebookCounts> {
  const [projects, species, benefits] = await Promise.allSettled([
    getProjects(),getSpeciesContextList(),getAdvantagesData(),
  ])
  return {
    ...(projects.status==='fulfilled' && projects.value.length>0 ? { projects:new Set(projects.value.flatMap(p=>p.slug ? [p.slug] : [])).size } : {}),
    ...(species.status==='fulfilled' && species.value.length>0 ? { species:new Set(species.value.flatMap(s=>s.id ? [s.id] : [])).size } : {}),
    ...(benefits.status==='fulfilled' && benefits.value.availableAdvantages.length>0 ? { offers:new Set(benefits.value.availableAdvantages.flatMap(o=>o.status==='available' ? [o.id] : [])).size } : {}),
  }
}
