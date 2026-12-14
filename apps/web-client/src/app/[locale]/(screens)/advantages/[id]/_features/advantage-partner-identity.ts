import 'server-only'
import { publishedProducerProfiles } from '@/lib/lisiaro/lisiaro-data'
import type { Advantage } from '../../_features/mock-advantages'

export async function resolveAdvantagePartnerIdentity(advantage: Advantage): Promise<Advantage> {
  const published = (await publishedProducerProfiles()).find(profile => profile.slug === advantage.producerSlug)
  return published
    ? { ...advantage, partner: published.displayName, partnerLogoUrl: published.logoPath ?? advantage.partnerLogoUrl }
    : advantage
}
