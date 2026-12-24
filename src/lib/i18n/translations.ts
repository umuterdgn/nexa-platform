export type NexaLocale = "tr" | "en" | "ar" | "de";

export interface NexaDictionary {
  langName: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
  nav: {
    products: string;
    solutions: string;
    localServices: string;
    resources: string;
    appointment: string;
    stories: string;
    manifesto: string;
    searchPlaceholder: string;
    customerLogin: string;
    customerPortal: string;
    admin: string;
    logout: string;
    bookStrategy: string;
    planProject: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
  };
  mobileBar: {
    home: string;
    products: string;
    services: string;
    quote: string;
    portal: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustNote: string;
  };
  footer: {
    tagline: string;
    status: string;
    platformTitle: string;
    regionalTitle: string;
    companyTitle: string;
    plan48h: string;
    rights: string;
    location: string;
  };
  localSeo: {
    quickSummaryTitle: string;
    deliverablesTitle: string;
    processTitle: string;
    faqTitle: string;
    serviceAreaTitle: string;
    otherServicesTitle: string;
    getQuoteCta: string;
    bookCallCta: string;
    viewProductCta: string;
    breadcrumbHome: string;
    breadcrumbServices: string;
  };
}

export const TRANSLATIONS: Record<NexaLocale, NexaDictionary> = {
  tr: {
    langName: "Türkçe",
    shortLabel: "TR",
    dir: "ltr",
    nav: {
      products: "Ürünler",
      solutions: "Çözümler",
      localServices: "Hatay & İskenderun",
      resources: "Kaynaklar",
      appointment: "Randevu",
      stories: "Başarı Hikayeleri",
      manifesto: "Manifesto",
      searchPlaceholder: "Ara...",
      customerLogin: "Müşteri Girişi",
      customerPortal: "Müşteri Portalı",
      admin: "Admin",
      logout: "Çıkış",
      bookStrategy: "Strateji Toplantısı",
      planProject: "Teklif Al",
      themeSystem: "Sistem",
      themeLight: "Açık",
      themeDark: "Koyu",
    },
    mobileBar: {
      home: "Ana Sayfa",
      products: "Ürünler",
      services: "Hizmetler",
      quote: "Teklif Al",
      portal: "Portal",
    },
    hero: {
      badge: "İskenderun, Hatay Merkezli • Türkiye Geneli B2B SaaS",
      titleLine1: "İşletmeniz İçin Otonom",
      titleHighlight: "Yazılım & SaaS Ekosistemleri",
      subtitle:
        "Nexa ERP, NEXAKASAPOS, Tam Vaktinde ve kuruma özel web/e-ticaret yazılımlarıyla operasyonlarınızı hızlandırın, kayıpları sıfırlayın.",
      primaryCta: "Strateji Toplantısı Planla",
      secondaryCta: "Ürünleri İncele",
      trustNote: "%99.99 Uptime SLA • Offline-First Mimari • Yerel & Uzaktan Destek",
    },
    footer: {
      tagline:
        "İskenderun, Hatay merkezli B2B yazılım mühendisliği: Özel Yazılım, Kurumsal Web, E-Ticaret, NEXAKASAPOS, Nexa ERP ve Tam Vaktinde.",
      status: "Tüm Sistemler Operasyonel — %99.99 Uptime SLA",
      platformTitle: "Platform & Ürünler",
      regionalTitle: "Hatay & İskenderun Hizmetleri",
      companyTitle: "Kurumsal & İletişim",
      plan48h: "48 Saatte Proje Planlama",
      rights: "Tüm hakları saklıdır.",
      location: "İskenderun, Hatay — Türkiye",
    },
    localSeo: {
      quickSummaryTitle: "Kısa Özet / Neden Nexa?",
      deliverablesTitle: "Somut Teslimat Listesi",
      processTitle: "Çalışma Süreci",
      faqTitle: "Sıkça Sorulan Sorular",
      serviceAreaTitle: "Hizmet Verdiğimiz Bölgeler",
      otherServicesTitle: "Diğer Hatay & İskenderun Hizmetlerimiz",
      getQuoteCta: "Ücretsiz Keşif & Teklif Al",
      bookCallCta: "Strateji Toplantısı Planla",
      viewProductCta: "İlgili Nexa Ürününü İncele",
      breadcrumbHome: "Ana Sayfa",
      breadcrumbServices: "Hizmetler",
    },
  },
  en: {
    langName: "English",
    shortLabel: "EN",
    dir: "ltr",
    nav: {
      products: "Products",
      solutions: "Solutions",
      localServices: "Regional Services",
      resources: "Resources",
      appointment: "Book Call",
      stories: "Case Studies",
      manifesto: "Manifesto",
      searchPlaceholder: "Search...",
      customerLogin: "Sign In",
      customerPortal: "Client Portal",
      admin: "Admin",
      logout: "Sign Out",
      bookStrategy: "Book Strategy Call",
      planProject: "Get a Quote",
      themeSystem: "System",
      themeLight: "Light",
      themeDark: "Dark",
    },
    mobileBar: {
      home: "Home",
      products: "Products",
      services: "Services",
      quote: "Quote",
      portal: "Portal",
    },
    hero: {
      badge: "Based in Iskenderun, Hatay • Global B2B SaaS Engineering",
      titleLine1: "Autonomous Software &",
      titleHighlight: "B2B SaaS Ecosystems",
      subtitle:
        "Accelerate operations and eliminate operational leakage with Nexa ERP, NEXAKASAPOS, Tam Vaktinde, and custom web & e-commerce platforms.",
      primaryCta: "Schedule Strategy Call",
      secondaryCta: "Explore Products",
      trustNote: "99.99% Uptime SLA • Offline-First Architecture • Dedicated Support",
    },
    footer: {
      tagline:
        "B2B software engineering headquartered in Iskenderun, Hatay: Custom Software, Corporate Web, E-Commerce, NEXAKASAPOS, Nexa ERP & Tam Vaktinde.",
      status: "All Systems Operational — 99.99% Uptime SLA",
      platformTitle: "Platform & Products",
      regionalTitle: "Hatay & Iskenderun Services",
      companyTitle: "Company & Contact",
      plan48h: "48-Hour Project Blueprint",
      rights: "All rights reserved.",
      location: "Iskenderun, Hatay — Turkey",
    },
    localSeo: {
      quickSummaryTitle: "Executive Summary / Why Nexa?",
      deliverablesTitle: "Concrete Deliverables",
      processTitle: "Delivery Process",
      faqTitle: "Frequently Asked Questions",
      serviceAreaTitle: "Service Areas",
      otherServicesTitle: "More Hatay & Iskenderun Services",
      getQuoteCta: "Request Free Quote",
      bookCallCta: "Schedule Strategy Call",
      viewProductCta: "Explore Related Nexa Product",
      breadcrumbHome: "Home",
      breadcrumbServices: "Services",
    },
  },
  ar: {
    langName: "العربية",
    shortLabel: "AR",
    dir: "rtl",
    nav: {
      products: "المنتجات",
      solutions: "الحلول",
      localServices: "خدمات هاتاي",
      resources: "المصادر",
      appointment: "حجز موعد",
      stories: "قصص النجاح",
      manifesto: "البيان الهندسي",
      searchPlaceholder: "بحث...",
      customerLogin: "تسجيل الدخول",
      customerPortal: "بوابة العملاء",
      admin: "الإدارة",
      logout: "خروج",
      bookStrategy: "اجتماع استراتيجي",
      planProject: "اطلب عرض سعر",
      themeSystem: "النظام",
      themeLight: "فاتح",
      themeDark: "داكن",
    },
    mobileBar: {
      home: "الرئيسية",
      products: "المنتجات",
      services: "الخدمات",
      quote: "عرض سعر",
      portal: "البوابة",
    },
    hero: {
      badge: "مقرنا إسكندرون، هاتاي • حلول برمجية و SaaS للشركات",
      titleLine1: "منظومات برمجية ذكية",
      titleHighlight: "وحلول SaaS متكاملة للأعمال",
      subtitle:
        "ضاعف كفاءة عملياتك مع Nexa ERP و NEXAKASAPOS و Tam Vaktinde وتطوير المواقع والمتاجر الإلكترونية المخصصة.",
      primaryCta: "احجز اجتماعاً استراتيجياً",
      secondaryCta: "استكشف المنتجات",
      trustNote: "جاهزية %99.99 • عمل بدون إنترنت • دعم فني ميداني وعن بُعد",
    },
    footer: {
      tagline:
        "هندسة برمجيات B2B انطلاقاً من إسكندرون، هاتاي: برمجيات مخصصة، مواقع شركات، تجارة إلكترونية، أنظمة كاشير POS و ERP.",
      status: "جميع الأنظمة تعمل بكفاءة — %99.99 SLA",
      platformTitle: "المنصة والمنتجات",
      regionalTitle: "خدمات هاتاي وإسكندرون",
      companyTitle: "الشركة والتواصل",
      plan48h: "خطة المشروع خلال 48 ساعة",
      rights: "جميع الحقوق محفوظة.",
      location: "إسكندرون، هاتاي — تركيا",
    },
    localSeo: {
      quickSummaryTitle: "ملخص سريع / لماذا Nexa؟",
      deliverablesTitle: "المخرجات والتسليمات",
      processTitle: "خطوات العمل",
      faqTitle: "الأسئلة الشائعة",
      serviceAreaTitle: "مناطق الخدمة",
      otherServicesTitle: "خدماتنا الأخرى في هاتاي وإسكندرون",
      getQuoteCta: "اطلب عرض سعر مجاني",
      bookCallCta: "احجز اجتماعاً استراتيجياً",
      viewProductCta: "استكشف منتج Nexa المرتبط",
      breadcrumbHome: "الرئيسية",
      breadcrumbServices: "الخدمات",
    },
  },
  de: {
    langName: "Deutsch",
    shortLabel: "DE",
    dir: "ltr",
    nav: {
      products: "Produkte",
      solutions: "Lösungen",
      localServices: "Regionale Services",
      resources: "Ressourcen",
      appointment: "Termin",
      stories: "Referenzen",
      manifesto: "Manifest",
      searchPlaceholder: "Suchen...",
      customerLogin: "Anmelden",
      customerPortal: "Kundenportal",
      admin: "Admin",
      logout: "Abmelden",
      bookStrategy: "Strategiegespräch",
      planProject: "Angebot anfordern",
      themeSystem: "System",
      themeLight: "Hell",
      themeDark: "Dunkel",
    },
    mobileBar: {
      home: "Start",
      products: "Produkte",
      services: "Services",
      quote: "Angebot",
      portal: "Portal",
    },
    hero: {
      badge: "Hauptsitz Iskenderun, Hatay • B2B SaaS & Software-Architektur",
      titleLine1: "Autonome Software- &",
      titleHighlight: "B2B-SaaS-Ökosysteme",
      subtitle:
        "Beschleunigen Sie Ihre Abläufe mit Nexa ERP, NEXAKASAPOS, Tam Vaktinde sowie maßgeschneiderten Web- und E-Commerce-Systemen.",
      primaryCta: "Strategiegespräch buchen",
      secondaryCta: "Produkte entdecken",
      trustNote: "99,99 % Uptime-SLA • Offline-First • Persönlicher Support",
    },
    footer: {
      tagline:
        "B2B-Softwareentwicklung aus Iskenderun, Hatay: Individualsoftware, Unternehmenswebsites, E-Commerce, NEXAKASAPOS, Nexa ERP & CRM.",
      status: "Alle Systeme betriebsbereit — 99,99 % SLA",
      platformTitle: "Plattform & Produkte",
      regionalTitle: "Hatay & Iskenderun Services",
      companyTitle: "Unternehmen & Kontakt",
      plan48h: "Projektplanung in 48 Std.",
      rights: "Alle Rechte vorbehalten.",
      location: "Iskenderun, Hatay — Türkei",
    },
    localSeo: {
      quickSummaryTitle: "Kurzfassung / Warum Nexa?",
      deliverablesTitle: "Konkrete Leistungen",
      processTitle: "Projektablauf",
      faqTitle: "Häufig gestellte Fragen",
      serviceAreaTitle: "Einsatzgebiete",
      otherServicesTitle: "Weitere Services in Hatay & Iskenderun",
      getQuoteCta: "Kostenloses Angebot anfordern",
      bookCallCta: "Strategiegespräch buchen",
      viewProductCta: "Passendes Nexa-Produkt ansehen",
      breadcrumbHome: "Startseite",
      breadcrumbServices: "Leistungen",
    },
  },
};

export const SUPPORTED_LOCALES: NexaLocale[] = ["tr", "en", "ar", "de"];
