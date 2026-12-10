import type { Metadata } from "next";
import Link from "next/link";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeadMagnetCard } from "@/components/home/LeadMagnetCard";
import { connectMongoDB } from "@/lib/mongodb";
import { Portfolio } from "@/models/Portfolio";
import {
  Building2,
  ArrowRight,
  Sparkles,
  Cpu,
  Briefcase,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Başarı Hikayeleri & Gerçek Müşteri Vaka Çalışmaları | Nexa",
  description:
    "ARC Global Steel, Kumpir Salad, Small Wonder Coffee, Beyaz Solar Enerji ve diğer kurumsal müşterilerimizle hayata geçirdiğimiz gerçek yazılım mimarileri ve teknik vaka incelemeleri.",
  alternates: {
    canonical: "https://nxa.com.tr/basari-hikayeleri",
  },
};

export default async function BasariHikayeleriPage() {
  let caseStudies: any[] = [];

  try {
    await connectMongoDB();
    caseStudies = await Portfolio.find({ isPublished: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
  } catch (err) {
    console.error("[BasariHikayeleriPage] MongoDB portföy hatası:", err);
  }

  return (
    <MainLayout>
      <div className="relative min-h-screen bg-zinc-950 text-foreground selection:bg-emerald-500/30 selection:text-emerald-300 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 h-[500px] w-[800px] bg-gradient-to-b from-emerald-500/10 via-blue-500/5 to-transparent blur-[160px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-mono font-medium text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Gerçek Projeler & Teknik Vaka İncelemeleri
            </div>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Canlıya Alınmış{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-blue-400">
                Kurumsal Dönüşüm Vakaları
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-zinc-300 leading-relaxed">
              Sanayi, enerji, gıda zinciri, perakende ve hizmet sektörlerinde Nexa mühendisliğiyle devreye alınan gerçek projeler.
            </p>
          </div>

          {caseStudies.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-zinc-900/40 p-16 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-emerald-400 mb-3" />
              <h2 className="text-lg font-bold text-white">Henüz vaka çalışması yayınlanmadı</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Admin panelindeki Müşteri Portföyü bölümünden yeni vaka çalışmaları ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="space-y-10">
              {caseStudies.map((cs) => (
                <article
                  key={String(cs._id)}
                  className="rounded-3xl border border-white/10 bg-zinc-900/40 p-8 sm:p-10 backdrop-blur-xl relative overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-display text-lg font-bold text-white">
                          {cs.company}
                        </span>
                        <p className="text-xs text-zinc-400">{cs.industry}</p>
                      </div>
                    </div>

                    <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                      Çözüm: {cs.solution}
                    </div>
                  </div>

                  <div className="mt-6">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {cs.title}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-4xl">
                      {cs.summary}
                    </p>
                    {cs.challenge && (
                      <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-4xl">
                        <strong className="text-zinc-200">Operasyonel Problem:</strong> {cs.challenge}
                      </p>
                    )}
                  </div>

                  {Array.isArray(cs.metrics) && cs.metrics.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-7">
                      {cs.metrics.map((m: any, mIdx: number) => (
                        <div
                          key={mIdx}
                          className="rounded-2xl border border-white/[0.06] bg-zinc-950/70 p-5"
                        >
                          <div className="text-xs font-mono uppercase text-zinc-400">
                            {m.label}
                          </div>
                          <div className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold text-emerald-400">
                            {m.value}
                          </div>
                          {m.sub && <div className="mt-1 text-xs text-zinc-400">{m.sub}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {Array.isArray(cs.architectureStack) && cs.architectureStack.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                      {cs.architectureStack.map((tech: string) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1 text-[11px] font-mono text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                      {cs.relatedProductSlug && (
                        <Link
                          href={`/urunler/${cs.relatedProductSlug}`}
                          className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                        >
                          <span>Kullanılan Nexa Ürününü İncele</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          <div className="mt-16">
            <LeadMagnetCard
              source="Case_Studies_Page"
              title="2026 B2B Dijitalleşme & Operasyonel Mimari Raporu"
              subtitle="Gerçek saha projelerimizden elde edilen verimlilik formülleri, offline-first mimari ve entegrasyon rehberi."
            />
          </div>

          <div className="mt-20 rounded-3xl border border-white/10 bg-gradient-to-r from-zinc-900/80 via-zinc-900/40 to-zinc-950 p-8 sm:p-12 text-center backdrop-blur-2xl">
            <h3 className="font-display text-2xl sm:text-4xl font-bold text-white">
              Sıradaki Başarı Hikayesi Sizin İşletmeniz Olsun
            </h3>
            <p className="mt-3 text-sm sm:text-base text-zinc-300 max-w-2xl mx-auto">
              Kurucu & Baş Yazılım Mühendisi Umut Erdoğan ile 30 dakikalık Google Meet strateji seansı planlayın.
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                href="/teklif-al"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 px-8 py-4 text-sm font-bold text-zinc-950 shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:scale-[1.02] active:scale-95 transition-all"
              >
                <span>Projenizi 48 Saatte Planlayalım</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
