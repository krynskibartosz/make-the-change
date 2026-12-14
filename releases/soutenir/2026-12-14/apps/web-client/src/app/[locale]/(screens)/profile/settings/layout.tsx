import './settings.css'

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <div data-mtc-settings-layout className="relative min-h-screen bg-[#050505] text-white">{children}</div>
}
