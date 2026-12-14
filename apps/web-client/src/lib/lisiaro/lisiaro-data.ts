import 'server-only'
import { cache } from 'react'
import { parsePublicProjectUpdates, type PublishedUpdate } from './public-project-updates'
import { readPublishedEditorial, type EditorialFields } from './published-editorial'
import { readCatalogueTranslations, type CatalogueTranslations } from './localized-catalogue'

type Kind = 'project' | 'product' | 'benefit' | 'species' | 'category'
export type CatalogueItem = { kind: Kind; slug: string; title: string; summary: string; imagePath: string | null; projectSlug: string | null; translations?: CatalogueTranslations; editorial?: EditorialFields }

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const IMAGE = /^\/(?:images|new-product-img-to-integrate)\/[a-zA-Z0-9_/-]+\.(?:avif|webp|jpg|jpeg|png)$/
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object'
const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.trim().length > 0 && value.length <= max
const isDay = (value: unknown) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value))
const isSlug = (value: unknown): value is string => isText(value, 120) && SLUG.test(value)
function config() {
  const url = process.env.LISIARO_SUPABASE_URL
  const key = process.env.LISIARO_SUPABASE_PUBLISHABLE_KEY
  if (process.env.LISIARO_HOSTED_DATA !== '1' || process.env.MTC_APP_SURFACE !== 'support' ||
      !url || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) ||
      !key || !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)) return null
  return { url, key }
}
export function hostedLisiaroEnabled() { return config() !== null }

async function rpc(name: string,args: Record<string, unknown>,accessToken?: string): Promise<unknown> {
  const backend = config()
  if (!backend) throw new Error('Données Lisiaro indisponibles')
  const response = await fetch(backend.url + '/rest/v1/rpc/' + name, {
    method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(2200),
    headers: { apikey: backend.key, 'content-type': 'application/json',
      ...(accessToken ? { authorization: 'Bearer ' + accessToken } : {}) },
    body: JSON.stringify(args),
  })
  if (!response.ok) throw new Error('Données Lisiaro indisponibles')
  return response.json()
}
export async function getPublishedStudioJPEG(id:string): Promise<ArrayBuffer|null>{
  if(!UUID.test(id)||!hostedLisiaroEnabled())return null
  try{
    const value=await rpc('lisiaro_studio_read_media',{p_id:id,p_public:true})
    if(typeof value!=='string'||value.length<44||value.length>1066668||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))return null
    const bytes=Buffer.from(value,'base64')
    if(bytes.length<32||bytes.length>800000||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return null
    return Uint8Array.from(bytes).buffer
  }catch{return null}
}

export async function publishedLisiaroUpdates(slug: string): Promise<PublishedUpdate[] | null> {
  if (!isSlug(slug) || !hostedLisiaroEnabled()) return []
  try {
    const value = await rpc('lisiaro_project_updates', { p_project_slug: slug })
    return parsePublicProjectUpdates(value, slug)
  } catch { return null }
}
export const publishedLisiaroCatalogue = cache(async function readCatalogue(kind: Kind): Promise<CatalogueItem[] | null> {
  if (!hostedLisiaroEnabled()) return null
  try {
    const value = await rpc('lisiaro_catalogue',{p_kind:kind})
    if (!Array.isArray(value) || value.length > 300) return null
    return value.filter((v): v is CatalogueItem => isObject(v) && v.kind === kind && isSlug(v.slug) &&
      isText(v.title,120) && isText(v.summary,2000) && (v.imagePath === null || (isText(v.imagePath,230) && IMAGE.test(v.imagePath))) &&
      (v.projectSlug === null || isSlug(v.projectSlug))).map(v => ({...v,translations:readCatalogueTranslations(v.translations),editorial:readPublishedEditorial(kind,v.editorial)}))
  } catch { return null }
})
export async function recordHostedLisiaroSimulation(slug: string, requestId: string, amountCents: number, accessToken: string) {
  if (!isSlug(slug) || !UUID.test(requestId) || !Number.isSafeInteger(amountCents) || amountCents<100 || amountCents>1000000)
    return false
  try {
    const value = await rpc('lisiaro_simulate_support',{p_project_slug:slug,p_request_id:requestId,p_amount_cents:amountCents},accessToken)
    return isObject(value) && value.requestId===requestId && value.simulated===true && value.charged===false
  } catch { return false }
}

