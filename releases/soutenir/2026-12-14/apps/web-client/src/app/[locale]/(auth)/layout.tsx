'use client'

import { ArrowUpRight, BookOpen, Leaf, MapPin } from 'lucide-react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import type { PropsWithChildren } from 'react'
import { LisiaroBrand } from '@/components/lisiaro/brand'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import './soutenir-auth-desktop.css'

const authCopy = {
  fr: { badge:'Carnets du vivant', title:'Au plus près du terrain.', description:'Découvrez les projets et suivez leur évolution.', features:['Les projets et leurs partenaires','Les nouvelles du terrain','Les espèces du BioDex'] },
  en: { badge:'Field notes', title:'Closer to the field.', description:'Explore the projects and follow their progress.', features:['Projects and their partners','Updates from the field','Species in the BioDex'] },
  nl: { badge:'Veldnotities', title:'Dichter bij het veld.', description:'Ontdek de projecten en volg hun ontwikkeling.', features:['Projecten en hun partners','Nieuws uit het veld','Soorten in de BioDex'] },
} as const

export default function AuthLayout({ children }: PropsWithChildren) {
  const locale = useLocale()
  const copy = authCopy[locale === 'en' || locale === 'nl' ? locale : 'fr']
  const tSite = useTranslations('home_v2')
  const features = [
    { icon: MapPin, text: copy.features[0], color: 'text-client-emerald-400' },
    { icon: BookOpen, text: copy.features[1], color: 'text-client-blue-400' },
    { icon: Leaf, text: copy.features[2], color: 'text-client-amber-400' },
  ]

  return (
    <div data-mtc-auth-layout className="flex h-screen bg-background">
      {/* Left Panel - Branding & Social Proof */}
      <div data-mtc-auth-story className="relative isolate hidden lg:flex lg:w-[45%] xl:w-[50%] flex-col justify-between overflow-y-auto p-10 xl:p-14 h-full">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/projects/antsirabe-ruchers-1.jpg"
            alt=""
            fill
            sizes="(min-width: 1280px) 50vw, (min-width: 1024px) 45vw, 1px"
            className="object-cover"
          />
          <div data-mtc-auth-art-shade className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/65" />
        </div>

        {/* Logo */}
        <Link href="/" className="relative z-10 flex w-fit items-center text-white">
          <LisiaroBrand surface="support" className="h-12 w-[154px]" />
        </Link>

        {/* Main Content */}
        <div className="relative z-10 mt-10 space-y-8 max-w-xl">
          <div className="space-y-6">
            <Badge className="bg-primary/10 text-primary border-primary/20 dark:bg-primary/20 dark:border-primary/30 !text-white px-4 py-1 rounded-full font-black uppercase tracking-widest text-[10px] backdrop-blur-md">
              {copy.badge}
            </Badge>
            <h2 className="text-5xl xl:text-6xl font-black leading-[1.05] text-white tracking-tighter">
              {copy.title}
            </h2>
            <p className="text-lg text-white font-medium leading-relaxed">
              {copy.description}
            </p>
          </div>

          {/* Features List */}
          <div data-mtc-auth-features className="grid gap-6">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-background/80 backdrop-blur-xl border border-border/50 transition-colors group-hover:bg-background">
                  <feature.icon className={cn('h-6 w-6', feature.color)} />
                </div>
                <span className="text-lg font-bold text-white">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div data-mtc-auth-form-area className="relative flex flex-1 flex-col items-center justify-center px-6 py-8 lg:px-12 lg:py-6 xl:px-24 xl:py-4 bg-gradient-to-br from-card via-background to-muted/30 dark:via-muted/5 dark:to-client-emerald-950/10 h-full overflow-y-auto">
        <div data-mtc-auth-glow className="absolute top-0 right-0 h-64 w-64 rounded-full bg-primary/3 dark:bg-primary/5 blur-[100px] pointer-events-none" />
        <div data-mtc-auth-glow className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-client-emerald-500/3 dark:bg-client-emerald-500/5 blur-[100px] pointer-events-none" />

        {/* Mobile Logo */}
        <Link href="/" className="mb-8 flex items-center justify-center text-foreground lg:hidden">
          <LisiaroBrand surface="support" className="h-12 w-[154px]" />
        </Link>

        <div className="relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
          {children}
          <Link href="/projects" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4">
            {tSite('hero.cta')} <ArrowUpRight size={16} aria-hidden="true"/>
          </Link>
        </div>

      </div>
    </div>
  )
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-2 border text-xs font-medium', className)}>{children}</span>
}
