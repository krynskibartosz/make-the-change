import Image from 'next/image'
import styles from './field-visual.module.css'

export type FieldArtwork =
  | 'recif-preparer' | 'recif-fixer' | 'recif-observer'
  | 'abeille-planche' | 'coccinelle-planche' | 'olivier-planche'
  | 'carnet-vide' | 'favoris-vides' | 'studio-brouillon'

export function FieldArtworkImage({ asset, alt = '', width = 600 }: { asset: FieldArtwork; alt?: string; width?: number }) {
  return <Image src={`/images/lisiaro-field/${asset}.svg`} alt={alt} width={width} height={Math.round(width * 380 / 600)} className={styles.art} unoptimized />
}

export function FieldPlate({ asset, alt, caption }: { asset: FieldArtwork; alt: string; caption?: string }) {
  return (
    <figure className={styles.plate}>
      <FieldArtworkImage asset={asset} alt={alt} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
