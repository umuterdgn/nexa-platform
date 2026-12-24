import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import {
  HATAY_LOCAL_SERVICES,
  HATAY_SERVICE_DISTRICTS,
} from "@/lib/local-seo-hatay";
import { LocalServiceCtaBar } from "@/components/services/LocalServiceCtaBar";

export const metadata: Metadata = {
  title: "Hatay & İskenderun Yazılım, Web, E-Ticaret ve POS Hizmetleri",
  description:
    "İskenderun, Hatay merkezli Nexa: özel yazılım, kurumsal web sitesi, B2B/B2C e-ticaret, NEXAKASAPOS kasa/restoran POS, Nexa ERP ve Tam Vaktinde CRM.",
  alternates: {
    canonical: "https://nxa.com.tr/hizmetler",
  },
  openGraph: {
    title: "Hatay & İskenderun Yazılım, Web, E-Ticaret ve POS Hizmetleri | Nexa",
    description:
      "İskenderun, Antakya, Arsuz, Payas, Dörtyol ve tüm Hatay için özel yazılım, kurumsal web sitesi, e-ticaret, POS ve ERP çözümleri.",
    url: "https://nxa.com.tr/hizmetler",
    type: "website",
    locale: "tr_TR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hatay & İskenderun Yazılım ve Dijital Çözümler | Nexa",
    description:
      "Özel yazılım, kurumsal web sitesi, e-ticaret, NEXAKASAPOS, Nexa ERP ve Tam Vaktinde.",
  },
};

export default function HizmetlerHubPage() {
  const hubSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://nxa.com.tr/hizmetler#webpage",
        name: "Hatay & İskenderun Yazılım, Web, E-Ticaret ve POS Hizmetleri",
        url: "https://nxa.com.tr/hizmetler",
        description:
          "İskenderun, Hatay merkezli Nexa yazılım, web sitesi, e-ticaret, kasa POS ve ERP hizmet dizini.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://nxa.com.tr" },
          { "@type": "ListItem", position: 2, name: "Hizmetler", item: "https://nxa.com.tr/hizmetler" },
        ],
      },
    ],
  };

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubSchema) }}
      />

      <div className="bg-cyber-mesh">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="max-w-3xl space-y-5 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-600 dark:text-cyan-300">
              <MapPin className="w-3.5 h-3.5" />
              <span>İskenderun, Hatay Merkezli • Tüm Türkiye</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Hatay &amp; İskenderun{" "}
              <span className="text-gradient-nexa">
                Yazılım, Web, E-Ticaret ve POS
              </span>{" "}
              Hizmetleri
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Nexa (nxa.com.tr); İskenderun, Antakya, Arsuz, Payas, Dörtyol ve tüm Hatay ilçelerindeki işletmeler için kuruma özel yazılım, yüksek hızlı kurumsal web sitesi, e-ticaret altyapısı, NEXAKASAPOS ve Nexa ERP çözümlerini tek çatı altında sunar.
            </p>

            <div className="pt-2">
              <LocalServiceCtaBar />
            </div>
          </div>

          {/* 8 Yerel Hizmet Kartı */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {HATAY_LOCAL_SERVICES.map((srv) => (
              <Link
                key={srv.slug}
                href={`/hizmetler/${srv.slug}`}
                className="group glass-card-hover rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-cyan-400">
                      <MapPin className="w-3 h-3" />
                      {srv.cityFocus}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {srv.relatedProduct.name.split(":")[0]}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition">
                    {srv.shortLabel}
                  </h2>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {srv.heroSubtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-cyan-400">
                  <span>Detayları &amp; SSS İncele</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          {/* Hizmet Bölgeleri Şeridi */}
          <div className="mt-14 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span>Aktif Yerel Hizmet Bölgelerimiz</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...HATAY_SERVICE_DISTRICTS, "Tüm Türkiye"].map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {area}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
