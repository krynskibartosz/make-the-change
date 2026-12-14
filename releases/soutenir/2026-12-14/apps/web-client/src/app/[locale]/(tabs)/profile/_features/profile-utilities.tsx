import { HelpCircle, Mail, ReceiptText } from 'lucide-react'
import { Link } from '@/i18n/navigation'

const labels = {
  fr: ['Mes contributions et achats', 'Aide et questions fréquentes', 'Nous contacter', 'Liens utiles'],
  en: ['My support and purchases', 'Help and frequently asked questions', 'Contact us', 'Useful links'],
  nl: ['Mijn bijdragen en aankopen', 'Hulp en veelgestelde vragen', 'Contact opnemen', 'Handige links'],
} as const

export function ProfileUtilities({ locale, withHistory = false }: { locale: string; withHistory?: boolean }) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = labels[language]
  return (
    <nav className="profile-utility" aria-label={t[3]}>
      {withHistory && <Link href="/profile/contributions"><ReceiptText size={17} aria-hidden />{t[0]}</Link>}
      <Link href="/faq"><HelpCircle size={17} aria-hidden />{t[1]}</Link>
      <Link href="/contact"><Mail size={17} aria-hidden />{t[2]}</Link>
    </nav>
  )
}
