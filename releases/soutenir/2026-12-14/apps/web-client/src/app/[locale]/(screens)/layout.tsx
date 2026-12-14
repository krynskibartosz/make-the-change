import { Suspense, type PropsWithChildren } from 'react'


export default function Layout({ children }: PropsWithChildren) {
  return (
    <Suspense fallback={<></>}>
      <div data-mtc-ui className="contents">{children}</div>
    </Suspense>
  )
}
