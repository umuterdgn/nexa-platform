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
  cta: {
    pill: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    primaryBtn: string;
    secondaryBtn: string;
    card1Title: string;
    card1Desc: string;
    card2Title: string;
    card2Desc: string;
    card3Title: string;
    card3Desc: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    forgotPassword: string;
    submitBtn: string;
    noAccount: string;
    registerLink: string;
    invalidCreds: string;
    unverifiedError: string;
  };
  checkout: {
    orderSummary: string;
    subtotal: string;
    vat: string;
    totalToPay: string;
    paytrTitle: string;
    paytrSubtitle: string;
    liveMode: string;
    testMode: string;
    sslNote: string;
    noCardStored: string;
    instantActivation: string;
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
    cta: {
      pill: "48 SAAT İÇİNDE MİMARİ VE YOL HARİTASI",
      titleStart: "İşletmenizin Dijital Altyapısını",
      titleHighlight: "Bugün Birlikte Kuralım",
      subtitle:
        "48 saat içinde projenizin teknik mimarisini, offline-first veya SAP/Logo entegrasyon fizibilitesini hazırlayalım.",
      primaryBtn: "Strateji Toplantısı Planla",
      secondaryBtn: "Projenizi Planlayalım (48 Saat)",
      card1Title: "48 Saat Mimari Rapor",
      card1Desc: "Kapsamlı teknik analiz ve net yol haritası",
      card2Title: "%100 Kod & IP Devri",
      card2Desc: "Lisans kilidi yok, tüm mülkiyet sizin",
      card3Title: "SLA & Kurumsal Güvence",
      card3Desc: "%99.99 çalışma ve 7/24 teknik destek",
    },
    auth: {
      loginTitle: "Giriş Yap",
      loginSubtitle: "Nexa müşteri panelinize erişin.",
      emailLabel: "E-posta",
      passwordLabel: "Şifre",
      forgotPassword: "Şifremi unuttum",
      submitBtn: "Panele Giriş",
      noAccount: "Hesabınız yok mu?",
      registerLink: "Kayıt olun",
      invalidCreds: "E-posta veya şifre hatalı.",
      unverifiedError: "E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzu kontrol edin.",
    },
    checkout: {
      orderSummary: "Sipariş Özeti",
      subtotal: "Ara Toplam",
      vat: "%20 KDV",
      totalToPay: "Ödenecek Tutar",
      paytrTitle: "PayTR 3D Secure Ödeme Ekranı",
      paytrSubtitle: "Tüm Kredi / Banka Kartları & Taksit",
      liveMode: "Canlı PayTR",
      testMode: "Test / Kurulum Modu",
      sslNote: "256-bit SSL & BDDK Lisanslı PayTR 3D Secure Koruması",
      noCardStored: "Kart bilgileriniz Nexa sunucularında asla saklanmaz",
      instantActivation: "Ödeme anında otomatik lisans ve SSO aktivasyonu",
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
    cta: {
      pill: "ARCHITECTURE & ROADMAP WITHIN 48 HOURS",
      titleStart: "Let's Build Your Digital Infrastructure",
      titleHighlight: "Together Today",
      subtitle:
        "Receive a full technical architecture blueprint, offline-first or SAP/ERP integration feasibility within 48 hours.",
      primaryBtn: "Schedule Strategy Call",
      secondaryBtn: "Plan Your Project (48h)",
      card1Title: "48h Architecture Blueprint",
      card1Desc: "Detailed technical scope and clear milestones",
      card2Title: "100% Source Code & IP",
      card2Desc: "Zero vendor lock-in, full code ownership",
      card3Title: "Enterprise SLA Guarantee",
      card3Desc: "99.99% uptime and dedicated support",
    },
    auth: {
      loginTitle: "Sign In",
      loginSubtitle: "Access your Nexa client portal.",
      emailLabel: "Email",
      passwordLabel: "Password",
      forgotPassword: "Forgot password",
      submitBtn: "Sign In to Portal",
      noAccount: "Don't have an account?",
      registerLink: "Create account",
      invalidCreds: "Invalid email or password.",
      unverifiedError: "Your email is not verified yet. Please check your inbox.",
    },
    checkout: {
      orderSummary: "Order Summary",
      subtotal: "Subtotal",
      vat: "20% VAT",
      totalToPay: "Total Due",
      paytrTitle: "PayTR 3D Secure Checkout",
      paytrSubtitle: "All Credit / Debit Cards & Installments",
      liveMode: "Live PayTR",
      testMode: "Test / Setup Mode",
      sslNote: "256-bit SSL & Licensed PayTR 3D Secure Protection",
      noCardStored: "Your card details are never stored on Nexa servers",
      instantActivation: "Instant license and SSO activation upon payment",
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
    cta: {
      pill: "خطة المعمارية التقنية خلال 48 ساعة",
      titleStart: "لنبنِ البنية الرقمية لشركتك",
      titleHighlight: "معاً اليوم",
      subtitle:
        "نجهز خلال 48 ساعة المخطط التقني لمشروعك ودراسة الربط مع أنظمة ERP و POS والعمل بدون إنترنت.",
      primaryBtn: "احجز اجتماعاً استراتيجياً",
      secondaryBtn: "خطط لمشروعك (48 ساعة)",
      card1Title: "تقرير تقني خلال 48 ساعة",
      card1Desc: "تحليل هندسي شامل وخارطة طريق واضحة",
      card2Title: "ملكية %100 للكود المصدري",
      card2Desc: "بدون قيود ترخيص، جميع الحقوق لشركتك",
      card3Title: "ضمان SLA ودعم فني",
      card3Desc: "جاهزية %99.99 ودعم فني مستمر",
    },
    auth: {
      loginTitle: "تسجيل الدخول",
      loginSubtitle: "ادخل إلى بوابة عملاء Nexa.",
      emailLabel: "البريد الإلكتروني",
      passwordLabel: "كلمة المرور",
      forgotPassword: "نسيت كلمة المرور",
      submitBtn: "دخول إلى البوابة",
      noAccount: "ليس لديك حساب؟",
      registerLink: "إنشاء حساب جديد",
      invalidCreds: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      unverifiedError: "لم يتم تأكيد بريدك الإلكتروني بعد. يرجى التحقق من صندوق الوارد.",
    },
    checkout: {
      orderSummary: "ملخص الطلب",
      subtotal: "المجموع الفرعي",
      vat: "ضريبة القيمة المضافة %20",
      totalToPay: "المبلغ المستحق",
      paytrTitle: "الدفع الآمن PayTR 3D Secure",
      paytrSubtitle: "جميع بطاقات الائتمان والخصم والتقسيط",
      liveMode: "PayTR مباشر",
      testMode: "وضع الاختبار / الإعداد",
      sslNote: "حماية 256-bit SSL و PayTR 3D Secure المرخصة",
      noCardStored: "لا يتم حفظ بيانات بطاقتك أبداً على خوادم Nexa",
      instantActivation: "تفعيل فوري للترخيص والدخول الموحد SSO بعد الدفع",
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
    cta: {
      pill: "ARCHITEKTUR & ROADMAP IN 48 STUNDEN",
      titleStart: "Bauen wir Ihre digitale Infrastruktur",
      titleHighlight: "heute gemeinsam",
      subtitle:
        "Erhalten Sie in 48 Stunden einen klaren Architekturplan inklusive Offline-First- und SAP/ERP-Integrationskonzept.",
      primaryBtn: "Strategiegespräch buchen",
      secondaryBtn: "Projekt planen (48 Std.)",
      card1Title: "48-Std. Architekturbericht",
      card1Desc: "Klare technische Analyse und Meilensteine",
      card2Title: "100 % Quellcode & IP",
      card2Desc: "Kein Vendor-Lock-in, volles Eigentum",
      card3Title: "Enterprise SLA-Garantie",
      card3Desc: "99,99 % Verfügbarkeit und direkter Support",
    },
    auth: {
      loginTitle: "Anmelden",
      loginSubtitle: "Zugang zu Ihrem Nexa-Kundenportal.",
      emailLabel: "E-Mail",
      passwordLabel: "Passwort",
      forgotPassword: "Passwort vergessen",
      submitBtn: "Zum Portal anmelden",
      noAccount: "Noch kein Konto?",
      registerLink: "Registrieren",
      invalidCreds: "E-Mail oder Passwort ungültig.",
      unverifiedError: "Ihre E-Mail wurde noch nicht bestätigt. Bitte prüfen Sie Ihr Postfach.",
    },
    checkout: {
      orderSummary: "Bestellübersicht",
      subtotal: "Zwischensumme",
      vat: "20 % MwSt.",
      totalToPay: "Gesamtbetrag",
      paytrTitle: "PayTR 3D Secure Zahlung",
      paytrSubtitle: "Alle Kredit- & Debitkarten",
      liveMode: "Live PayTR",
      testMode: "Test- / Setup-Modus",
      sslNote: "256-Bit SSL & lizenzierter PayTR 3D Secure Schutz",
      noCardStored: "Kartendaten werden niemals auf Nexa-Servern gespeichert",
      instantActivation: "Sofortige Lizenz- und SSO-Aktivierung nach Zahlung",
    },
  },
};

export const SUPPORTED_LOCALES: NexaLocale[] = ["tr", "en", "ar", "de"];
