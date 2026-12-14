export type EmptyArtKind = 'panier' | 'produits' | 'historique' | 'projets' | 'avantages' | 'biodex'

/** Decorative; copy and action convey the state independently of the picture. */
export function EmptyArt({ kind, compact = false }: { kind: EmptyArtKind; compact?: boolean }) {
  return (
    <img
      src={`/images/lisiaro/empty/${kind}.webp`}
      alt=""
      aria-hidden="true"
      width={512}
      height={512}
      decoding="async"
      data-lisiaro-empty-art={kind}
      className={compact ? 'mx-auto h-auto w-28 max-w-full' : 'mx-auto h-auto w-36 max-w-full sm:w-40'}
    />
  )
}
