const paths = {
  projet: 'M12 22s6-7 6-12a6 6 0 1 0-12 0c0 5 6 12 6 12z M12 8a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  soutien: 'M3 12c0-6 7-6 9-2 2-4 9-4 9 2 0 4-9 9-9 9s-9-5-9-9z',
  journal: 'M6 3h12v18H6z M3 7h5 m-5 5h5 m-5 5h5 m3-9h4 m-4 4h4',
} as const

export function FieldActionIcon({ name, size = 24 }: { name: keyof typeof paths; size?: number }) {
  return <svg data-field-icon={name} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]} /></svg>
}
