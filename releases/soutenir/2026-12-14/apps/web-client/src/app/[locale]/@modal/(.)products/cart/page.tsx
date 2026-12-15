import ProductCartPage from '@/app/[locale]/(screens)/products/cart/page'
import { FullScreenSlideModal } from '../../_components/full-screen-slide-modal'

type Props = { params: Promise<{ locale: string }> }

export default async function InterceptedCartPage({ params }: Props) {
  const { locale } = await params
  const label = locale === 'en' ? 'Shopping cart' : locale === 'nl' ? 'Winkelwagen' : 'Panier'
  return (
    <FullScreenSlideModal accessibleLabel={label} headerMode="none" fallbackHref="/products">
      <ProductCartPage params={params} />
    </FullScreenSlideModal>
  )
}
