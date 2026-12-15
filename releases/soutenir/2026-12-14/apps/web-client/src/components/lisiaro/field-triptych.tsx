import type { CSSProperties } from 'react'
import styles from './field-triptych.module.css'

export type FieldTriptychKind = 'ruchers' | 'oliveraie' | 'recif' | 'manakara' | 'mobiles' | 'habeebee'

type FieldTriptychProps = {
  kind: FieldTriptychKind
  caption: string
  alt: string
  steps: readonly (readonly [string, string])[]
  ordered?: boolean
  desktopCaption?: string
}

export function FieldTriptych({ kind, caption, alt, steps, ordered = false, desktopCaption }: FieldTriptychProps) {
  const base = `/images/lisiaro/field-plates/${kind}`
  const List = ordered ? 'ol' : 'ul'
  return (
    <div className={styles.plate} data-field-triptych={kind}
      style={{ '--plate-strip': `url("${base}-720.jpg")` } as CSSProperties}>
      <figure className={styles.figure}>
        <img className={styles.wide}
          src={`${base}-720.jpg`}
          srcSet={`${base}-720.jpg 720w, ${base}-1440.jpg 1440w`}
          sizes="(max-width: 760px) calc(100vw - 48px), 700px"
          width={1440} height={554}
          loading="lazy" decoding="async" alt={alt} />
        <figcaption className={styles.caption} data-field-plate-caption>
          {desktopCaption ? <><span className={styles.handheldCaption}>{caption}</span><span className={styles.desktopCaption}>{desktopCaption}</span></> : caption}
        </figcaption>
      </figure>
      <List data-field-plate-steps className={styles.steps} role="list" aria-label={caption}>
        {steps.map(([title, detail], i) => (
          <li key={title}>
            <span className={styles.thumbnail} data-field-plate-thumb aria-hidden="true"
              style={{ backgroundPosition: `${i * 50}% center` }} />
            {(ordered || desktopCaption) && <span className={ordered ? styles.number : `${styles.number} ${styles.desktopNumber}`} aria-hidden="true">0{i + 1}</span>}
            <h4>{title}</h4>
            <p>{detail}</p>
          </li>
        ))}
      </List>
    </div>
  )
}
