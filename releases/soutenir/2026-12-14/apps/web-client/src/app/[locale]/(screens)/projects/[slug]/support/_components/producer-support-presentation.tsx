'use client'

import { useRef, useSyncExternalStore, type ComponentProps } from 'react'
import { support } from '@make-the-change/core'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { useRouter } from '@/i18n/navigation'
import { useStripeSandboxCheckout } from '@/lib/lisiaro/stripe-sandbox-client'
import { isMockDataSource } from '@/lib/mock/data-source'
import { ProjectSupportOneFlow } from './project-support-one-flow'
import { CompactSupportDemo } from '../../_components/compact-support-demo'

const mobileQuery = '(max-width: 47.99rem), (pointer: coarse) and (max-width: 63.99rem)'
const getMobile = () => window.matchMedia(mobileQuery).matches
const getServerMobile = () => false
function subscribeMobile(update: () => void) {
  const view = window.matchMedia(mobileQuery)
  view.addEventListener('change', update)
  return () => view.removeEventListener('change', update)
}

type Props = ComponentProps<typeof ProjectSupportOneFlow> & { isMockProject: boolean }

/** Direct and intercepted links use the same presentation. Account and Stripe contexts keep their existing checkout. */
export function ProducerSupportPresentation({ isMockProject, ...props }: Props) {
  const viewportMobile = useSyncExternalStore(subscribeMobile,getMobile,getServerMobile)
  const stripe = useStripeSandboxCheckout()
  const router = useRouter()
  const heading = useRef<HTMLHeadingElement>(null)
  const presentation = props.presentation ?? 'page'
  const mobileDemo = viewportMobile && isMockDataSource && isMockProject
    && !stripe.enabled && Boolean(support.getSupportRules(props.project.type))
  const projectPath = '/projects/' + encodeURIComponent(props.project.slug)

  const flow = mobileDemo
    ? <CompactSupportDemo
        project={props.project}
        initialAmount={props.initialAmount}
        initialTierId={props.initialTierId ?? undefined}
        fixedStripeTestHref={props.fixedStripeTestHref}
        mobilePresentation={presentation}
        headingRef={heading}
        onClose={() => router.replace(projectPath)}
      />
    : <ProjectSupportOneFlow {...props} />

  if (presentation !== 'modal') return flow

  return <FullScreenSlideModal
    className={'mtc-checkout-route-dialog'+(mobileDemo?' mtc-producer-mobile-dialog':'')}
    accessibleLabel={props.project.name}
    fallbackHref={projectPath}
    headerMode={mobileDemo?'none':'close'}
    contentClassName={mobileDemo?'overflow-hidden':undefined}
    initialFocusRef={mobileDemo?heading:undefined}
    refreshOnClose={true}
  >
    {flow}
  </FullScreenSlideModal>
}
