// Lisiaro domain icon kit v0.3. Use only beside the matching visible label.
const drawings = {
  'soutiens-compact': <><path d="M3.5 16v4H8l3 1h4.5l4.7-3.8a1 1 0 0 0-1.1-1.6l-3.9 1.8H10m-3-1.4 2.4-1.3a2 2 0 0 1 1.9 0l2 1.1a1 1 0 0 1 .4 1.5" /><path d="M12.8 11.5C10.8 10.1 8.7 8.6 8.7 6.7a2.3 2.3 0 0 1 4.1-1.4 2.3 2.3 0 0 1 4.1 1.4c0 1.9-2.1 3.4-4.1 4.8Z" /></>,
  'soutiens-standard': <><path d="M3.5 16v4H8l3 1h4.5l4.7-3.8a1 1 0 0 0-1.1-1.6l-3.9 1.8H10m-3-1.4 2.4-1.3a2 2 0 0 1 1.9 0l2 1.1a1 1 0 0 1 .4 1.5" /><path d="M12.8 11.5C10.8 10.1 8.7 8.6 8.7 6.7a2.3 2.3 0 0 1 4.1-1.4 2.3 2.3 0 0 1 4.1 1.4c0 1.9-2.1 3.4-4.1 4.8Z" /></>,
  'nouvelles-compact': <><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 3.5v5M16 3.5v5M4 10h16" /><circle cx="12" cy="15.3" r="1.35" fill="currentColor" stroke="none" /></>,
  'nouvelles-standard': <><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 3.5v5M16 3.5v5M4 10h16" /><circle cx="12" cy="15.3" r="1.25" fill="currentColor" stroke="none" /></>,
  'galerie-compact': <><path d="M7 5h10" /><rect x="4" y="8" width="16" height="12" rx="2" /><path d="m4.7 17.4 4.8-4.2 3.6 3.1 2.6-2.1 3.7 3" /></>,
  'galerie-standard': <><path d="M7 5h10" /><rect x="4" y="8" width="16" height="12" rx="2" /><path d="m4.7 17.4 4.8-4.2 3.6 3.1 2.6-2.1 3.7 3" /><circle cx="15.8" cy="11.5" r=".55" fill="currentColor" stroke="none" /></>,
  'experience-compact': <><circle cx="7.5" cy="8" r="2" /><circle cx="16.5" cy="8" r="2" /><path d="M4 17v-1a3.5 3.5 0 0 1 7 0v1m2 0v-1a3.5 3.5 0 0 1 7 0v1M6.5 20h11" /></>,
  'experience-standard': <><circle cx="7.5" cy="7.5" r="2.1" /><circle cx="16.5" cy="7.5" r="2.1" /><path d="M4 17v-1a3.5 3.5 0 0 1 7 0v1m2 0v-1a3.5 3.5 0 0 1 7 0v1M6.5 20h11" /></>,
  'illustration-compact': <><path d="M12 4c4.4 0 8 3 8 7 0 2.5-1.6 3.5-3.5 3.5h-2c-1.5 0-2 1.2-1.6 2.4l.3.8c.4 1.3-.5 2.3-2 2.3A8 8 0 0 1 4 12c0-4.4 3.6-8 8-8Z" /><circle cx="8.4" cy="11.5" r="1.25" fill="currentColor" stroke="none" /><circle cx="12.2" cy="8.3" r="1.25" fill="currentColor" stroke="none" /></>,
  'illustration-standard': <><path d="M12 4c4.4 0 8 3 8 7 0 2.5-1.6 3.5-3.5 3.5h-2c-1.5 0-2 1.2-1.6 2.4l.3.8c.4 1.3-.5 2.3-2 2.3A8 8 0 0 1 4 12c0-4.4 3.6-8 8-8Z" /><circle cx="8.4" cy="11.5" r="1.1" fill="currentColor" stroke="none" /><circle cx="12.2" cy="8.3" r="1.1" fill="currentColor" stroke="none" /><circle cx="16" cy="10" r="1.1" fill="currentColor" stroke="none" /></>,
} as const

type DomainIconName = 'soutiens' | 'nouvelles' | 'galerie' | 'experience' | 'illustration'
type DomainIconProps = { name: DomainIconName; size?: 16 | 20 | 24; className?: string }

export function LisiaroDomainIcon({ name, size = 20, className }: DomainIconProps) {
  const opticalSize = size === 16 ? 'compact' : 'standard'
  return (
    <svg
      className={className}
      data-lisiaro-domain-icon={name}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={opticalSize === 'compact' ? 2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {drawings[`${name}-${opticalSize}`]}
    </svg>
  )
}
