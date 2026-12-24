"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";

const platformLinks = [
  { href: "/urunler/nexa-erp", label: "Nexa ERP (İnşaat & Şantiye)" },
  { href: "/urunler/nexa-pos", label: "NEXAKASAPOS (Kasa & QR Menü)" },
  { href: "/urunler/nexa-commerce", label: "Nexa Commerce (E-Ticaret)" },
  { href: "/urunler/nexa-custom", label: "Nexa Custom & CRM" },
  { href: "/cozumler", label: "Sektörel Çözümler & ROI" },
];

const hatayLocalLinks = [
  { href: "/hizmetler/iskenderun-yazilim-firmasi", label: "İskenderun Yazılım Firması" },
  { href: "/hizmetler/iskenderun-web-sitesi", label: "İskenderun Web Sitesi" },
  { href: "/hizmetler/hatay-yazilim-firmasi", label: "Hatay Yazılım Firması" },
  { href: "/hizmetler/hatay-web-sitesi", label: "Hatay Web Tasarım" },
  { href: "/hizmetler/iskenderun-e-ticaret-sitesi", label: "İskenderun E-Ticaret" },
  { href: "/hizmetler/hatay-kasa-pos-sistemi", label: "Hatay Kasa POS Sistemi" },
  { href: "/hizmetler/hatay-erp-ve-crm-yazilimi", label: "Hatay ERP & CRM" },
];

const companyLinks = [
  { href: "/hizmetler", label: "Tüm Bölgesel Hizmetler" },
  { href: "/basari-hikayeleri", label: "Başarı Hikayeleri" },
  { href: "/bilgi-bankasi", label: "Teknik Bilgi Bankası" },
  { href: "/randevu", label: "Randevu Planla" },
  { href: "/manifesto", label: "Mühendislik Manifestosu" },
];

export function Footer() {
  const { dict } = useLocale();

  return (
    <footer className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#060913] text-slate-600 dark:text-slate-400 pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-mono text-xs font-extrabold shadow-sm">
                N
              </div>
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Nexa<span className="text-emerald-600 dark:text-emerald-400">.</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {dict.footer.tagline}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
              <span>{dict.footer.location}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{dict.footer.status}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {dict.footer.platformTitle}
            </p>
            <ul className="mt-4 space-y-2.5">
              {platformLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-400 transition hover:text-blue-600 dark:hover:text-cyan-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {dict.footer.regionalTitle}
            </p>
            <ul className="mt-4 space-y-2">
              {hatayLocalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-400 transition hover:text-blue-600 dark:hover:text-cyan-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {dict.footer.companyTitle}
            </p>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-400 transition hover:text-blue-600 dark:hover:text-cyan-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/teklif-al"
                  className="text-sm font-semibold text-blue-600 dark:text-emerald-400 hover:underline transition"
                >
                  {dict.footer.plan48h}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 dark:border-white/[0.08] pt-8 text-xs text-slate-500 dark:text-slate-400 sm:flex-row">
          <div>
            © {new Date().getFullYear()} Nexa (nxa.com.tr). {dict.footer.rights}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/llms.txt" className="hover:text-blue-600 dark:hover:text-cyan-400 transition">
              llms.txt
            </Link>
            <span>İskenderun • Antakya • Arsuz • Payas • Dörtyol • Tüm Türkiye</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
