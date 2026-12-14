type ImpactCreditVariant = 'color' | 'black' | 'white' | 'mono'

type ImpactCreditIconProps = {
  size?: number
  variant?: ImpactCreditVariant
  className?: string
  title?: string
}

const ink: Record<ImpactCreditVariant, string> = {
  color: 'currentColor',
  mono: 'currentColor',
  white: '#fff',
  black: '#172a21',
}

export function ImpactCreditIcon({
  size = 16,
  variant = 'color',
  className,
  title,
}: ImpactCreditIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      data-impact-credit-glyph=""
      fill="none"
      stroke={ink[variant]}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M5 6h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5V8a2 2 0 0 1 2-2Z" />
    </svg>
  )
}
