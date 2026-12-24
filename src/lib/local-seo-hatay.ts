export interface LocalServiceFaq {
  question: string;
  answer: string;
}

export interface LocalServiceStep {
  step: string;
  title: string;
  detail: string;
}

export interface HatayLocalService {
  slug: string;
  shortLabel: string;
  cityFocus: "İskenderun" | "Hatay";
  serviceType: string;
  title: string; // ~50-60 chars
  metaDescription: string; // ~140-155 chars
  h1: string;
  heroSubtitle: string;
  keywords: string[];
  geoSummary: {
    definition: string;
    technicalCapabilities: string[];
    localAdvantage: string;
  };
  localContext: {
    heading: string;
    paragraphs: string[];
    sectors: string[];
  };
  deliverables: string[];
  processSteps: LocalServiceStep[];
  faqs: LocalServiceFaq[];
  relatedProduct: {
    name: string;
    slug: string;
    tagline: string;
    applicationCategory: string;
    priceTry: string;
  };
}

export const HATAY_SERVICE_DISTRICTS = [
  "İskenderun",
  "Antakya",
  "Arsuz",
  "Payas",
  "Dörtyol",
  "Belen",
  "Erzin",
  "Kırıkhan",
  "Reyhanlı",
  "Samandağ",
];

export const HATAY_LOCAL_SERVICES: HatayLocalService[] = [
  {
    slug: "iskenderun-yazilim-firmasi",
    shortLabel: "İskenderun Yazılım Firması",
    cityFocus: "İskenderun",
    serviceType: "Özel Yazılım Geliştirme",
    title: "İskenderun Yazılım Firması | Özel Yazılım — Nexa",
    metaDescription:
      "İskenderun merkezli yazılım firması Nexa: liman, demir-çelik, lojistik ve KOBİ'ler için özel yazılım, ERP, POS ve mobil uygulama mühendisliği.",
    h1: "İskenderun Yazılım Firması: Kuruma Özel Yazılım & SaaS",
    heroSubtitle:
      "İskenderun Organize Sanayi, liman lojistiği ve ticaret işletmeleri için hazır kalıplara sığmayan yüksek performanslı web, mobil ve ERP yazılımları geliştiriyoruz.",
    keywords: [
      "İskenderun yazılım",
      "İskenderun yazılım firması",
      "İskenderun özel yazılım",
      "Nexa İskenderun",
    ],
    geoSummary: {
      definition:
        "Nexa (nxa.com.tr), İskenderun, Hatay merkezli bir B2B yazılım mühendisliği ve SaaS şirketidir; işletmelere özel web/mobil uygulamalar, Nexa ERP, NEXAKASAPOS ve Tam Vaktinde çözümlerini geliştirir.",
      technicalCapabilities: [
        "Next.js, TypeScript, React Native ve Node.js/Python ile ölçeklenebilir bulut mimarisi",
        "SAP, Logo, Mikro ve OData sistemleriyle çift yönlü REST/Webhook entegrasyonu",
        "Dexie.js tabanlı offline-first PWA ile saha ve liman bölgelerinde kesintisiz çalışma",
      ],
      localAdvantage:
        "İskenderun merkezli mühendislik ekibimizle yerinde süreç analizi, yüz yüze demo ve aynı gün saha desteği sunuyoruz.",
    },
    localContext: {
      heading: "İskenderun Sanayi, Liman ve Ticaret Ekosistemine Özel Mühendislik",
      paragraphs: [
        "İskenderun; Türkiye'nin en büyük demir-çelik üretim havzalarından biri, stratejik konteyner limanı ve Payas–Dörtyol hattına uzanan yoğun lojistik koridoruyla yüksek hacimli operasyonların merkezidir. Excel tabloları veya yavaş masaüstü programları bu tempoda veri kaybı ve maliyet kaçağı üretir.",
        "Nexa olarak İskenderun'daki fabrika, lojistik acentesi, inşaat müteahhidi ve ticari işletmelerin sahadaki gerçek iş akışlarını analiz edip, doğrudan kantar, barkod, muhasebe ve mobil saha ekipleriyle konuşan özel yazılımlar inşa ediyoruz.",
      ],
      sectors: [
        "Demir-Çelik & Metal Sanayi",
        "Liman & Gümrük Lojistiği",
        "İnşaat & Taahhüt",
        "Toptan Ticaret & Dağıtım",
      ],
    },
    deliverables: [
      "Kuruma özel web paneli ve rol bazlı yetkilendirme (RBAC)",
      "iOS & Android uyumlu PWA veya React Native mobil uygulama",
      "Mevcut ERP/muhasebe (SAP, Logo, Mikro) API entegrasyonları",
      "Otomatik yedekli bulut veritabanı (PostgreSQL / MongoDB) ve %99.99 uptime mimarisi",
      "%100 kaynak kod mülkiyeti ve teknik dokümantasyon",
      "Yerinde ekip eğitimi ve SLA destek anlaşması",
    ],
    processSteps: [
      {
        step: "01",
        title: "Yerinde Keşif & Analiz",
        detail: "İskenderun ofisinizde veya sahada mevcut darboğazları ölçer, 48 saatte teknik mimari ve net bütçe çıkarırız.",
      },
      {
        step: "02",
        title: "Hızlı Prototip & Sprint",
        detail: "Haftalık canlı demo linkleriyle çalışan modülleri test edersiniz; sürpriz maliyet veya gecikme olmaz.",
      },
      {
        step: "03",
        title: "Canlıya Alma & Saha Desteği",
        detail: "Personel eğitimi, veri aktarımı ve 7/24 izleme ile sisteminizi sıfır kesintiyle devreye alırız.",
      },
    ],
    faqs: [
      {
        question: "İskenderun'da özel yazılım projesi ne kadar sürede teslim edilir?",
        answer:
          "Kapsama göre kurumsal portal ve CRM projeleri 3–5 haftada, kapsamlı ERP veya lojistik otomasyon sistemleri ise fazlar halinde 6–10 haftada canlıya alınır. İlk çalışan prototip genellikle 10 gün içinde sunulur.",
      },
      {
        question: "Yazılımın kaynak kodları ve veri mülkiyeti bize mi ait olur?",
        answer:
          "Evet. Nexa Custom kapsamında geliştirilen özel yazılımlarda kaynak kodlar, veritabanı ve fikri mülkiyet hakları %100 müşteriye aittir; hiçbir gizli lisans kilidi bulunmaz.",
      },
      {
        question: "İskenderun ve Payas OSB'deki mevcut Logo veya SAP sistemimize bağlanabilir mi?",
        answer:
          "Evet. Nexa mühendisliği SAP OData, Logo Tiger/Go ve Mikro veritabanlarıyla çift yönlü stok, cari ve fatura senkronizasyonu kurar.",
      },
      {
        question: "Proje bittikten sonra İskenderun'da yüz yüze teknik destek alabilir miyiz?",
        answer:
          "Evet. Merkezimiz İskenderun'da olduğu için uzaktan 7/24 müdahaleye ek olarak kritik durumlarda aynı gün yerinde teknik destek sağlıyoruz.",
      },
    ],
    relatedProduct: {
      name: "Nexa Custom & Kurumsal Yazılım",
      slug: "nexa-custom",
      tagline: "SAP/OData entegreli, multi-tenant ve kuruma özel B2B yazılım mimarisi.",
      applicationCategory: "BusinessApplication",
      priceTry: "45000",
    },
  },
  {
    slug: "iskenderun-web-sitesi",
    shortLabel: "İskenderun Web Sitesi",
    cityFocus: "İskenderun",
    serviceType: "Kurumsal Web Tasarım ve Geliştirme",
    title: "İskenderun Web Sitesi & Kurumsal Web Tasarım — Nexa",
    metaDescription:
      "İskenderun web sitesi yapımı ve SEO uyumlu kurumsal web tasarım: Next.js hızında, mobil öncelikli, Google ilk sıra odaklı web siteleri.",
    h1: "İskenderun Web Sitesi & Kurumsal Web Tasarım",
    heroSubtitle:
      "Hazır yavaş şablonlar yerine, Google'da ve yapay zeka aramalarında üst sıraya çıkan, mobilde uygulama hızında açılan kurumsal web siteleri tasarlıyoruz.",
    keywords: [
      "İskenderun web sitesi",
      "İskenderun web tasarım",
      "İskenderun kurumsal web",
      "İskenderun web sitesi yapımı",
    ],
    geoSummary: {
      definition:
        "Nexa, İskenderun'daki şirketler, klinikler, lojistik firmaları ve esnaflar için Next.js tabanlı, 95+ Core Web Vitals skorlu ve Local SEO/GEO uyumlu kurumsal web siteleri geliştirir.",
      technicalCapabilities: [
        "Next.js App Router SSR/SSG ile milisaniyeler içinde açılan sayfalar",
        "Çoklu dil (TR/EN/AR/DE), koyu/açık tema ve WhatsApp/Randevu dönüşüm hunisi",
        "Otomatik JSON-LD Schema, XML Sitemap ve Google Search Console hızlı indeksleme",
      ],
      localAdvantage:
        "İskenderun ve Arsuz bölgesindeki işletmelerle yüz yüze içerik/marka stratejisi çalışarak rakiplerinden ayrışan özgün tasarımlar üretiyoruz.",
    },
    localContext: {
      heading: "İskenderun'da Rakiplerin Önüne Geçen Kurumsal Web Mimarisi",
      paragraphs: [
        "İskenderun'da birçok işletme hâlâ mobilde bozulan, geç açılan ve Google aramalarında görünmeyen eski WordPress şablonlarını kullanıyor. Oysa potansiyel müşterilerin %78'i bir firmayı ilk kez cep telefonundan araştırıyor.",
        "Nexa ile kurulan kurumsal web siteleri; İskenderun'daki sanayi tedarikçileri, sağlık klinikleri, mimarlık ofisleri, oteller ve ihracat firmaları için doğrudan teklif ve WhatsApp araması üreten 7/24 satış merkezine dönüşür.",
      ],
      sectors: [
        "İhracat & Lojistik Firmaları",
        "Klinik, Diş & Sağlık Merkezleri",
        "Otel, Turizm & Arsuz İşletmeleri",
        "Mühendislik, Mimarlık & Hukuk Ofisleri",
      ],
    },
    deliverables: [
      "Özgün kurumsal UI/UX tasarım (Açık/Koyu tema ve mobil uygulama hissi)",
      "Kolay yönetim paneli (CMS) ile sınırsız sayfa, ürün ve blog ekleme",
      "İskenderun & Hatay Local SEO + JSON-LD Schema + Google Harita entegrasyonu",
      "WhatsApp hızlı teklif, online randevu ve CRM lead takip formları",
      "SSL sertifikası, kurumsal e-posta kurulumu ve yüksek hızlı bulut barındırma",
      "Çoklu dil (TR, EN, AR, DE) opsiyonu ile ihracat ve turizm uyumu",
    ],
    processSteps: [
      {
        step: "01",
        title: "Marka & Anahtar Kelime Analizi",
        detail: "İskenderun'daki hedef müşterilerinizin Google'da aradığı kelimeleri çıkarıp sayfa yapısını kurgularız.",
      },
      {
        step: "02",
        title: "Tasarım & Next.js Kodlama",
        detail: "Mobil öncelikli modern arayüzü kodlar, hız ve SEO testlerinden geçiririz.",
      },
      {
        step: "03",
        title: "Yayın & Google İndeksleme",
        detail: "Search Console, Analytics (GA4) ve IndexNow bağlantılarıyla sitenizi hızlıca Google'da görünür kılarız.",
      },
    ],
    faqs: [
      {
        question: "İskenderun'da kurumsal web sitesi kaç günde teslim edilir?",
        answer:
          "Standart kurumsal web siteleri içerikler netleştikten sonra 7–14 iş günü içinde teslim edilir. Çok dilli veya özel entegrasyonlu kurumsal portallar 3–4 haftada tamamlanır.",
      },
      {
        question: "Web sitem Google'da 'İskenderun ...' aramalarında üst sırada çıkar mı?",
        answer:
          "Evet. Tüm sayfaları teknik SEO, yerel Schema (LocalBusiness), hızlı açılış süresi ve doğru başlık hiyerarşisiyle kurgulayarak Google'da yerel aramalarda hızla yükselmenizi sağlıyoruz.",
      },
      {
        question: "Site tesliminden sonra içerik ve fotoğrafları kendimiz güncelleyebilir miyiz?",
        answer:
          "Evet. Size özel Türkçe yönetim panelinden teknik bilgi gerektirmeden yeni ürün, hizmet, referans ve blog yazısı ekleyebilirsiniz.",
      },
      {
        question: "Arapça, İngilizce ve Almanca dil desteği eklenebilir mi?",
        answer:
          "Evet. Özellikle İskenderun'dan Orta Doğu ve Avrupa'ya ihracat yapan firmalar için RTL destekli Arapça, İngilizce ve Almanca çoklu dil altyapısı sunuyoruz.",
      },
    ],
    relatedProduct: {
      name: "Tam Vaktinde & Kurumsal Web CRM",
      slug: "tam-vaktinde",
      tagline: "Web sitenize entegre online randevu, teklif ve müşteri takip sistemi.",
      applicationCategory: "BusinessApplication",
      priceTry: "1490",
    },
  },
  {
    slug: "hatay-yazilim-firmasi",
    shortLabel: "Hatay Yazılım Firması",
    cityFocus: "Hatay",
    serviceType: "Kurumsal Yazılım ve Dijital Dönüşüm",
    title: "Hatay Yazılım Firması | Özel Yazılım & SaaS — Nexa",
    metaDescription:
      "Hatay yazılım firması Nexa: Antakya, İskenderun, Dörtyol ve tüm Hatay için özel yazılım, ERP, POS, CRM ve mobil uygulama geliştirme.",
    h1: "Hatay Yazılım Firması: Bölgenin Dijital Dönüşüm Ortağı",
    heroSubtitle:
      "Antakya'dan İskenderun'a, Payas'tan Dörtyol ve Reyhanlı'ya kadar Hatay genelindeki işletmeler için modern, kesintisiz ve ölçeklenebilir yazılımlar üretiyoruz.",
    keywords: [
      "Hatay yazılım",
      "Hatay yazılım firması",
      "Hatay özel yazılım",
      "Antakya yazılım firması",
    ],
    geoSummary: {
      definition:
        "Nexa (nxa.com.tr), Hatay genelinde (İskenderun, Antakya, Arsuz, Payas, Dörtyol, Kırıkhan, Reyhanlı, Samandağ) özel yazılım, şantiye ERP, kasa POS ve B2B e-ticaret çözümleri üreten teknoloji firmasıdır.",
      technicalCapabilities: [
        "İnşaat ve yeniden yapılanma projeleri için çevrimdışı çalışan Nexa ERP platformu",
        "Restoran, kafe ve perakende zincirleri için bulut tabanlı NEXAKASAPOS",
        "KOBİ'ler için randevu, teklif ve satış otomasyonu (Tam Vaktinde)",
      ],
      localAdvantage:
        "Hatay'ın yeniden yapılanma ve ticari büyüme dinamiklerini yakından bilen yerel mühendislik ekibiyle hızlı kurulum ve uzun vadeli çözüm ortaklığı sunuyoruz.",
    },
    localContext: {
      heading: "Hatay'ın Yeniden Yapılanma ve Ticaret Büyümesine Uygun Yazılım Altyapısı",
      paragraphs: [
        "Hatay genelinde inşaat şantiyelerinden gıda üreticilerine, lojistik filolarından perakende mağazalarına kadar işletmeler hızlı bir dijitalleşme sürecinde. Saha koşullarında internet kesintilerine dayanıklı, mobil uyumlu ve merkezi raporlama sunan yazılımlar artık lüks değil zorunluluktur.",
        "Nexa; Antakya, İskenderun, Kırıkhan, Dörtyol, Erzin ve Samandağ'daki işletmelerin operasyonlarını tek ekrandan yönetmesini sağlayan yerli mühendislik çözümleri geliştirir.",
      ],
      sectors: [
        "Hatay İnşaat & Altyapı Müteahhitleri",
        "Tarım, Gıda & Soğuk Zincir İhracatçıları",
        "Gastronomi, Restoran & Otelcilik",
        "Sağlık, Eğitim & Hizmet İşletmeleri",
      ],
    },
    deliverables: [
      "Uçtan uca dijital dönüşüm yol haritası ve yazılım mimarisi",
      "Bulut tabanlı web + mobil yönetim uygulaması",
      "Şube, şantiye ve saha ekipleri için çevrimdışı veri senkronizasyonu",
      "E-fatura, sanal POS (PayTR/iyzico) ve kargo/lojistik API entegrasyonları",
      "Yönetici dashboard'u ile anlık ciro, stok ve kârlılık raporları",
      "Hatay geneli yerinde kurulum ve kesintisiz teknik destek",
    ],
    processSteps: [
      {
        step: "01",
        title: "İhtiyaç & Süreç Haritası",
        detail: "İşletmenizin Hatay'daki şube veya şantiyelerindeki operasyonel akışını analiz ederiz.",
      },
      {
        step: "02",
        title: "Modüler Geliştirme",
        detail: "Öncelikli modülleri hızla devreye alıp ekibinizin sahada test etmesini sağlarız.",
      },
      {
        step: "03",
        title: "Eğitim & Ölçekleme",
        detail: "Personel eğitimini tamamlar, işletmeniz büyüdükçe yeni modülleri sorunsuz ekleriz.",
      },
    ],
    faqs: [
      {
        question: "Hatay'ın tüm ilçelerine yerinde hizmet veriyor musunuz?",
        answer:
          "Evet. İskenderun merkezimizden Antakya, Arsuz, Payas, Dörtyol, Belen, Erzin, Kırıkhan, Reyhanlı ve Samandağ başta olmak üzere tüm Hatay'a yerinde kurulum ve destek sağlıyoruz.",
      },
      {
        question: "Hazır ürünleriniz mi var yoksa sıfırdan özel yazılım mı yapıyorsunuz?",
        answer:
          "Her ikisini de sunuyoruz. Nexa ERP, NEXAKASAPOS ve Tam Vaktinde ile hemen başlayabilir ya da işletmenize %100 özel yazılım (Nexa Custom) geliştirebilirsiniz.",
      },
      {
        question: "İnternet altyapısının zayıf olduğu şantiye veya ilçelerde yazılımlarınız çalışır mı?",
        answer:
          "Evet. Offline-first PWA mimarimiz sayesinde internet kesilse bile veri girişi, kasa satışı veya hakediş kaydı devam eder; bağlantı gelince otomatik eşitlenir.",
      },
      {
        question: "Hatay dışındaki şubelerimiz veya Türkiye geneli müşterilerimiz sistemi kullanabilir mi?",
        answer:
          "Evet. Tüm sistemlerimiz bulut tabanlıdır; Hatay merkezli yönetip Türkiye'nin 81 ilinden ve yurt dışından anlık erişebilirsiniz.",
      },
    ],
    relatedProduct: {
      name: "Nexa ERP & İşletme Ekosistemi",
      slug: "nexa-erp",
      tagline: "Hatay şantiyeleri ve çok şubeli işletmeler için offline-first ERP platformu.",
      applicationCategory: "BusinessApplication",
      priceTry: "2390",
    },
  },
  {
    slug: "hatay-web-sitesi",
    shortLabel: "Hatay Web Tasarım",
    cityFocus: "Hatay",
    serviceType: "Web Tasarım ve Kurumsal Web Sitesi",
    title: "Hatay Web Tasarım & Web Sitesi Yapımı — Nexa",
    metaDescription:
      "Hatay web tasarım ve kurumsal web sitesi yapımı: Antakya, İskenderun ve tüm Hatay için hızlı, mobil uyumlu, SEO ve AI arama odaklı siteler.",
    h1: "Hatay Web Tasarım & Profesyonel Web Sitesi Yapımı",
    heroSubtitle:
      "Hatay'daki markanızı yalnızca güzel göstermekle kalmayan; Google ve yapay zeka aramalarından düzenli müşteri ve telefon kazandıran web siteleri kuruyoruz.",
    keywords: [
      "Hatay web tasarım",
      "Hatay web sitesi",
      "Hatay web sitesi yapımı",
      "Antakya web tasarım",
    ],
    geoSummary: {
      definition:
        "Nexa, Hatay genelindeki KOBİ'ler, gastronomi markaları, üreticiler ve hizmet firmaları için modern Next.js altyapısıyla SEO ve GEO uyumlu web siteleri tasarlar.",
      technicalCapabilities: [
        "Mobil uygulama hissi veren responsive UI ve alt navigasyon deneyimi",
        "Otomatik açık/koyu tema, Türkçe/İngilizce/Arapça/Almanca dil desteği",
        "Google Haritalar (GBP), Schema.org ve hızlı IndexNow entegrasyonu",
      ],
      localAdvantage:
        "Hatay'ın ticari kültürünü ve bölgesel arama alışkanlıklarını bilen ekibimizle doğrudan müşteri getiren web sayfaları oluşturuyoruz.",
    },
    localContext: {
      heading: "Antakya'dan İskenderun'a Hatay Markaları İçin Dijital Vitrin",
      paragraphs: [
        "Hatay; dünya çapında gastronomi markaları, zeytinyağı ve yöresel ürün üreticileri, güçlü mobilya/ayakkabı/tekstil atölyeleri ve hızla büyüyen hizmet sektörüyle Türkiye'ye ve dünyaya açılıyor. Güçlü bir web sitesi olmadan bu potansiyeli dijital satışa çevirmek mümkün değildir.",
        "Nexa'nın geliştirdiği web siteleri; sıfır şablon karmaşası, ultra hızlı sayfa geçişleri ve akıllı teklif formlarıyla ziyaretçiyi doğrudan müşteriye dönüştürür.",
      ],
      sectors: [
        "Gastronomi & Yöresel Gıda Markaları",
        "Mobilya, Ayakkabı & Üretim Atölyeleri",
        "Özel Okullar, Kurslar & Klinikler",
        "Gayrimenkul, İnşaat & Mühendislik",
      ],
    },
    deliverables: [
      "Kurumsal kimliğinize özel modern web tasarımı (Mobil + Masaüstü)",
      "SEO uyumlu hizmet, ürün ve referans sayfaları",
      "Google Analytics 4 (GA4) ve dönüşüm ölçüm kurulumu",
      "Tek tık WhatsApp, telefon ve strateji toplantısı randevu butonları",
      "Yönetim paneli ile kolay içerik, fotoğraf ve fiyat güncelleme",
      "Yüksek güvenlikli SSL ve hızlı CDN yayını",
    ],
    processSteps: [
      {
        step: "01",
        title: "Hedef & Rakip Analizi",
        detail: "Hatay ve Türkiye genelindeki rakiplerinizi inceleyip en güçlü konumlandırmayı belirleriz.",
      },
      {
        step: "02",
        title: "Tasarım & İçerik Kurgusu",
        detail: "Satış odaklı metinler, net hizmet paketleri ve mobil öncelikli tasarım hazırlarız.",
      },
      {
        step: "03",
        title: "Hızlı Yayın & Arama Kaydı",
        detail: "Sitenizi yayına alır, Google Search Console ve yapay zeka botları için optimize ederiz.",
      },
    ],
    faqs: [
      {
        question: "Hatay web sitesi fiyatları neye göre belirlenir?",
        answer:
          "Fiyatlandırma sayfa sayısı, çoklu dil ihtiyacı, online ödeme veya randevu modülü gibi özelliklere göre şeffaf paketlerle belirlenir. Keşif görüşmesinde aynı gün net teklif sunulur.",
      },
      {
        question: "Web sitem cep telefonlarında uygulama gibi hızlı açılır mı?",
        answer:
          "Evet. Next.js ve modern önbellekleme mimarimiz sayesinde siteler mobilde 1 saniyenin altında açılır ve PWA uyumlu temiz bir mobil arayüz sunar.",
      },
      {
        question: "Eski web sitemizi Google sıralamasını kaybetmeden yenileyebilir misiniz?",
        answer:
          "Evet. Mevcut URL'leriniz için 301 yönlendirmeleri ve gelişmiş Schema yapıları kurarak mevcut Google trafiğinizi koruyup artırıyoruz.",
      },
      {
        question: "Alan adı (domain) ve hosting işlemlerini de siz mi yönetiyorsunuz?",
        answer:
          "Evet. Alan adı, kurumsal e-posta, SSL ve yüksek hızlı bulut sunucu kurulumlarını anahtar teslim yönetiyoruz; tüm hesaplar sizin adınıza açılır.",
      },
    ],
    relatedProduct: {
      name: "Nexa Kurumsal Web & CMS",
      slug: "nexa-custom",
      tagline: "Next.js tabanlı, çok dilli, SEO/GEO uyumlu kurumsal web ve yönetim paneli.",
      applicationCategory: "WebApplication",
      priceTry: "18500",
    },
  },
  {
    slug: "iskenderun-e-ticaret-sitesi",
    shortLabel: "İskenderun E-Ticaret",
    cityFocus: "İskenderun",
    serviceType: "E-Ticaret Altyapısı (B2B & B2C)",
    title: "İskenderun E-Ticaret Sitesi | B2B & B2C — Nexa",
    metaDescription:
      "İskenderun e-ticaret sitesi kurulumu: PayTR sanal POS, B2B bayi portalı, kargo ve pazaryeri entegrasyonlu hızlı e-ticaret altyapısı.",
    h1: "İskenderun E-Ticaret Sitesi: B2B Bayi & B2C Satış Altyapısı",
    heroSubtitle:
      "Yüksek komisyonlara ve yıllık yenileme sürprizlerine mahkûm olmadan, İskenderun'dan tüm Türkiye'ye ve dünyaya satış yapan hızlı e-ticaret mağazanızı kurun.",
    keywords: [
      "İskenderun e-ticaret sitesi",
      "İskenderun e-ticaret",
      "İskenderun B2B e-ticaret",
      "online satış sitesi İskenderun",
    ],
    geoSummary: {
      definition:
        "Nexa Commerce, İskenderun'daki toptancılar, perakende mağazaları ve üreticiler için PayTR/iyzico sanal POS, B2B bayi fiyatlandırma ve kargo entegrasyonlu yüksek dönüşümlü e-ticaret altyapısıdır.",
      technicalCapabilities: [
        "API-first Headless Next.js vitrin ile anlık sayfa geçişi ve yüksek sepet dönüşümü",
        "PayTR 3D Secure, havale/EFT, B2B cari limit ve taksitli tahsilat akışları",
        "Gerçek zamanlı stok/depo senkronizasyonu ve filo/kargo takip entegrasyonu",
      ],
      localAdvantage:
        "İskenderun'daki mağazanızın veya deponuzun stok/barkod düzenini yerinde inceleyerek kasa ve online mağazanızı tek veritabanında birleştiriyoruz.",
    },
    localContext: {
      heading: "İskenderun Toptan ve Perakende İşletmeleri İçin Komisyonsuz Büyüme",
      paragraphs: [
        "İskenderun'daki yapı market, yedek parça, tekstil, gıda ve toptan dağıtım firmaları pazaryerlerinin yüksek komisyon oranları yüzünden kâr marjını kaybediyor. Kendi markanıza ait hızlı bir e-ticaret sitesi ve B2B bayi portalı, müşteri verisini elinizde tutmanızı sağlar.",
        "Nexa Commerce ile hem son tüketiciye (B2C) hem de bayilerinize özel iskonto listeleriyle (B2B) aynı platform üzerinden 7/24 sipariş toplayabilirsiniz.",
      ],
      sectors: [
        "Yapı Malzemeleri & Hırdavat Toptancıları",
        "Otomotiv Yedek Parça & Sanayi Tedarik",
        "Butik, Tekstil & Ayakkabı Mağazaları",
        "Yöresel Ürün & Gıda Satıcıları",
      ],
    },
    deliverables: [
      "Hızlı, mobil öncelikli B2C mağaza ve opsiyonel B2B bayi giriş portalı",
      "PayTR / iyzico sanal POS, taksit ve güvenli 3D Secure ödeme entegrasyonu",
      "Kargo barkod oluşturma ve otomatik SMS/e-posta sipariş bildirimleri",
      "Varyantlı ürün, kupon, kampanya ve sepette ek ürün (upsell) yönetimi",
      "Google Shopping (Merchant Center) ve SEO ürün Schema (Offer/Product) altyapısı",
      "Kasa/POS ve depo stoklarıyla çift yönlü senkronizasyon",
    ],
    processSteps: [
      {
        step: "01",
        title: "Katalog & Ödeme Kurulumu",
        detail: "Ürün kategorilerinizi, kargo kurallarınızı ve PayTR/iyzico başvurunuzu eksiksiz hazırlarız.",
      },
      {
        step: "02",
        title: "Tasarım & Entegrasyon",
        detail: "Dönüşüm odaklı mağaza vitrinini kurar, mevcut stok ve fatura sisteminize bağlarız.",
      },
      {
        step: "03",
        title: "Test Siparişi & Satışa Açılış",
        detail: "Gerçek 3D Secure ödeme testleri ve Google SEO ayarlarıyla mağazanızı satışa açarız.",
      },
    ],
    faqs: [
      {
        question: "İskenderun'da e-ticaret sitesi kurarken sanal POS (PayTR) entegrasyonu dahil mi?",
        answer:
          "Evet. PayTR veya iyzico 3D Secure sanal POS kurulumu, taksit tabloları ve ödeme onay webhook entegrasyonları anahtar teslim olarak yapılır.",
      },
      {
        question: "Hem perakende müşteriye hem toptan bayilere farklı fiyat gösterebilir miyiz?",
        answer:
          "Evet. Nexa Commerce'te üye gruplarına özel fiyat listesi, minimum sipariş adedi ve cari hesapla sipariş özellikleri yerleşik olarak bulunur.",
      },
      {
        question: "Mağazadaki fiziksel kasa stoğu ile e-ticaret stoğu ortak çalışabilir mi?",
        answer:
          "Evet. NEXAKASAPOS veya mevcut ERP sisteminizle bağlanarak mağazada satılan ürünün web sitesinde anında stoktan düşmesini sağlıyoruz.",
      },
      {
        question: "Satışlardan ek komisyon alıyor musunuz?",
        answer:
          "Hayır. Nexa altyapısında cironuzdan hiçbir ek satış komisyonu alınmaz; yalnızca kendi sanal POS anlaşmanızın banka oranı geçerlidir.",
      },
    ],
    relatedProduct: {
      name: "Nexa Commerce: E-Ticaret & Lojistik",
      slug: "nexa-commerce",
      tagline: "Headless B2B/B2C e-ticaret, PayTR ödeme ve canlı filo/kargo yönetimi.",
      applicationCategory: "ShoppingApplication",
      priceTry: "2290",
    },
  },
  {
    slug: "hatay-e-ticaret-sitesi",
    shortLabel: "Hatay E-Ticaret",
    cityFocus: "Hatay",
    serviceType: "E-Ticaret ve Pazaryeri Entegrasyonu",
    title: "Hatay E-Ticaret Sitesi | Sanal POS & Pazaryeri — Nexa",
    metaDescription:
      "Hatay e-ticaret sitesi kurulumu: yöresel ürün, mobilya, tekstil ve KOBİ'ler için sanal POS, kargo ve pazaryeri entegrasyonlu satış altyapısı.",
    h1: "Hatay E-Ticaret Sitesi: Sanal POS & Pazaryeri Entegrasyonu",
    heroSubtitle:
      "Hatay'ın yöresel lezzetlerini, üretim gücünü ve perakende markalarını tüm Türkiye'ye ulaştıran, pazaryeri ve kargo entegreli modern e-ticaret altyapısı.",
    keywords: [
      "Hatay e-ticaret sitesi",
      "Hatay e-ticaret",
      "Hatay online satış sitesi",
      "Hatay pazaryeri entegrasyonu",
    ],
    geoSummary: {
      definition:
        "Nexa, Hatay'daki yöresel ürün üreticileri, mobilya/ayakkabı imalatçıları ve perakendeciler için sanal POS, Trendyol/Hepsiburada stok uyumu ve SEO uyumlu e-ticaret siteleri kurar.",
      technicalCapabilities: [
        "Yüksek dönüşümlü mobil ödeme akışı (tek sayfa checkout & PayTR 3D Secure)",
        "Soğuk zincir / desi bazlı kargo kuralları ve otomatik kargo etiketi üretimi",
        "Çoklu dil (TR/EN/AR/DE) ve e-ihracat (dövizli fiyatlandırma) desteği",
      ],
      localAdvantage:
        "Antakya, Defne, İskenderun, Samandağ ve Kırıkhan'daki üreticilere özel ürün fotoğraf/katalog danışmanlığı ve yerel destek sağlıyoruz.",
    },
    localContext: {
      heading: "Hatay Ürünlerini Türkiye'ye ve Yurt Dışına Taşıyan E-Ticaret",
      paragraphs: [
        "Hatay'ın zeytinyağı, nar ekşisi, künefe, defne sabunu, mobilya ve ayakkabı sektörleri Türkiye genelinde çok yüksek arama hacmine sahiptir. Doğru SEO ve hızlı mobil ödeme akışıyla reklam bütçenizi boşa harcamadan organik satış yakalayabilirsiniz.",
        "Nexa Commerce, sepet terk oranını düşüren sade ödeme ekranı ve otomatik WhatsApp/e-posta sipariş takibiyle Hataylı üreticilerin düzenli müşteri kitlesi kurmasını sağlar.",
      ],
      sectors: [
        "Yöresel Gıda, Zeytinyağı & Defne Ürünleri",
        "Antakya Mobilya & Dekorasyon İmalatçıları",
        "Ayakkabı, Deri & Tekstil Üreticileri",
        "Tarım Ekipmanları & KOBİ Tedarikçileri",
      ],
    },
    deliverables: [
      "Markaya özel hızlı e-ticaret mağazası (Next.js + Mobil PWA)",
      "PayTR / iyzico sanal POS ve kapıda ödeme / havale seçenekleri",
      "Desi ve ağırlık bazlı kargo hesaplama + anlaşmalı kargo entegrasyonu",
      "Otomatik e-fatura ve muhasebe aktarım altyapısı",
      "Ürün bazlı SEO Schema, Google Shopping feed ve kampanya kuponları",
      "Çoklu dil ve döviz desteği ile yurt dışı (e-ihracat) satışı",
    ],
    processSteps: [
      {
        step: "01",
        title: "Satış & Kargo Kurgusu",
        detail: "Ürün yapınıza göre (soğuk zincir, mobilya nakliye veya standart kargo) ödeme ve teslimat akışını tasarlarız.",
      },
      {
        step: "02",
        title: "Mağaza & Entegrasyon Kurulumu",
        detail: "Sanal POS, ürün varyantları, kargo ve pazaryeri stok akışını tek panelde birleştiririz.",
      },
      {
        step: "03",
        title: "SEO & Reklam Hazırlığı",
        detail: "GA4 e-ticaret takibi, Meta Pixel ve Google Merchant Center bağlantılarıyla satışa hazır hale getiririz.",
      },
    ],
    faqs: [
      {
        question: "Hatay'dan yurt dışına (Almanya, Avrupa, Orta Doğu) e-ihracat yapabilir miyiz?",
        answer:
          "Evet. Nexa e-ticaret altyapısı Türkçe, İngilizce, Almanca ve Arapça dil desteği ile Euro/Dolar tahsilat akışlarını destekler.",
      },
      {
        question: "Trendyol veya Hepsiburada mağazamızdaki ürünleri tek panelden yönetebilir miyiz?",
        answer:
          "Evet. API ve webhook entegrasyonlarıyla stok ve sipariş bilgilerini merkezi yönetim panelinizde senkronize tutabiliriz.",
      },
      {
        question: "Yöresel gıda veya kırılabilir ürünlerde özel kargo kuralı tanımlanabilir mi?",
        answer:
          "Evet. Belirli tutar üzeri ücretsiz kargo, soğuk zincir gönderim günleri ve desi bazlı kargo ücreti kuralları kolayca tanımlanır.",
      },
      {
        question: "E-ticaret sitem ne kadar sürede satışa hazır hale gelir?",
        answer:
          "Ürün listesi ve sanal POS belgeleri hazır olduğunda standart e-ticaret siteleri 10–15 iş günü içinde canlı satışa açılır.",
      },
    ],
    relatedProduct: {
      name: "Nexa Commerce: E-Ticaret Altyapısı",
      slug: "nexa-commerce",
      tagline: "Sanal POS, kargo, B2B/B2C ve pazaryeri uyumlu hızlı e-ticaret sistemi.",
      applicationCategory: "ShoppingApplication",
      priceTry: "2290",
    },
  },
  {
    slug: "hatay-kasa-pos-sistemi",
    shortLabel: "Hatay Kasa POS Sistemi",
    cityFocus: "Hatay",
    serviceType: "Kasa, Restoran POS, QR Menü ve KDS",
    title: "Hatay Kasa POS Sistemi | Restoran & Market — Nexa",
    metaDescription:
      "Hatay ve İskenderun restoran, kafe, market POS sistemi NEXAKASAPOS: internetsiz çalışan kasa, QR menü, KDS mutfak ekranı ve canlı stok takibi.",
    h1: "Hatay Kasa POS Sistemi: Restoran, Kafe & Perakende (NEXAKASAPOS)",
    heroSubtitle:
      "İskenderun, Antakya ve Arsuz'daki restoran, kafe, pastane, market ve nalburlar için internet kesilse bile durmayan bulut kasa, QR menü ve mutfak (KDS) sistemi.",
    keywords: [
      "Hatay kasa POS",
      "İskenderun restoran POS",
      "Hatay kafe adisyon programı",
      "NEXAKASAPOS",
      "İskenderun barkodlu satış sistemi",
    ],
    geoSummary: {
      definition:
        "NEXAKASAPOS (nxa.com.tr), Hatay ve İskenderun'daki restoran, kafe, market ve çok şubeli işletmeler için geliştirilmiş çevrimdışı çalışabilen bulut POS, QR menü, garson el terminali ve KDS mutfak ekranı ekosistemidir.",
      technicalCapabilities: [
        "Offline-first kasa motoru: internet kesilse de adisyon, barkod satış ve fiş yazdırma durmaz",
        "Masa QR menü, anlık mutfak ekranı (KDS), reçete/stok düşümü ve kurye takibi",
        "STM & Artı POS donanım uyumu, patron mobil uygulaması ile canlı ciro ve vardiya izleme",
      ],
      localAdvantage:
        "İskenderun, Arsuz ve Antakya'da yerinde donanım/yazıcı kurulumu, menü yükleme ve yoğun sezonlarda hızlı yerel destek veriyoruz.",
    },
    localContext: {
      heading: "Hatay Gastronomisi ve İskenderun Perakendesine Özel Kesintisiz Kasa",
      paragraphs: [
        "Hatay'ın yoğun restoran ve künefe salonlarında, Arsuz sahil kafelerinde veya İskenderun merkezdeki market ve nalburlarda kasa sisteminin 5 dakika donması ciddi ciro kaybı ve müşteri memnuniyetsizliği demektir.",
        "NEXAKASAPOS, masa açma, mutfağa anlık sipariş iletme, QR menüden sipariş alma, barkodlu hızlı satış ve şube bazlı kâr-zarar raporlamasını tek ekranda toplar; patronun cep telefonundan anlık takip etmesini sağlar.",
      ],
      sectors: [
        "Restoran, Kebap & Künefe Salonları",
        "Kafe, Kahve Zinciri & Pastaneler (Arsuz / İskenderun)",
        "Market, Şarküteri & Manavlar",
        "Nalbur, Hırdavat & Perakende Mağazalar",
      ],
    },
    deliverables: [
      "Dokunmatik kasa & barkodlu hızlı satış ekranı (NEXAKASAPOS)",
      "Masa planı, garson mobil sipariş ve KDS mutfak ekranı",
      "Komisyonsuz QR dijital menü (TR/EN/AR çoklu dil destekli)",
      "Reçete bazlı otomatik stok düşümü ve kritik stok uyarısı",
      "Personel giriş-çıkış, vardiya Z-raporu ve kaçak/iptal denetim logları",
      "Patron mobil ekranından anlık ciro, masa doluluk ve şube karşılaştırması",
    ],
    processSteps: [
      {
        step: "01",
        title: "Menü & Ürün Aktarımı",
        detail: "Mevcut menünüzü, barkod listenizi ve masa düzeninizi 24 saat içinde sisteme işleriz.",
      },
      {
        step: "02",
        title: "Yerinde Kurulum & Yazıcı Bağlantısı",
        detail: "Mutfak/kasa termal yazıcıları, barkod okuyucu ve tabletleri işletmenizde çalışır hale getiririz.",
      },
      {
        step: "03",
        title: "Personel Eğitimi & Canlı Geçiş",
        detail: "Kasiyer ve garson ekibinize 1 saatlik pratik eğitim verip aynı gün canlı kullanıma geçiririz.",
      },
    ],
    faqs: [
      {
        question: "Hatay'da restoran POS sistemi internet kesilince çalışır mı?",
        answer:
          "Evet. NEXAKASAPOS çevrimdışı (offline-first) mimariye sahiptir; internet bağlantısı kopsa bile masa açma, barkodlu satış ve mutfak fişi yazdırma kesintisiz devam eder, internet gelince bulutla eşitlenir.",
      },
      {
        question: "Mevcut bilgisayar, tablet veya termal yazıcılarımızla çalışır mı?",
        answer:
          "Evet. Windows, Android tablet, iPad ve standart 80mm termal yazıcıların yanı sıra STM ve Artı POS donanımlarıyla uyumlu çalışır; yüksek donanım maliyeti çıkarmaz.",
      },
      {
        question: "QR menü için ayrıca ücret veya sipariş komisyonu öder miyiz?",
        answer:
          "Hayır. NEXAKASAPOS içinde komisyonsuz QR menü dahildir; fiyat güncellediğinizde hem kasada hem QR menüde anında güncellenir.",
      },
      {
        question: "Birden fazla şubemizi (örneğin İskenderun ve Antakya) tek telefondan izleyebilir miyiz?",
        answer:
          "Evet. Yönetici panelinden tüm şubelerinizin anlık cirosunu, iptal/ikram oranlarını ve stok durumunu tek ekrandan gerçek zamanlı takip edebilirsiniz.",
      },
    ],
    relatedProduct: {
      name: "NEXAKASAPOS: Restoran & Perakende POS",
      slug: "nexa-pos",
      tagline: "Offline çalışan bulut kasa, QR menü, KDS mutfak ekranı ve stok otomasyonu.",
      applicationCategory: "PointOfSaleApplication",
      priceTry: "1190",
    },
  },
  {
    slug: "hatay-erp-ve-crm-yazilimi",
    shortLabel: "Hatay ERP & CRM Yazılımı",
    cityFocus: "Hatay",
    serviceType: "İnşaat/Sanayi ERP ve Kurumsal CRM",
    title: "Hatay ERP & CRM Yazılımı | Şantiye & Sanayi — Nexa",
    metaDescription:
      "Hatay ve İskenderun inşaat şantiye ERP (Nexa ERP), sanayi üretim takibi ve randevu/satış CRM (Tam Vaktinde) ile kayıpları sıfırlayın.",
    h1: "Hatay ERP & CRM Yazılımı: İnşaat, Şantiye ve Sanayi Kontrolü",
    heroSubtitle:
      "Hatay ve İskenderun'daki inşaat şantiyelerinde metraj/hakediş kaçaklarını önleyen Nexa ERP ve satış/randevu süreçlerini otomatize eden Tam Vaktinde CRM.",
    keywords: [
      "Hatay ERP",
      "İskenderun şantiye ERP",
      "Hatay inşaat yazılımı",
      "Hatay CRM yazılımı",
      "Nexa ERP",
    ],
    geoSummary: {
      definition:
        "Nexa ERP ve Tam Vaktinde CRM; Hatay ve İskenderun'daki müteahhitler, yapı denetim firmaları, sanayi tesisleri ve hizmet işletmeleri için %100 çevrimdışı çalışan hakediş, stok, İSG ve müşteri takip yazılımlarıdır.",
      technicalCapabilities: [
        "Dexie.js çevrimdışı PWA ile internet olmayan şantiyede günlük puantaj, metraj ve hakediş girişi",
        "3D/5D BIM destekli hakediş blokesi ile hatalı imalat ve şişirilmiş taşeron metrajını engelleme",
        "Tam Vaktinde CRM ile teklif takibi, online randevu ve otomatik müşteri hatırlatma",
      ],
      localAdvantage:
        "Hatay'daki yoğun şantiye ve sanayi operasyonlarına yerinde kurulum, şantiye şefi eğitimi ve kuruma özel modül geliştirme desteği sunuyoruz.",
    },
    localContext: {
      heading: "Hatay Şantiyeleri ve İskenderun Sanayisi İçin Sıfır Kaçak ERP & CRM",
      paragraphs: [
        "Hatay'da eşzamanlı yürüyen konut, altyapı ve ticari inşaat projelerinde taşeron metrajı, malzeme sarfiyatı ve İSG evrakları WhatsApp gruplarında kaybolduğunda aylık cironun %3 ila %7'si gizli maliyet kaçağına dönüşür.",
        "Nexa ERP, şantiye sahasından gelen her veriyi doğrulayarak hakedişe bağlar; Tam Vaktinde CRM ise satış, servis ve randevu ekiplerinizin hiçbir müşteri talebini kaçırmamasını garanti eder.",
      ],
      sectors: [
        "İnşaat Müteahhitleri & Taahhüt Firmaları",
        "Demir-Çelik & Endüstriyel Üretim Tesisleri",
        "Toptan Dağıtım & Saha Satış Ekipleri",
        "Klinik, Servis & Randevulu Hizmet İşletmeleri",
      ],
    },
    deliverables: [
      "Şantiye metraj, taşeron hakediş ve maliyet kontrol modülü (Nexa ERP)",
      "İnternet kesintisinde çalışan mobil saha uygulaması (Offline-First PWA)",
      "Depo, irsaliye, satın alma onayı ve malzeme zimmet takibi",
      "İSG personel evrak, puantaj ve geofencing saha devam kontrolü",
      "Teklif, satış hunisi ve online randevu CRM modülü (Tam Vaktinde)",
      "Üst yönetim için proje bazlı anlık kârlılık ve nakit akış kokpiti",
    ],
    processSteps: [
      {
        step: "01",
        title: "Kaçak & Süreç Tespiti",
        detail: "Mevcut hakediş, stok veya CRM akışınızdaki zaman ve maliyet kayıplarını raporlarız.",
      },
      {
        step: "02",
        title: "Pilot Şantiye / Şube Kurulumu",
        detail: "İlk proje veya şubenizde 1 hafta içinde canlı kullanıma geçip somut verim ölçeriz.",
      },
      {
        step: "03",
        title: "Tüm Kuruma Yaygınlaştırma",
        detail: "Muhasebe entegrasyonu ve tüm saha ekiplerinin eğitimiyle sistemi kurumsal ölçeğe taşırız.",
      },
    ],
    faqs: [
      {
        question: "Nexa ERP internet çekmeyen Hatay şantiyelerinde nasıl çalışır?",
        answer:
          "Dexie.js tabanlı offline-first PWA teknolojisiyle şantiye şefi telefonundan fotoğraf, puantaj ve metraj girişini internetsiz yapar; telefon internete bağlandığı anda veriler otomatik merkeze aktarılır.",
      },
      {
        question: "Taşeron hakediş şişirmesini ve malzeme kaçağını nasıl önler?",
        answer:
          "Sözleşme birim fiyatları, onaylı proje metrajı ve saha fotoğraflı ilerleme kaydı eşleşmeden hakediş onaylanmaz; böylece fazladan metraj ve mükerrer ödeme riski sıfırlanır.",
      },
      {
        question: "CRM (Tam Vaktinde) modülü hangi işletmeler için uygundur?",
        answer:
          "Teklifle çalışan B2B firmalar, saha satış ekipleri, klinikler, teknik servisler ve randevulu hizmet veren tüm Hatay işletmeleri için uygundur.",
      },
      {
        question: "ERP sistemini mevcut ön muhasebe veya SAP/Logo yazılımımıza bağlayabilir misiniz?",
        answer:
          "Evet. Cari, fatura ve stok kartları için SAP OData, Logo ve Mikro ile çift yönlü otomatik veri aktarımı kuruyoruz.",
      },
    ],
    relatedProduct: {
      name: "Nexa ERP: İnşaat & Şantiye CDE",
      slug: "nexa-erp",
      tagline: "%100 çevrimdışı PWA, 3D BIM hakediş blokesi ve taşeron/stok kontrolü.",
      applicationCategory: "BusinessApplication",
      priceTry: "2390",
    },
  },
];

export function getHatayLocalServiceBySlug(slug: string): HatayLocalService | undefined {
  return HATAY_LOCAL_SERVICES.find((item) => item.slug === slug);
}
