'use client'

import { type PropsWithChildren, useEffect, useRef } from 'react'

type HomeRevealProps = PropsWithChildren<{ className?: string; delay?: number }>

export function HomeReveal({ children, className, delay = 0 }: HomeRevealProps) {
  const section = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = section.current
    if (!element || !('IntersectionObserver' in window) || !element.animate) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (prefersReduced.matches || element.getBoundingClientRect().top < innerHeight) return

    let animation: Animation | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      if (!prefersReduced.matches) {
        animation = element.animate(
          [{ opacity: 0.6, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 280, delay: delay * 1000, easing: 'ease-out' },
        )
      }
    }, { threshold: 0.1 })
    const handleMotionChange = () => { if (prefersReduced.matches) animation?.cancel() }
    prefersReduced.addEventListener('change', handleMotionChange)
    observer.observe(element)

    return () => {
      observer.disconnect()
      animation?.cancel()
      prefersReduced.removeEventListener('change', handleMotionChange)
    }
  }, [delay])

  return <div ref={section} className={className}>{children}</div>
}
