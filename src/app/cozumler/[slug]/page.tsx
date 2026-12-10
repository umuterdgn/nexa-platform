import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getContentBySlug, getContents } from "@/lib/content-store";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  AlertTriangle,
  HelpCircle,
  ChevronRight,
  Layers,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getContentBySlug(slug, "SOLUTION");

  if (!item) {
    return {
      title: "Çözüm Bulunamadı | Nexa",
      description: "Aradığınız sektörel çözüm bulunamadı.",
    };
  }

  const title = item.metaTitle || `${item.title} | Nexa Sektörel Çözümler`;
  const description = item.metaDescription || item.excerpt || item.content.slice(0, 160);
  const canonical = `https://nxa.com.tr/cozumler/${item.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      locale: "tr_TR",
      siteName: "Nexa Platform",
    },
  };
}

export default async function SolutionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const item = await getContentBySlug(slug, "SOLUTION");

  if (!item || !item.isPublished) {
    notFound();
  }

  const structured = item.structuredData || {};
  const comparisonTable = structured.comparisonTable || [];
  const faqs = structured.faqs || [];
  const productSlug = item.relatedProductSlug || "nexa-erp";
  const productName = item.relatedProductName || "Nexa Platform";

  const relatedSolutions = (await getContents({ type: "SOLUTION", publishedOnly: true }))
    .filter((s) => s.slug !== item.slug && s.category === item.category)
    .slice(0, 4);

  const canonicalUrl = `https://nxa.com.tr/cozumler/${item.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.metaDescription || item.excerpt,
    url: canonicalUrl,
    datePublished: item.createdAt,
    dateModified: item.updatedAt,
    articleSection: item.category || "Sektörel Çözümler",
    author: {
      "@type": "Person",
      name: "Umut Erdoğan",
      url: "https://nxa.com.tr",
    },
    publisher: {
      "@type": "Organization",
      "@id": "https://nxa.com.tr/#organization",
      name: "Nexa",
      url: "https://nxa.com.tr",
    },
  };

  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://nxa.com.tr" },
      { "@type": "ListItem", position: 2, name: "Sektörel Çözümler", item: "https://nxa.com.tr/cozumler" },
      { "@type": "ListItem", position: 3, name: item.title, item: canonicalUrl },
    ],
  };

  return (
    <MainLayout>
      <script
        id={`solution-article-${item.slug}`}
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        id={`solution-breadcrumb-${item.slug}`}
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          id={`solution-faq-${item.slug}`}
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-12">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <Link href="/" className="hover:text-cyan-400 transition">Ana Sayfa</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/cozumler" className="hover:text-cyan-400 transition">Sektörel Çözümler</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-cyan-400 truncate max-w-md">{item.title}</span>
          </nav>

          {/* Header */}
          <header className="space-y-4 border-b border-slate-800 pb-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono font-semibold text-cyan-400">
                {item.category || "Sektörel Çözüm"}
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-mono font-semibold text-emerald-400">
                Ürün: {productName}
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              {item.title}
            </h1>
            {item.excerpt && (
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                {item.excerpt}
              </p>
            )}
          </header>

          {/* Problem & Technical Architecture */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-amber-500/20 bg-slate-900/50 p-6 sm:p-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                <span>Operasyonel Problem Tanımı</span>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {structured.problemStatement || item.excerpt}
              </p>
            </section>

            <section className="rounded-2xl border border-cyan-500/20 bg-slate-900/50 p-6 sm:p-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-cyan-400">
                <Cpu className="w-4 h-4" />
                <span>Nexa Teknik Çözüm Mimarisi</span>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {structured.architectureSummary || item.content}
              </p>
            </section>
          </div>

          {/* Comparison Table */}
          {comparisonTable.length > 0 && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
                  Geleneksel Yöntem vs {productName} Karşılaştırması
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-950 text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-5">Kriter</th>
                      <th className="py-3.5 px-5">Geleneksel Yöntem</th>
                      <th className="py-3.5 px-5 text-emerald-400">{productName} (Nexa)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {comparisonTable.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30">
                        <td className="py-3.5 px-5 font-semibold text-white">{row.criterion}</td>
                        <td className="py-3.5 px-5 text-slate-400">{row.traditional}</td>
                        <td className="py-3.5 px-5 text-emerald-300 font-medium">
                          <span className="inline-flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{row.nexa}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Product CTA Banner */}
          <section className="rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-cyan-950/30 to-slate-900 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl font-black text-white">
                {structured.ctaTitle || `${productName} ile Operasyonlarınızı Otonomlaştırın`}
              </h2>
              <p className="text-sm text-slate-300">
                {structured.ctaDescription ||
                  "Canlı mimari inceleme, fiyatlandırma paketleri ve işletmenize özel teknik kurulum planı için ürünü inceleyin."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href={`/urunler/${productSlug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition"
              >
                <span>{productName} Ürününü İncele</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/randevu"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
              >
                <span>Demo Planla</span>
              </Link>
            </div>
          </section>

          {/* FAQs */}
          {faqs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-cyan-400" />
                <span>Sıkça Sorulan Teknik Sorular</span>
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
                  >
                    <summary className="cursor-pointer font-semibold text-white text-sm sm:text-base list-none flex items-center justify-between gap-4">
                      <span>{faq.question}</span>
                      <span className="text-cyan-400 font-mono text-xs">+</span>
                    </summary>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Related Solutions */}
          {relatedSolutions.length > 0 && (
            <section className="pt-8 border-t border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white">
                Aynı Sektördeki Diğer Nexa Çözümleri
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedSolutions.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/cozumler/${rel.slug}`}
                    className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 hover:border-cyan-500/40 transition block"
                  >
                    <div className="text-sm font-bold text-white">{rel.title}</div>
                    <p className="mt-1.5 text-xs text-slate-400 line-clamp-2">{rel.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

