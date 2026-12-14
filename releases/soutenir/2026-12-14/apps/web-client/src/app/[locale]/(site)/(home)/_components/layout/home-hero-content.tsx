import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'

type HomeHeroContentProps = {
  title: string
  subtitle: string
  cta: string
  eyebrow?: string | undefined
}

export function HomeHeroContent({ title, subtitle, cta, eyebrow }: HomeHeroContentProps) {
  return (
    <div data-mtc-field-copy className="relative z-10 flex w-full flex-col items-start">
      {eyebrow && <p className="mb-4 text-xs font-bold uppercase tracking-widest text-white">{eyebrow}</p>}
      <h1 className="mb-4 text-[40px] font-black leading-[1.05] tracking-tight text-white">{title}</h1>
      <p className="mb-7 max-w-[46ch] text-base leading-relaxed text-white">{subtitle}</p>
      <Link href="/projects"
        className="inline-flex min-h-14 w-full items-center justify-between gap-5 rounded-2xl bg-lime-400 px-5 font-bold text-black">
        {cta}<ArrowUpRight size={19} aria-hidden="true" />
      </Link>
    </div>
  )
}
