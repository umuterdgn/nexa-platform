import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { LocaleProvider } from "@/components/providers/LocaleProvider";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { StrategyCallModal } from "@/components/modals/StrategyCallModal";
import "./globals.css";

// High-Performance Zero-Network CSS Variables (Core Web Vitals & Sandbox Build Optimization)
const inter = { variable: "--font-inter" };
const poppins = { variable: "--font-poppins" };

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://nxa.com.tr"),
  title: {
    default: "Nexa | Otonom Ekosistemler & B2B SaaS ve Özel Yazılım Mimarisi",
    template: "%s | Nexa",
  },
  description:
    "Sıradan yazılımları unutun. Nexa ERP, Tam Vaktinde ve NexaEdu gibi sektörel SaaS ürünlerimizle operasyonlarınızı hızlandırın veya kurumunuza özel (Custom) web/mobil çözümlerle pazarınızı domine edin.",
  keywords: [
    "Nexa",
    "Umut Erdoğan",
    "Kurumsal özel yazılım",
    "B2B SaaS",
    "Nexa ERP",
    "Tam Vaktinde",
    "NexaEdu",
    "Özel Yazılım Geliştirme",
    "Mobil Uygulama Geliştirme",
    "Next.js Yazılım Ajansı",
    "React Native",
    "Enterprise Resource Planning",
    "Otonom Yazılım Mimarisi",
  ],
  authors: [{ name: "Umut Erdoğan", url: "https://nxa.com.tr" }],
  creator: "Umut Erdoğan",
  publisher: "Nexa",
  alternates: {
    canonical: "https://nxa.com.tr",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://nxa.com.tr",
    title: "Nexa | Otonom Ekosistemler & B2B SaaS ve Özel Yazılım Mimarisi",
    description:
      "Nexa ERP, Tam Vaktinde ve NexaEdu gibi sektörel SaaS ürünlerimizle operasyonlarınızı hızlandırın veya kurumunuza özel web/mobil çözümlerle pazarınızı domine edin.",
    siteName: "Nexa",
    images: [
      {
        url: "https://nxa.com.tr/og-image.png",
        width: 1200,
        height: 630,
        alt: "Nexa - Otonom Ekosistemler & B2B SaaS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexa | Otonom Ekosistemler & B2B SaaS",
    description:
      "Sıradan yazılımları unutun. İşletmeniz için otonom ekosistemler ve kuruma özel çözümler inşa ediyoruz.",
    creator: "@umuterdogan",
    images: ["https://nxa.com.tr/og-image.png"],
  },
};

// Strict GEO & SEO JSON-LD Schema: Organization, LocalBusiness / ProfessionalService, Person, and WebSite
const organizationAndPersonSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "ProfessionalService"],
      "@id": "https://nxa.com.tr/#localbusiness",
      "name": "Nexa",
      "url": "https://nxa.com.tr",
      "image": "https://nxa.com.tr/icon-512.png",
      "logo": "https://nxa.com.tr/icon-512.png",
      "email": "info@nxa.com.tr",
      "priceRange": "₺₺₺",
      "description":
        "İskenderun, Hatay merkezli yazılım firması Nexa: Özel Yazılım, Kurumsal Web Sitesi, E-Ticaret Altyapıları, Kasa/POS & Restoran Sistemleri (NEXAKASAPOS), İnşaat/Şantiye ERP (Nexa ERP) ve Randevu & CRM (Tam Vaktinde).",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "İskenderun",
        "addressRegion": "Hatay",
        "addressCountry": "TR",
      },
      "areaServed": [
        { "@type": "City", "name": "İskenderun" },
        { "@type": "City", "name": "Antakya" },
        { "@type": "City", "name": "Arsuz" },
        { "@type": "City", "name": "Payas" },
        { "@type": "City", "name": "Dörtyol" },
        { "@type": "City", "name": "Belen" },
        { "@type": "City", "name": "Erzin" },
        { "@type": "City", "name": "Kırıkhan" },
        { "@type": "City", "name": "Reyhanlı" },
        { "@type": "City", "name": "Samandağ" },
        { "@type": "AdministrativeArea", "name": "Hatay" },
        { "@type": "Country", "name": "Türkiye" },
      ],
      "sameAs": [
        "https://github.com/umuterdgn",
        "https://www.linkedin.com/in/umuterdgn",
      ],
    },
    {
      "@type": "SoftwareCompany",
      "@id": "https://nxa.com.tr/#organization",
      "name": "Nexa",
      "legalName": "Nexa Yazılım Teknolojileri",
      "alternateName": ["Nexa Yazılım", "Nexa Software", "nxa.com.tr"],
      "url": "https://nxa.com.tr",
      "logo": "https://nxa.com.tr/icon-512.png",
      "description":
        "Nexa (nxa.com.tr): İskenderun, Hatay merkezli B2B yazılım ve SaaS şirketi. Özel yazılım, kurumsal web sitesi, e-ticaret altyapıları, NEXAKASAPOS kasa/restoran POS, Nexa ERP inşaat/şantiye ERP ve Tam Vaktinde randevu & CRM sistemleri.",
      "founder": {
        "@id": "https://nxa.com.tr/#founder",
      },
      "knowsAbout": [
        "İskenderun yazılım firması",
        "Hatay yazılım firması",
        "İskenderun web sitesi",
        "Hatay web tasarım",
        "Hatay e-ticaret sitesi",
        "NEXAKASAPOS",
        "Nexa ERP",
        "Tam Vaktinde",
        "Özel Yazılım Geliştirme",
        "Çevrimdışı Şantiye ERP",
        "Dexie.js Offline-First PWA",
        "SAP & OData Entegrasyonu",
      ],
    },
    {
      "@type": "Person",
      "@id": "https://nxa.com.tr/#founder",
      "name": "Umut Erdoğan",
      "jobTitle": "Founder & Lead Software Engineer",
      "worksFor": {
        "@id": "https://nxa.com.tr/#organization",
      },
      "alumniOf": "İskenderun Teknik Üniversitesi",
      "knowsAbout": [
        "Umut Erdoğan",
        "Nexa",
        "Nexa ERP",
        "NEXAKASAPOS",
        "Full-Stack Software Architecture",
        "B2B SaaS Engineering",
        "Offline-First PWA",
        "Next.js & React Native",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://nxa.com.tr/#website",
      "url": "https://nxa.com.tr",
      "name": "Nexa — Özel Yazılım, Web, E-Ticaret, POS ve ERP Ekosistemi",
      "description":
        "İskenderun, Hatay merkezli Nexa: Özel yazılım, kurumsal web sitesi, e-ticaret, NEXAKASAPOS, Nexa ERP ve Tam Vaktinde.",
      "publisher": {
        "@id": "https://nxa.com.tr/#organization",
      },
      "inLanguage": ["tr-TR", "en-US", "ar-SA", "de-DE"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaMeasurementId =
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-NEXA2026B2B";

  return (
    <html lang="tr" className="scroll-smooth" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${poppins.variable} min-h-screen font-sans antialiased selection:bg-blue-500/25`}
      >
        {/* Zero-FOUC System Theme & Locale Bootstrap */}
        <script
          id="nexa-theme-locale-init"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('nexa_theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d){r.classList.add('dark');r.classList.remove('light');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.classList.add('light');r.style.colorScheme='light';}var l=localStorage.getItem('nexa_locale');if(!l){var n=(navigator.language||'tr').toLowerCase().split('-')[0];l=['tr','en','ar','de'].indexOf(n)>=0?n:'tr';}r.lang=l;r.dir=l==='ar'?'rtl':'ltr';}catch(e){}})();`,
          }}
        />
        {/* Organization & Person Schema.org JSON-LD (Body içinde hydration-safe enjeksiyon) */}
        <script
          id="organization-schema-ldjson"
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationAndPersonSchema),
          }}
        />

        {/* Google Analytics 4 (GA4) Canlı Ziyaretçi & Trafik Takibi (Next.js AfterInteractive) */}
        {gaMeasurementId && (
          <>
            <Script
              id="ga4-gtag-src"
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
            />
            <Script
              id="ga4-gtag-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaMeasurementId}', {
                    page_path: window.location.pathname,
                    transport_type: 'beacon'
                  });
                `,
              }}
            />
          </>
        )}

        <ThemeProvider>
          <LocaleProvider>
            <SessionProvider>
              <Navbar />
              {children}
              <MobileBottomBar />
              <CommandPalette />
              <StrategyCallModal />
            </SessionProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
