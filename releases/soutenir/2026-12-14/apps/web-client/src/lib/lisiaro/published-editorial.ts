export const editorialLabels = {
  project: {location:'Lieu affiché',heading:'Action du projet',objective:'Objectif',step1:'Étape 1',step2:'Étape 2',step3:'Étape 3',use:'Usages du soutien',illustrationCredit:'Crédit du visuel',diagramPath:'Schéma illustré',diagramCredit:'Légende du schéma'},
  species: {scientificName:'Nom scientifique',habitat:'Habitat',ecologicalRole:'Rôle écologique',source:'Source',illustrationCredit:'Crédit du portrait'},
  product: {provenance:'Provenance',format:'Format ou contenance',features:'Caractéristiques',illustrationCredit:'Crédit du visuel'},
  benefit: {eligibility:'Éligibilité',conditions:'Conditions',validity:'Période ou durée',illustrationCredit:'Crédit du visuel'},
  category: {scope:'Regroupe',guidance:'Périmètre'},
} as const
export type EditorialKind=keyof typeof editorialLabels
export type EditorialFields=Partial<Record<keyof typeof editorialLabels.project|keyof typeof editorialLabels.species|keyof typeof editorialLabels.product|keyof typeof editorialLabels.benefit|keyof typeof editorialLabels.category,string>>
export function readPublishedEditorial(kind:EditorialKind,value:unknown):EditorialFields|undefined {
  if(!value||typeof value!=='object'||Array.isArray(value))return
  const allowed=Object.keys(editorialLabels[kind])
  const entries=Object.entries(value).flatMap(([key,val])=>{
    if(!allowed.includes(key)||typeof val!=='string')return []
    const clean=val.trim()
    const max=key==='source'?420:['objective','features','ecologicalRole','conditions','guidance'].includes(key)?800:260
    if(!clean||clean.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(clean))return []
    if(key==='diagramPath'&&!/^\/images\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+[.](?:avif|webp|jpg|jpeg|png)$/.test(clean))return []
    if(key==='source'){
      try{const u=new URL(clean);if(u.protocol!=='https:'||u.username||u.password)return []}catch{return []}
    }
    if(key==='scope'&&!['project','species','product','benefit'].includes(clean))return []
    return [[key,clean]]
  })
  return entries.length?Object.fromEntries(entries) as EditorialFields:undefined
}
