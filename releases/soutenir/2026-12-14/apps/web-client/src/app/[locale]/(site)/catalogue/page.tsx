import { PublishedDirectory } from '@/components/lisiaro/published-catalogue'

export default async function CataloguePage({ params }: { params: Promise<{ locale: string }> }) {
  return <PublishedDirectory locale={(await params).locale} />
}