export const publishedLisiaroItem = cache(async function readItem(kind: Kind, slug: string): Promise<CatalogueItem | null> {
  if (!isSlug(slug) || !hostedLisiaroEnabled()) return null
  try {
    const v = await rpc('lisiaro_catalogue_item',{p_kind:kind,p_slug:slug})
    if (!isObject(v) || v.kind!==kind || v.slug!==slug || !isText(v.title,120) || !isText(v.summary,2000) ||
        !(v.imagePath===null || (isText(v.imagePath,230) && IMAGE.test(v.imagePath))) ||
        !(v.projectSlug===null || isSlug(v.projectSlug))) return null
    return { kind, slug, title:v.title, summary:v.summary, imagePath:v.imagePath, projectSlug:v.projectSlug, translations:readCatalogueTranslations(v.translations), editorial:readPublishedEditorial(kind,v.editorial) }
  } catch { return null }
})

export const getSimulationRules = cache(async function readSimulationRules(): Promise<import('./simulation-quote').SimulationRules | null> {
  const { fixtureRules, ILANGA_BENEFIT } = await import('./simulation-quote')
  if (process.env.LISIARO_SIMULATION_RULES !== '1') return fixtureRules
  if (!hostedLisiaroEnabled()) return null
  const bound = (x: unknown, min: number, max: number): x is number =>
    typeof x === 'number' && Number.isSafeInteger(x) && x >= min && x <= max
  try {
    const v = await rpc('lisiaro_simulation_rules', {})
    if (!isObject(v) || !bound(v.revision, 0, Number.MAX_SAFE_INTEGER) ||
        !Array.isArray(v.products) || v.products.length > 8 || !Array.isArray(v.benefits) || v.benefits.length > 1) return null
    const {products, benefits} = v
    const allowed = new Set(['collection-3-miels-ilanga','miel-eucalyptus-ilanga','miel-eucalyptus-140g-ilanga',
      'miel-litchi-ilanga','miel-litchi-140g-ilanga','savon-doux-habeebee','bee-surprised-habeebee','shampoing-solide-habeebee'])
    if (!products.every(p => isObject(p) && isSlug(p.slug) && allowed.has(p.slug) &&
        bound(p.priceCents,1,1_000_000) && bound(p.stock,0,100_000)) ||
        new Set(products.map(p => p.slug)).size !== products.length ||
        !benefits.every(b => isObject(b) && b.id===ILANGA_BENEFIT && b.productSlug==='collection-3-miels-ilanga' &&
          products.some(p => p.slug==='collection-3-miels-ilanga') &&
          bound(b.creditCost,1,1_000_000) && bound(b.discountBps,0,10_000)) ||
        (v.revision===0 && (products.length>0 || benefits.length>0))) return null
    return {revision:v.revision,products:products.map(({slug,priceCents,stock})=>({slug,priceCents,stock})),
      benefits:benefits.map(({id,creditCost,productSlug,discountBps})=>({id,creditCost,productSlug,discountBps}))}
  } catch { return null }
})

export type LisiaroProjectSupportState = { projectSlug: string; completedAt: string | null; supportOpen: boolean }

// Null means there is no hosted public state (legacy project); undefined is a failed lookup.
export const lisiaroProjectSupportState = cache(async function readProjectSupportState(slug: string): Promise<LisiaroProjectSupportState | null | undefined> {
  if (!isSlug(slug)) return undefined
  if (!hostedLisiaroEnabled()) return null
  try {
    const value = await rpc('lisiaro_project_support_state', { p_project_slug: slug })
    if (value === null) return null
    if (!isObject(value) || value.projectSlug !== slug || typeof value.supportOpen !== 'boolean') return undefined
    if (!(value.completedAt === null || (typeof value.completedAt === 'string' && Number.isFinite(Date.parse(value.completedAt))))) return undefined
    if (value.supportOpen !== (value.completedAt === null)) return undefined
    return { projectSlug: slug, completedAt: value.completedAt, supportOpen: value.supportOpen }
  } catch { return undefined }
})

export type PublicProducerProfile = { slug: string; displayName: string; tagline?: string; description?: string; website?: string; logoPath?: string }
export const publishedProducerProfiles = cache(async function readProducerProfiles(): Promise<PublicProducerProfile[]> {
  if (!hostedLisiaroEnabled()) return []
  try {
    const rows = await rpc('lisiaro_public_producer_profiles',{})
    if (!Array.isArray(rows) || rows.length > 10) return []
    return rows.flatMap(row => {
      if (!isObject(row) || !isSlug(row.slug) || !isText(row.displayName,120)) return []
      const website = typeof row.website === 'string' && row.website.length <= 240 &&
        /^https:\/\/[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}(?:\/[^\s\\]*)?$/.test(row.website) ? row.website : undefined
      return [{ slug: row.slug, displayName: row.displayName,
        tagline: isText(row.tagline,160) ? row.tagline : undefined,
        description: isText(row.description,1800) ? row.description : undefined,
        logoPath: isText(row.logoPath,230) && IMAGE.test(row.logoPath) ? row.logoPath : undefined,
        website,
      }]
    })
  } catch { return [] }
})
