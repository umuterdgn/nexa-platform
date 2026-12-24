import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Building2,
  Layers,
  HelpCircle,
  ChevronRight,
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import {
  HATAY_LOCAL_SERVICES,
  HATAY_SERVICE_DISTRICTS,
  getHatayLocalServiceBySlug,
} from "@/lib/local-seo-hatay";
import { LocalServiceCtaBar } from "@/components/services/LocalServiceCtaBar";

export async function generateStaticParams() {
  return HATAY_LOCAL_SERVICES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getHatayLocalServiceBySlug(slug);
  if (!service) {
    return {
      title: "Hizmet Bulunamadı | Nexa",
    };
  }

  const canonical = `https://nxa.com.tr/hizmetler/${service.slug}`;

  return {
    title: service.title,
    description: service.metaDescription,
    keywords: service.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title: service.title,
      description: service.metaDescription,
      url: canonical,
      siteName: "Nexa",
      type: "website",
      locale: "tr_TR",
      images: [
        {
          url: "https://nxa.com.tr/icon-512.png",
          width: 512,
          height: 512,
          alt: service.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: service.title,
      description: service.metaDescription,
    },
  };
}

export default async function HatayLocalServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getHatayLocalServiceBySlug(slug);
  if (!service) {
    notFound();
  }

  const canonicalUrl = `https://nxa.com.tr/hizmetler/${service.slug}`;
  const otherServices = HATAY_LOCAL_SERVICES.filter((s) => s.slug !== service.slug);

  // Merged @graph JSON-LD: LocalBusiness/ProfessionalService + Service + BreadcrumbList + FAQPage + SoftwareApplication
  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": "https://nxa.com.tr/#localbusiness",
        name: "Nexa",
        url: "https://nxa.com.tr",
        image: "https://nxa.com.tr/icon-512.png",
        email: "info@nxa.com.tr",
        address: {
          "@type": "PostalAddress",
          addressLocality: "İskenderun",
          addressRegion: "Hatay",
          addressCountry: "TR",
        },
        areaServed: [
          ...HATAY_SERVICE_DISTRICTS.map((city) => ({
            "@type": "City",
            name: city,
          })),
          { "@type": "AdministrativeArea", name: "Hatay" },
          { "@type": "Country", name: "Türkiye" },
        ],
        sameAs: [
          "https://github.com/umuterdgn",
          "https://www.linkedin.com/in/umuterdgn",
        ],
      },
      {
        "@type": "Service",
        "@id": `${canonicalUrl}#service`,
        name: service.h1,
        serviceType: service.serviceType,
        description: service.metaDescription,
        url: canonicalUrl,
        provider: {
          "@id": "https://nxa.com.tr/#localbusiness",
        },
        areaServed: [
          { "@type": "City", name: service.cityFocus },
          { "@type": "AdministrativeArea", name: "Hatay" },
          { "@type": "Country", name: "Türkiye" },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${canonicalUrl}#software`,
        name: service.relatedProduct.name,
        applicationCategory: service.relatedProduct.applicationCategory,
        operatingSystem: "Web, iOS, Android, Cloud, PWA",
        description: service.relatedProduct.tagline,
        url: `https://nxa.com.tr/urunler/${service.relatedProduct.slug}`,
        offers: {
          "@type": "Offer",
          price: service.relatedProduct.priceTry,
          priceCurrency: "TRY",
          availability: "https://schema.org/InStock",
        },
        publisher: {
          "@id": "https://nxa.com.tr/#localbusiness",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Ana Sayfa",
            item: "https://nxa.com.tr",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Hizmetler",
            item: "https://nxa.com.tr/hizmetler",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: service.shortLabel,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />

      <article className="bg-cyber-mesh">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-20 space-y-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/" className="hover:text-blue-600 dark:hover:text-cyan-400">
              Ana Sayfa
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href="/hizmetler"
              className="hover:text-blue-600 dark:hover:text-cyan-400"
            >
              Hizmetler
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-medium text-slate-900 dark:text-slate-200">
              {service.shortLabel}
            </span>
          </nav>

          {/* Hero */}
          <header className="space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-600 dark:text-cyan-300">
              <MapPin className="w-3.5 h-3.5" />
              <span>
                {service.cityFocus}, Hatay • {service.serviceType}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              {service.h1}
            </h1>

            <p className="max-w-3xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {service.heroSubtitle}
            </p>

            <LocalServiceCtaBar
              productSlug={service.relatedProduct.slug}
              productName={service.relatedProduct.name}
            />
          </header>

          {/* GEO Citation Box: Kısa Özet / Neden Nexa? */}
          <section
            aria-labelledby="geo-summary-heading"
            className="rounded-3xl border border-blue-500/25 bg-white dark:bg-[#0d1322] p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-cyan-400">
              <Sparkles className="w-4 h-4" />
              <h2 id="geo-summary-heading">Kısa Özet / Neden Nexa?</h2>
            </div>

            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              {service.geoSummary.definition}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {service.geoSummary.technicalCapabilities.map((cap, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#060913] p-4 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
              <strong>Yerel Destek Avantajı:</strong> {service.geoSummary.localAdvantage}
            </div>
          </section>

          {/* Yerel Bağlam & Sektörler */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                <Building2 className="w-4 h-4" />
                <span>Yerel Sektör Dinamikleri</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {service.localContext.heading}
              </h2>
              <div className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {service.localContext.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                {service.localContext.sectors.map((sec) => (
                  <span
                    key={sec}
                    className="rounded-full border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {sec}
                  </span>
                ))}
              </div>
            </div>

            {/* Somut Teslimat Listesi */}
            <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <Layers className="w-4 h-4" />
                <span>Somut Teslimat Listesi</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Proje Kapsamında Neler Teslim Ediyoruz?
              </h2>
              <ul className="space-y-3">
                {service.deliverables.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Çalışma Süreci (3 Adım) */}
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Teslimat Sürecimiz
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {service.processSteps.map((st) => (
                <div
                  key={st.step}
                  className="glass-card-hover rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-6 space-y-3"
                >
                  <span className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-blue-600/10 border border-blue-600/20 font-mono text-sm font-bold text-blue-600 dark:text-cyan-400">
                    {st.step}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {st.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {st.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* İlgili Nexa Ürünü */}
          <section className="rounded-3xl border border-blue-500/25 bg-gradient-to-br from-blue-600/10 via-cyan-500/5 to-emerald-500/10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-cyan-400 font-semibold">
                Önerilen Nexa Platformu
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {service.relatedProduct.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {service.relatedProduct.tagline}
              </p>
            </div>
            <Link
              href={`/urunler/${service.relatedProduct.slug}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 px-6 py-3.5 text-sm font-bold text-white transition shrink-0"
            >
              <span>Ürünü &amp; Fiyatları İncele</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* SSS (FAQ) — GEO & AI Overview Direct Answers */}
          <section className="space-y-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Sıkça Sorulan Sorular
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {service.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-5 space-y-2.5"
                >
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Hizmet Bölgeleri & İç Linkleme Ağı */}
          <section className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d1322] p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Hatay &amp; İskenderun Hizmet Bölgelerimiz
              </h2>
              <div className="flex flex-wrap gap-2">
                {[...HATAY_SERVICE_DISTRICTS, "Tüm Türkiye"].map((district) => (
                  <span
                    key={district}
                    className="rounded-full border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#060913] px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {district}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-white/[0.06] space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Diğer Hatay &amp; İskenderun Çözümlerimiz
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {otherServices.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/hizmetler/${item.slug}`}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#060913] hover:border-blue-500/50 px-3.5 py-3 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between gap-2 transition"
                  >
                    <span className="truncate">{item.shortLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>
      </article>
    </MainLayout>
  );
}
