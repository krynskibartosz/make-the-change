const text = {
  fr: { home: 'Chargement du carnet…', offers: 'Les offres arrivent…', activity: 'Chargement des activités…', community: 'Chargement du collectif…' },
  en: { home: 'Loading the field journal…', offers: 'Loading partner benefits…', activity: 'Loading activity…', community: 'Loading the community…' },
  nl: { home: 'Veldnotities laden…', offers: 'Partnervoordelen laden…', activity: 'Activiteit laden…', community: 'Community laden…' },
}

type LoadingKind = keyof typeof text.fr

export function PendingMark({ className }: { className?: string }) {
  return <i className={className} data-lz-pending-mark aria-hidden="true" />
}

export function ContentPending({ kind, locale }: { kind: LoadingKind; locale: string }) {
  const words = text[locale === 'en' || locale === 'nl' ? locale : 'fr']
  return <div data-lz-content-pending={kind}>
    <p role="status" aria-atomic="true"><PendingMark />{words[kind]}</p>
    <div aria-hidden="true" data-lz-pending-blocks>
      {(kind === 'offers' || kind === 'home' ? [0, 1] : [0, 1, 2]).map(key =>
        <div key={key} data-lz-loading-card>
          <div data-lz-loading-media />
          <div data-lz-loading-copy><i /><i /><i /></div>
        </div>
      )}
    </div>
  </div>
}
