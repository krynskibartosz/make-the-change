import { ArrowUpRight } from 'lucide-react'

const source = 'https://habeebee.be/pages/formation-apiculteur-bruxelles'
const root = '/images/lisiaro/media/habeebee/methode'
const subjects = ['ruche', 'velo', 'atelier'] as const

const copy = {
  fr: {
    lead: 'De la ruche à l’atelier',
    caption: 'Illustration du circuit décrit par',
    steps: [
      ['Partir des ruches', 'La cire et la propolis proviennent du réseau local d’apiculteurs.'],
      ['Collecter à vélo', 'Des trajets courts entre les ruches et la savonnerie.'],
      ['Fabriquer à froid', 'À l’atelier, la pâte à savon est coulée dans des moules.'],
    ],
  },
  en: {
    lead: 'From hive to workshop',
    caption: 'Illustration of the process described by',
    steps: [
      ['Start at the hives', 'The wax and propolis come from the local network of beekeepers.'],
      ['Collect by bike', 'Short trips connect the hives to the soap workshop.'],
      ['Make cold-process soap', 'At the workshop, the soap mixture is poured into moulds.'],
    ],
  },
  nl: {
    lead: 'Van bijenkast tot atelier',
    caption: 'Illustratie van het proces beschreven door',
    steps: [
      ['Begin bij de bijenkasten', 'De was en propolis komen van het lokale netwerk van imkers.'],
      ['Ophalen met de fiets', 'Korte ritten verbinden de bijenkasten met de zeepmakerij.'],
      ['Zeep maken op koude wijze', 'In het atelier wordt het zeepmengsel in vormen gegoten.'],
    ],
  },
} as const

export function PartnerMethodPlate({locale, title}: {locale: string; title: string}) {
  const t = copy[locale === 'en' || locale === 'nl' ? locale : 'fr']
  return (
    <section className="lz-partner-method" data-partner-method="habeebee" aria-labelledby="habeebee-method-title">
      <h2 id="habeebee-method-title">{title}</h2>
      <figure aria-labelledby="habeebee-method-figure">
        <h3 id="habeebee-method-figure">{t.lead}</h3>
        <ol aria-labelledby="habeebee-method-figure">
          {t.steps.map(([heading, detail], i) => {
            const path = `${root}/${subjects[i]}`
            return <li key={subjects[i]}>
              <img src={`${path}-256.webp`} srcSet={`${path}-256.webp 256w, ${path}-560.webp 560w`} sizes="(min-width: 64rem) 315px, (min-width: 40rem) 30vw, 112px"
                width={560} height={409} alt="" loading="lazy" decoding="async" />
              <div>
                <span aria-hidden="true">0{i + 1}</span>
                <h4>{heading}</h4>
                <p>{detail}</p>
              </div>
            </li>
          })}
        </ol>
        <figcaption>{t.caption} <a href={source} target="_blank" rel="noopener noreferrer">HabeebeeCulture <ArrowUpRight size={13} aria-hidden="true" /></a>.</figcaption>
      </figure>
    </section>
  )
}
