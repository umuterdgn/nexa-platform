import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getContentBySlug, getContents } from "@/lib/content-store";
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const term = await getContentBySlug(slug, "GLOSSARY");

  if (!term) {
    return {
      title: "Kavram Bulunamadı | Nexa Bilgi Bankası",
      description: "Aradığınız teknik terim bulunamadı.",
    };
  }

  const title = term.metaTitle || `${term.title} Nedir? | Nexa Teknik Bilgi Bankası`;
  const description = term.metaDescription || term.excerpt || term.content.slice(0, 160);
  const canonical = `https://nxa.com.tr/bilgi-bankasi/${term.slug}`;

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
      siteName: "Nexa Bilgi Bankası",
    },
  };
}

export default async function GlossaryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const term = await getContentBySlug(slug, "GLOSSARY");

  if (!term || !term.isPublished) {
    notFound();
  }

  const structured = term.structuredData || {};
  const keyTakeaways = structured.keyTakeaways || [];
  const faqs = structured.faqs || [];
  const paragraphs = term.content.split(/\n\n+/).filter(Boolean);
  const productSlug = term.relatedProductSlug || "nexa-erp";
  const productName = term.relatedProductName || "Nexa Platform";
  const canonicalUrl = `https://nxa.com.tr/bilgi-bankasi/${term.slug}`;

  const relatedTerms = (await getContents({ type: "GLOSSARY", publishedOnly: true }))
    .filter((t) => t.slug !== term.slug && t.category === term.category)
    .slice(0, 4);

  const definedTermSchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "@id": `${canonicalUrl}#term`,
    name: term.title,
    description: term.excerpt || paragraphs[0] || "",
    url: canonicalUrl,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: "Nexa B2B Kurumsal Teknoloji ve Yazılım Sözlüğü",
      url: "https://nxa.com.tr/bilgi-bankasi",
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
      { "@type": "ListItem", position: 2, name: "Bilgi Bankası", item: "https://nxa.com.tr/bilgi-bankasi" },
      { "@type": "ListItem", position: 3, name: term.title, item: canonicalUrl },
    ],
  };

  return (
    <MainLayout>
      <script
        id={`term-schema-${term.slug}`}
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(definedTermSchema) }}
      />
      <script
        id={`term-breadcrumb-${term.slug}`}
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          id={`term-faq-${term.slug}`}
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-24 px-4 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-4xl space-y-10">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <Link href="/" className="hover:text-cyan-400 transition">Ana Sayfa</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/bilgi-bankasi" className="hover:text-cyan-400 transition">Bilgi Bankası</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-cyan-400">{term.title}</span>
          </nav>

          {/* Header */}
          <header className="space-y-4 border-b border-slate-800 pb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono font-semibold text-cyan-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{term.category || "Teknik Terim"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              {term.title}
            </h1>
            {term.excerpt && (
              <p className="text-base sm:text-lg text-cyan-200/90 leading-relaxed font-medium">
                {term.excerpt}
              </p>
            )}
          </header>

          {/* Body Paragraphs */}
          <div className="space-y-5 text-sm sm:text-base text-slate-300 leading-relaxed">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* Key Takeaways */}
          {keyTakeaways.length > 0 && (
            <section className="rounded-2xl border border-emerald-500/20 bg-emerald-950/15 p-6 sm:p-8 space-y-3">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-400">
                Öne Çıkan Teknik Kazanımlar
              </h2>
              <ul className="space-y-2.5">
                {keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Product Link CTA */}
          <section className="rounded-3xl border border-cyan-500/30 bg-slate-900/70 p-7 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div>
              <span className="text-xs font-mono text-cyan-400 uppercase">İlgili Nexa Çözümü</span>
              <h2 className="text-xl font-bold text-white mt-1">{productName}</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {term.title} mimarisini canlı olarak kurumsal operasyonlarınızda deneyimleyin.
              </p>
            </div>
            <Link
              href={`/urunler/${productSlug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:from-cyan-400 hover:to-blue-500 transition shrink-0"
            >
              <span>Ürünü İncele</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* Related Terms */}
          {relatedTerms.length > 0 && (
            <section className="pt-8 border-t border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-white">İlgili Teknik Kavramlar</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedTerms.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/bilgi-bankasi/${rel.slug}`}
                    className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 hover:border-cyan-500/40 transition block"
                  >
                    <div className="text-sm font-bold text-white">{rel.title}</div>
                    <p className="mt-1.5 text-xs text-slate-400 line-clamp-2">{rel.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    </MainLayout>
  );
}

