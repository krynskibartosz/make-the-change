import { editorialLabels, type EditorialFields, type EditorialKind } from '@/lib/lisiaro/published-editorial'

const scopes:Record<string,string>={project:'Projets',species:'Espèces',product:'Produits',benefit:'Avantages'}
export function PublishedEditorialDetails({ kind, fields, locale, omit=[] }: {
  kind:EditorialKind;fields?:EditorialFields;locale:string;omit?:string[]
}){
  // The new optional editorial fields are entered in FR. Do not silently mix them into EN/NL pages.
  if(!fields||locale!=='fr')return null
  const diagram=kind==='project'&&!omit.includes('diagramPath')?fields.diagramPath:undefined
  const entries=Object.entries(editorialLabels[kind]).flatMap(([key,label])=>{
    const value=fields[key as keyof EditorialFields]
    return value&&!omit.includes(key)&&!["diagramPath","diagramCredit"].includes(key)?[[key,label,value] as const]:[]
  })
  if(!entries.length&&!diagram)return null
  return <section className="space-y-4 rounded-lg border border-border p-4 sm:p-6" data-published-editorial={kind}>
    <h2 className="text-xl font-semibold">{kind==='project'?'Précisions sur le projet':kind==='species'?'Repères sur l’espèce':'Informations de la fiche'}</h2>
    {diagram && <figure className="space-y-2"><img className="max-h-[34rem] w-full rounded-md object-contain" src={diagram} alt={fields.diagramCredit||'Schéma illustratif du projet'} />{fields.diagramCredit&&<figcaption className="text-sm text-muted-foreground">{fields.diagramCredit}</figcaption>}</figure>}
    <dl className="divide-y divide-border">{entries.map(([key,label,value])=><div key={key} className="grid gap-1 py-3 sm:grid-cols-[minmax(120px,1fr)_2fr]"><dt className="font-semibold">{label}</dt><dd className="whitespace-pre-wrap break-words text-muted-foreground">{key==='source'?<a className="underline" href={value} rel="noreferrer">Consulter la source</a>:key==='scope'?scopes[value]:value}</dd></div>)}</dl>
  </section>
}
