"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Layers, MapPin, FileText, User } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { dict } = useLocale();

  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/hq") ||
    pathname?.startsWith("/auth")
  ) {
    return null;
  }

  const tabs = [
    { href: "/", label: dict.mobileBar.home, icon: Home, match: (p: string) => p === "/" },
    {
      href: "/urunler",
      label: dict.mobileBar.products,
      icon: Layers,
      match: (p: string) => p.startsWith("/urunler"),
    },
    {
      href: "/hizmetler",
      label: dict.mobileBar.services,
      icon: MapPin,
      match: (p: string) => p.startsWith("/hizmetler") || p.startsWith("/cozumler"),
    },
    {
      href: "/teklif-al",
      label: dict.mobileBar.quote,
      icon: FileText,
      match: (p: string) => p.startsWith("/teklif-al") || p.startsWith("/randevu"),
    },
    {
      href: "/profil",
      label: dict.mobileBar.portal,
      icon: User,
      match: (p: string) => p.startsWith("/profil"),
    },
  ];

  return (
    <nav
      aria-label="Mobil Uygulama Navigasyonu"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/92 dark:bg-[#060913]/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)]"
    >
      <div className="grid grid-cols-5 px-1 pt-1 pb-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname || "/");
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl transition-all active:scale-95 ${
                active
                  ? "text-blue-600 dark:text-cyan-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-none truncate max-w-[62px]">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
