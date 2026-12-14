"use client";

import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import "./mobile-bottom-nav.css";

import { LisiaroBrand } from '@/components/lisiaro/brand'
import type { LucideIcon } from "lucide-react";
import { Home, Gift, Earth, User } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  branded?: boolean;
  user?: {
    id: string;
    email: string;
    avatarUrl?: string | null;
    displayName?: string | null;
  } | null;
}

type BottomNavItem = {
  href: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
};

export function MobileBottomNav({ user: _user, branded = false }: MobileBottomNavProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const labels = locale === "en" ? ["Home", "Projects", "Benefits", "Profile", "Main navigation"] : locale === "nl" ? ["Home", "Projecten", "Voordelen", "Profiel", "Hoofdnavigatie"] : ["Accueil", "Projets", "Avantages", "Profil", "Navigation principale"];

  const isAccueil = pathname.startsWith("/accueil");
  const isProjects = pathname.startsWith("/projects");
  const isAdvantages = pathname.startsWith("/advantages");
  const isProfile = pathname.startsWith("/profile");

  const navLinkClass =
    "flex h-full min-h-[48px] w-full flex-1 flex-col items-center justify-center gap-1 px-1 pt-2 text-center transition-colors";

  const navItems: BottomNavItem[] = [
    {
      href: "/accueil",
      icon: Home,
      label: labels[0]!,
      isActive: isAccueil,
    },
    {
      href: "/projects",
      icon: Earth,
      label: labels[1]!,
      isActive: isProjects,
    },
    {
      href: "/advantages",
      icon: Gift,
      label: labels[2]!,
      isActive: isAdvantages,
    },
    {
      href: "/profile",
      icon: User,
      label: labels[3]!,
      isActive: isProfile,
    },
  ];

  return (
    <div
      data-mtc-dock
      data-mtc-floating-dock={branded ? "" : undefined}
      data-mtc-wide-nav
      className={cn(
        "fixed inset-x-0 bottom-0 z-50",
        !branded && "border-t border-white/8 bg-[#0B0F15]/88 pb-[calc(env(safe-area-inset-bottom)+0.35rem)] backdrop-blur-lg",
      )}
    >
      <nav aria-label={labels[4]}>
        <Link href="/accueil" className="hidden mtc-wide-brand">{branded ? <LisiaroBrand surface="support" className="h-[52px] w-[152px]" /> : <><span className="mtc-wide-brand-mark" aria-hidden="true"><Earth size={21}/></span>Make the Change</>}</Link>
        <ul className="m-0 flex h-[4.5rem] list-none items-stretch lg:h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href} data-mtc-profile-dock-item={branded && item.href === "/profile" ? "" : undefined} className="flex min-w-0 flex-1">
                <Link
                  href={item.href}
                  aria-current={item.isActive ? "page" : undefined}
                  data-mtc-dock-parent={branded && isProfile && item.href === "/accueil" ? "" : undefined}
                  data-lz-pending-link={branded ? "" : undefined}
                  className={cn(
                    navLinkClass,
                    item.isActive
                      ? "text-lime-400"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-12 items-center justify-center rounded-xl transition-all",
                      item.isActive
                        ? "scale-105 bg-lime-400/20 ring-1 ring-lime-400/30"
                        : "bg-transparent",
                    )}
                  >
                    <Icon
                      size={24}
                      fill="none"
                      strokeWidth={item.isActive ? 2.6 : 2.1}
                      className={cn(
                        "h-6 w-6",
                        item.isActive &&
                          "drop-shadow-[0_0_3px_rgba(163,230,53,0.35)]",
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "w-full whitespace-nowrap text-center text-[10px] leading-none tracking-wide",
                      item.isActive ? "font-bold" : "font-medium",
                    )}
                  >
                    {item.label}
                    {branded && <NavigationPending />}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
