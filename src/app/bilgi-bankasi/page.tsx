import type { Metadata } from "next";
import Link from "next/link";
import { MainLayout } from "@/components/layout/MainLayout";
import { getContents } from "@/lib/content-store";
import { BookOpen, ArrowRight, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Teknik Bilgi Bankası & B2B Yazılım Sözlüğü | Nexa",
  description:
    "ISO 19650 CDE, 5D BIM Hakediş Blokesi, Offline-First PWA & Dexie.js, YİBF, Stage-Gate Rollout, KDS Mutfak Ekranı, SAP OData ve BLE Geofencing İSG dahil 50+ teknik kavram rehberi.",
  alternates: {
    canonical: "https://nxa.com.tr/bilgi-bankasi",
  },
};

export default async function BilgiBankasiPage() {
  const terms = await getContents({ type: "GLOSSARY", publishedOnly: true });

  const grouped = terms.reduce<Record<string, typeof terms>>((acc, term) => {
    const cat = term.category || "Teknik Kavramlar";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(term);
    return acc;
  }, {});

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-mono font-semibold text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              Teknik Bilgi Bankası &bull; GEO Uyumlu B2B Sözlük
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Kurumsal Yazılım & Endüstriyel Teknoloji Sözlüğü
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              İnşaat ERP, 5D BIM, Offline-First PWA, Franchise Rollout, Hibrit POS, SAP OData ve Endüstriyel IoT kavramlarının net, teknik ve kaynak gösterilebilir tanımları.
            </p>
          </div>

          {terms.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/40 p-16 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-cyan-400 mb-3" />
              <h2 className="text-lg font-bold text-white">Henüz bilgi bankası içeriği yayınlanmadı</h2>
              <p className="mt-1 text-sm text-slate-400">
                Admin CMS panelinden veya seed script üzerinden teknik sözlük içeriklerini ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(grouped).map(([category, items]) => (
                <section key={category} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h2 className="text-xl font-bold text-white">{category}</h2>
                    <span className="text-xs font-mono text-cyan-400">{items.length} Kavram</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {items.map((term) => (
                      <Link
                        key={term.id}
                        href={`/bilgi-bankasi/${term.slug}`}
                        className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-6 flex flex-col justify-between gap-4 hover:border-cyan-500/40 transition"
                      >
                        <div>
                          <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
                            {term.title}
                          </h3>
                          <p className="mt-2 text-xs sm:text-sm text-slate-400 line-clamp-3 leading-relaxed">
                            {term.excerpt}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono text-cyan-400 pt-2 border-t border-slate-800/80">
                          <span>{term.relatedProductName || "Nexa Platform"}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

