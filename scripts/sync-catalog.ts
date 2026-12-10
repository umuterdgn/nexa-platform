/**
 * Idempotent MongoDB Katalog & Portföy Senkronizasyon Scripti
 * Çalıştırma: npx tsx scripts/sync-catalog.ts
 *
 * 1. 7 aktif Nexa ürününü (Nexa ERP, Nexa Franchise, Nexa POS, Nexa Commerce,
 *    Nexa Custom, Tam Vaktinde, Ek 5 AI Görsel Jetonu) MongoDB `products` koleksiyonuna upsert eder.
 * 2. Eski/uyumsuz ürünleri (Tam Vaktinde - Fiziksel/Online/Full, NEXT Randevu vb.)
 *    veri kaybı olmadan `isActive: false` olarak arşivler.
 * 3. Tüm ürünlerdeki sahte satış sayaçlarını (721 / 2884 vb.) sıfırlayıp
 *    yalnızca gerçek `subscriptions` (status: "active") sayısından yeniden hesaplar.
 * 4. 8 gerçek müşteri projesini (ARC Global Steel, Yusuf Öner, Kumpir Salad,
 *    Small Wonder Coffee, Beyaz Solar Enerji, İskenderun Garanti Temizlik,
 *    G Wash, Çocuk Eli Anaokulu) `portfolios` koleksiyonuna upsert eder.
 *
 * NOT: `users`, `quotes`, `leads`, `subscriptions` koleksiyonlarından HİÇBİR gerçek kayıt silinmez.
 */

import fs from "fs";
import path from "path";
import mongoose from "mongoose";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const ACTIVE_CATALOG = [
  {
    slug: "nexa-erp",
    title: "Nexa ERP: İnşaat ve Şantiye CDE Platformu",
    tagline:
      "%100 Çevrimdışı (Offline-First PWA), 3D/5D BIM Hakediş Blokesi ve YİBF Uyumlu Şantiye ERP",
    description:
      "Nexa ERP; internet olmayan şantiyede hakediş veri girişi sağlayan Dexie.js veri senkronizasyonu, taşeron metraj şişirmesini engelleyen 5D BIM hakediş bloke motoru, Türkiye deprem yönetmeliğine ve YİBF yapı denetim süreçlerine uyumlu şantiye yönetimi, BLE beacon yüksek iskele İSG takibi ve drone 4D dijital ikiz kontrolünü ISO 19650 ortak veri ortamında (CDE) birleştirir.",
    badge: "3D BIM & %100 Çevrimdışı PWA",
    category: "İnşaat & ERP",
    pricingType: "SUBSCRIPTION",
    type: "saas",
    seoTitle: "Nexa ERP | Çevrimdışı Şantiye ERP & 5D BIM CDE Platformu",
    seoDescription:
      "Dexie.js offline-first PWA mimarisi, 3D/5D BIM hakediş blokesi, BLE İSG takibi ve YİBF yapı denetim uyumlu kurumsal şantiye ERP sistemi.",
    ssoUrl: "https://erp.nxa.com.tr/auth/sso",
    panelUrl: "https://erp.nxa.com.tr/auth/sso",
    provisioningApiUrl: "https://api.nxa.com.tr/v1/erp/tenants/provision",
    sortOrder: 1,
    isActive: true,
    price: 2990,
    discountPrice: 2390,
    pricing: {
      monthly: 2990,
      yearly: 2390,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "%100", label: "İnternetsiz Şantiye Veri Girişi (Dexie.js)" },
      { value: "5D BIM", label: "Hatalı İmalatta Hakediş Blokesi" },
      { value: "YİBF", label: "Yapı Denetim & İSG Tam Uyum" },
    ],
    features: [
      "%100 Çevrimdışı (Offline-First) PWA & Dexie.js Senkronizasyonu",
      "3D/5D BIM Destekli Otomatik Hakediş Blokesi",
      "BLE Beacon & Geofencing Yüksek İskele İSG Takibi",
      "YİBF Uyumlu Yapı Denetim & Drone 4D Dijital İkiz",
    ],
    featureDetails: [
      {
        title: "%100 Çevrimdışı (Offline-First) PWA & Dexie.js",
        description:
          "İnternet olmayan şantiyede hakediş veri girişi; IndexedDB yerel şifreleme ile ağ kopsa da veri kaybını önler, internet geldiğinde çift yönlü senkronize olur.",
        icon: "WifiOff",
      },
      {
        title: "3D/5D BIM Destekli Otomatik Hakediş Blokesi",
        description:
          "Modeldeki onaylı hacim ve imalat sınırını aşan veya hatalı imalat içeren taşeron hakedişlerini sistem otomatik bloke eder.",
        icon: "Boxes",
      },
      {
        title: "BLE Beacon & Geofencing Yüksek İskele İSG Takip",
        description:
          "Bluetooth Low Energy sensörleri ve sanal çit ile tehlikeli bölge ihlallerinde anlık alarm üretir.",
        icon: "Radio",
      },
      {
        title: "YİBF Uyumlu Yapı Denetim & Drone 4D Dijital İkiz",
        description:
          "Yapı denetim beton döküm tutanakları, drone ortofoto 4D ilerleme ve AR tesisat çakışma denetimi.",
        icon: "Layers",
      },
    ],
    plans: [
      {
        id: "plan-erp-basic",
        tier: "BASIC",
        name: "Şantiye Başlangıç",
        description: "Tek şantiye yürüten müteahhitler ve saha taşeron kontrolü için ideal paket.",
        monthlyPrice: 2990,
        yearlyPrice: 2390,
        currency: "TRY",
        isPopular: false,
        maxUsers: 5,
        storageGb: 40,
        features: [
          "5 Saha Mühendisi Erişimi",
          "Dexie.js Çevrimdışı PWA Veri Girişi",
          "Temel Hakediş & Metraj Kontrolü",
          "Şantiye Günlüğü & Malzeme İrsaliyesi",
          "YİBF Beton Döküm Takibi",
        ],
      },
      {
        id: "plan-erp-pro",
        tier: "PRO",
        name: "Kurumsal CDE (Pro)",
        badge: "En Popüler Tercih",
        description: "Çoklu şantiye yöneten genel yükleniciler için 3D BIM entegreli paket.",
        monthlyPrice: 6990,
        yearlyPrice: 5590,
        currency: "TRY",
        isPopular: true,
        maxUsers: 25,
        storageGb: 200,
        features: [
          "25 Kullanıcı ve Sınırsız Taşeron Portalı",
          "3D BIM Model Entegre Hakediş Blokesi",
          "BLE Beacon İSG Takibi",
          "Drone 4D İlerleme & AR Tesisat Kontrolü",
          "SAP & Logo OData Çift Yönlü Senkronizasyon",
        ],
      },
      {
        id: "plan-erp-enterprise",
        tier: "ENTERPRISE",
        name: "EPC Holding Mimarisi",
        description: "Büyük altyapı projeleri ve uluslararası inşaat konsorsiyumları.",
        monthlyPrice: 16900,
        yearlyPrice: 13500,
        currency: "TRY",
        isPopular: false,
        maxUsers: 150,
        storageGb: 1500,
        features: [
          "Sınırsız Kullanıcı & Şantiye Alanı",
          "Dedicated Veritabanı Kümesi",
          "On-Premise Barındırma Seçeneği",
          "7/24 Saha Destek SLA & Atanmış BIM Uzmanı",
        ],
      },
    ],
    addons: [
      {
        id: "addon-extra-users-50",
        key: "extra-50-users",
        title: "+50 Saha Personeli & Taşeron Lisansı",
        description: "Şantiye şefleri ve formenler için 50 aktif kullanıcı hesabı.",
        monthlyPrice: 1450,
        yearlyPrice: 1160,
        iconName: "UserPlus",
      },
      {
        id: "addon-ble-pack",
        key: "ble-beacon-pack",
        title: "50 Adet Endüstriyel BLE İskele Beacon Sensörü",
        description: "Yüksek iskele ve vinç alanları için sanal çit donanım kiti.",
        monthlyPrice: 1850,
        yearlyPrice: 1480,
        iconName: "Radio",
      },
    ],
  },
  {
    slug: "nexa-franchise",
    title: "Nexa Franchise: Çoklu Mağaza Rollout & Şube Yönetimi",
    tagline:
      "Merkezi Rollout Haritası, Stage-Gate Onayları, Mağaza BIM ve Royalty/Ciro Otomasyonu",
    description:
      "Nexa Franchise; ana merkezlerin yeni şube açılış (rollout) süreçlerini uçtan uca yönetmesi için tasarlanmış modüler işletim sistemidir. Rollout haritası, Kanban takip, Stage-Gate onay kapıları, konsept şablonları, Punch List (QA), mağaza BIM modelleri, konsolide satın alma & RMA, gizli müşteri denetimi, helpdesk ve şube bazlı royalty ciro otomasyonunu tek merkezde birleştirir.",
    badge: "Rollout & Multi-Store OS",
    category: "Franchise & Rollout",
    pricingType: "SUBSCRIPTION",
    type: "saas",
    seoTitle: "Nexa Franchise | Çoklu Mağaza Rollout & Şube Yönetim Sistemi",
    seoDescription:
      "Merkezi rollout haritası, Stage-Gate onayları, Punch List QA, mağaza BIM ve otomatik royalty ciro hesaplaması sunan franchise işletim sistemi.",
    ssoUrl: "https://franchise.nxa.com.tr/auth/sso",
    panelUrl: "https://franchise.nxa.com.tr/auth/sso",
    provisioningApiUrl: "https://api.nxa.com.tr/v1/franchise/tenants/provision",
    sortOrder: 2,
    isActive: true,
    price: 3490,
    discountPrice: 2790,
    pricing: {
      monthly: 3490,
      yearly: 2790,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "%65", label: "Mağaza Açılış Süresi Tasarrufu" },
      { value: "Punch List", label: "Eksiksiz QA Teslimat Denetimi" },
      { value: "Royalty", label: "Anlık Şube Ciro Otomasyonu" },
    ],
    features: [
      "Rollout Haritası, Kanban & Stage-Gate Onayları",
      "Konsept Şablonları, Punch List (QA) & Mağaza BIM Modelleri",
      "Taşeron Hakediş, Konsolide Satın Alma & RMA Yönetimi",
      "Gizli Müşteri, Helpdesk, Dijital Ruhsat & Royalty Otomasyonu",
    ],
    featureDetails: [
      {
        title: "Rollout Haritası, Kanban & Stage-Gate Onayları",
        description:
          "Yeni şube açılış adımlarını lokasyon seçiminden açılış gününe kadar Stage-Gate onay kapıları ve Kanban panolarıyla yönetin.",
        icon: "Workflow",
      },
      {
        title: "Konsept Şablonları, Punch List & Mağaza BIM Modelleri",
        description:
          "Mağaza 3D mimari modellerini ve konsept şablonlarını sisteme yükleyin; Punch List (QA) ile teslim öncesi eksikleri kapatın.",
        icon: "Building2",
      },
      {
        title: "Taşeron Hakediş, Konsolide Satın Alma & RMA",
        description:
          "Dekorasyon taşeronlarının sözleşme ve hakedişlerini denetleyin; merkezi tedarik ve hasarlı teslimat (RMA) süreçlerini otomatize edin.",
        icon: "Boxes",
      },
      {
        title: "Gizli Müşteri, Helpdesk, Dijital Ruhsat & Royalty",
        description:
          "Şube denetim formları, bakım-onarım helpdesk talepleri, ruhsat arşivi ve anlık royalty ciro payı hesaplaması.",
        icon: "CreditCard",
      },
    ],
    plans: [
      {
        id: "plan-fr-starter",
        tier: "BASIC",
        name: "Zincir Başlangıç (10 Şube)",
        description: "10 şubeye kadar büyüyen perakende ve gıda franchise markaları için.",
        monthlyPrice: 3490,
        yearlyPrice: 2790,
        currency: "TRY",
        isPopular: false,
        maxUsers: 15,
        storageGb: 50,
        features: [
          "10 Mağazaya Kadar Rollout Takibi",
          "Rollout Haritası & Kanban Takip",
          "Konsept Şablonları & Punch List (QA)",
          "Dijital Evrak ve Ruhsat Arşivi",
        ],
      },
      {
        id: "plan-fr-pro",
        tier: "PRO",
        name: "Büyüyen Franchise (50 Şube)",
        badge: "En Popüler Kurumsal",
        description: "Ulusal zincirler ve çok şubeli yeme-içme / perakende markaları için.",
        monthlyPrice: 8490,
        yearlyPrice: 6790,
        currency: "TRY",
        isPopular: true,
        maxUsers: 50,
        storageGb: 300,
        features: [
          "50 Şubeye Kadar Kapsam",
          "Stage-Gate Çok Seviyeli Onay Mimarisi",
          "Mağaza 3D/BIM & Taşeron Hakediş Denetimi",
          "Gizli Müşteri Denetim Portalı",
          "Otomatik Şube Royalty Ciro Hesaplayıcı",
        ],
      },
      {
        id: "plan-fr-enterprise",
        tier: "ENTERPRISE",
        name: "Global Master Franchise",
        description: "100+ şubeli uluslararası franchise zincirleri ve perakende grupları.",
        monthlyPrice: 19500,
        yearlyPrice: 15600,
        currency: "TRY",
        isPopular: false,
        maxUsers: 250,
        storageGb: 2000,
        features: [
          "Sınırsız Şube & Rollout Projesi",
          "Çoklu Para Birimi ve Global Royalty Otomasyonu",
          "SAP, Logo & OData Muhasebe Entegrasyonu",
          "Dedicated Bulut Altyapısı ve 7/24 SLA",
        ],
      },
    ],
    addons: [
      {
        id: "addon-extra-stores-10",
        key: "extra-stores-10",
        title: "+10 Ek Mağaza / Şube Lisans Paketi",
        description: "Rollout sisteminize 10 yeni şube açılış ve denetim kotası ekler.",
        monthlyPrice: 1600,
        yearlyPrice: 1280,
        iconName: "Building2",
      },
    ],
  },
  {
    slug: "nexa-pos",
    title: "Nexa POS: Restoran, Cafe ve Perakende OS",
    tagline:
      "STM & Artı POS Donanım Entegrasyonu, QR Menü-Garson-Mutfak (KDS) ve Hibrit Bulut Kasa",
    description:
      "Nexa POS; STM Yazılım ve Artı POS donanımlarıyla tam entegre veya bağımsız çevrimdışı bulut kasa olarak çalışan hibrit perakende ve gastronomi işletim sistemidir. QR menü, garson el terminali, KDS mutfak ekranı, reçete/stok düşümü, açık hesap veresiye takibi ve şube bazlı anlık ciro kontrolü sunar.",
    badge: "STM & Artı POS Donanım Uyumlu",
    category: "Kasa/POS",
    pricingType: "SUBSCRIPTION",
    type: "saas",
    seoTitle: "Nexa POS | Restoran, Cafe ve Perakende Bulut Kasa Sistemi",
    seoDescription:
      "STM ve Artı POS donanım entegrasyonu, QR menü, KDS mutfak ekranı, çevrimdışı satış ve şube ciro kontrolü sunan yeni nesil bulut POS.",
    ssoUrl: "https://pos.nxa.com.tr/auth/sso",
    panelUrl: "https://pos.nxa.com.tr/auth/sso",
    provisioningApiUrl: "https://api.nxa.com.tr/v1/pos/tenants/provision",
    sortOrder: 3,
    isActive: true,
    price: 1490,
    discountPrice: 1190,
    pricing: {
      monthly: 1490,
      yearly: 1190,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "18ms", label: "P99 Satış & Kasa İşlem Hızı" },
      { value: "QR + KDS", label: "Garson-Mutfak Sıfır Hata Akışı" },
      { value: "%100", label: "Çevrimdışı Kasa Satış Garantisi" },
    ],
    features: [
      "STM Yazılım & Artı POS Donanım Entegrasyonu",
      "QR Menü, Garson El Terminali & KDS Mutfak Ekranı",
      "Nalbur, Manav, Şarküteri & Toptancı Bulut POS",
      "Kamera Entegreli Personel Mesai & Şube Ciro Kontrolü",
    ],
    featureDetails: [
      {
        title: "STM Yazılım & Artı POS Donanım Entegrasyonu",
        description:
          "Mevcut yazar kasa, barkod okuyucu, terazi ve dokunmatik POS terminallerinizle tak-çalıştır donanım haberleşmesi.",
        icon: "CreditCard",
      },
      {
        title: "QR Menü, Garson El Terminali & Mutfak Ekranı (KDS)",
        description:
          "Masadan verilen sipariş anında garson onayına ve şefin KDS mutfak ekranına sıfır gecikmeyle düşer.",
        icon: "Workflow",
      },
      {
        title: "Nalbur, Manav, Şarküteri & Toptancı Bulut POS",
        description:
          "Parçalı satış, açık hesap veresiye takibi, dara düşümlü terazi tartımı ve stoksuz kasa finans otomasyonu.",
        icon: "Boxes",
      },
      {
        title: "Kamera Entegreli Personel Mesai & Otomatik Kesinti",
        description:
          "Personel giriş-çıkış saat takibi, gecikmelerin bordroya otomatik yansıması ve şube bazlı anlık ciro takibi.",
        icon: "Radio",
      },
    ],
    plans: [
      {
        id: "plan-pos-basic",
        tier: "BASIC",
        name: "Tek Kasa Esnaf / Cafe",
        description: "Tek şubeli restoran, cafe, manav ve butik mağazalar için.",
        monthlyPrice: 1490,
        yearlyPrice: 1190,
        currency: "TRY",
        isPopular: false,
        maxUsers: 5,
        storageGb: 20,
        features: [
          "1 Kasa ve 3 Garson Terminali",
          "Bulut ve Çevrimdışı Satış Modu",
          "QR Menü ve Masa Sipariş Modülü",
          "Stok & Reçete Girişi",
          "Gün Sonu Z Raporu ve Finans Özeti",
        ],
      },
      {
        id: "plan-pos-pro",
        tier: "PRO",
        name: "Çok Şubeli Perakende / Restoran",
        badge: "En Çok Satan",
        description: "Yoğun restoranlar, kahve zincirleri ve çok şubeli işletmeler için.",
        monthlyPrice: 3890,
        yearlyPrice: 3090,
        currency: "TRY",
        isPopular: true,
        maxUsers: 25,
        storageGb: 100,
        features: [
          "5 Kasa ve Sınırsız Garson / KDS Ekranı",
          "STM & Artı POS Donanım Sürücüleri",
          "Açık Hesap Veresiye Motoru",
          "Şube Bazlı Anlık Ürün Ciro Kontrolü",
          "GİB e-Fatura / e-Arşiv Doğrudan Çıkış",
        ],
      },
      {
        id: "plan-pos-enterprise",
        tier: "ENTERPRISE",
        name: "Büyük Perakende & Franchise Ağı",
        description: "50+ kasalı perakende zincirleri ve gıda franchise grupları.",
        monthlyPrice: 9900,
        yearlyPrice: 7900,
        currency: "TRY",
        isPopular: false,
        maxUsers: 100,
        storageGb: 500,
        features: [
          "Sınırsız Kasa, Şube ve Mutfak İstasyonu",
          "Merkezi Depo & Konsolide Sevkiyat",
          "Özel Sanal POS & Yemek Kartı API Köprüsü",
          "7/24 Öncelikli Teknik Destek",
        ],
      },
    ],
    addons: [
      {
        id: "addon-extra-kds",
        key: "extra-kitchen-screens",
        title: "+3 Mutfak ve Bar Ekranı (KDS) Lisansı",
        description: "Sıcak mutfak, soğuk meze ve bar için bağımsız dijital sipariş ekranları.",
        monthlyPrice: 650,
        yearlyPrice: 520,
        iconName: "Monitor",
      },
    ],
  },
  {
    slug: "nexa-commerce",
    title: "Nexa Commerce: E-Ticaret ve Lojistik Otomasyonu",
    tagline:
      "API-First Headless B2B/B2C Ticaret, Canlı Filo Konum Takibi ve Rota Optimizasyonu",
    description:
      "Nexa Commerce; yüksek eşzamanlılık mimarili API-first headless B2B/B2C e-ticaret altyapısıdır. Bayi portalı, özel iskonto matrisi, PayTR 3D Secure tahsilat, canlı filo GPS telemetrisi, dinamik rota optimizasyonu ve WhatsApp sipariş hatırlatıcı CRM modüllerini tek platformda sunar.",
    badge: "API-First Headless Ticaret & Filo",
    category: "E-Ticaret",
    pricingType: "SUBSCRIPTION",
    type: "saas",
    seoTitle: "Nexa Commerce | Headless B2B E-Ticaret & Filo Rota Sistemi",
    seoDescription:
      "API-first headless B2B/B2C e-ticaret, canlı filo GPS konum takibi, yapay zeka rota optimizasyonu ve terk edilmiş sepet WhatsApp CRM'i.",
    ssoUrl: "https://commerce.nxa.com.tr/auth/sso",
    panelUrl: "https://commerce.nxa.com.tr/auth/sso",
    provisioningApiUrl: "https://api.nxa.com.tr/v1/commerce/tenants/provision",
    sortOrder: 4,
    isActive: true,
    price: 2890,
    discountPrice: 2290,
    pricing: {
      monthly: 2890,
      yearly: 2290,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "35ms", label: "Headless API Yanıt Süresi" },
      { value: "Filo GPS", label: "Canlı Konum & Akıllı Rota" },
      { value: "%30", label: "Lojistik Yakıt ve Zaman Tasarrufu" },
    ],
    features: [
      "Tam Kapsamlı B2B & B2C Headless E-Ticaret Otomasyonu",
      "Lojistik Operasyon & Canlı Filo GPS Konum İzleme",
      "Yapay Zeka Destekli Dinamik Rota Optimizasyonu",
      "Sipariş Hatırlatıcı WhatsApp CRM & Terk Edilmiş Sepet Motoru",
    ],
    featureDetails: [
      {
        title: "Tam Kapsamlı B2B & B2C E-Ticaret Otomasyonu",
        description:
          "Bayiler için özel iskonto matrisi, açık hesap limiti, anlık stok rezervasyonu ve PayTR 3D Secure ödeme.",
        icon: "ShoppingBag",
      },
      {
        title: "Lojistik Operasyon & Canlı Filo Konum İzleme",
        description:
          "Sevkiyat araçlarının harita üzerinde canlı GPS takibi ve dijital teslimat ispatı (POD).",
        icon: "Radio",
      },
      {
        title: "Yapay Zeka Destekli Dinamik Rota Optimizasyonu",
        description:
          "Trafik, paket hacmi ve teslimat zaman pencerelerine göre en düşük yakıtlı optimal rota.",
        icon: "Workflow",
      },
      {
        title: "Sipariş Hatırlatıcı CRM & Terk Edilmiş Sepet Motoru",
        description:
          "WhatsApp ve SMS ile sepet hatırlatma, otomatik kargo bilgilendirmesi ve yeniden sipariş tetikleyicisi.",
        icon: "CalendarCheck",
      },
    ],
    plans: [
      {
        id: "plan-com-starter",
        tier: "BASIC",
        name: "E-Ticaret Starter",
        description: "Aylık 2.500 siparişe kadar e-ticaret yapan işletmeler için.",
        monthlyPrice: 2890,
        yearlyPrice: 2290,
        currency: "TRY",
        isPopular: false,
        maxUsers: 5,
        storageGb: 50,
        features: [
          "Aylık 2.500 Sipariş Kapasitesi",
          "Headless Next.js Mağaza Arayüzü",
          "B2C Sepet & PayTR Sanal POS",
          "Kargo Etiket Entegrasyonu",
        ],
      },
      {
        id: "plan-com-pro",
        tier: "PRO",
        name: "B2B Ticaret & Lojistik OS",
        badge: "En Popüler",
        description: "Kendi sevkiyat filosu olan toptancılar ve B2B markaları için.",
        monthlyPrice: 6990,
        yearlyPrice: 5590,
        currency: "TRY",
        isPopular: true,
        maxUsers: 25,
        storageGb: 250,
        features: [
          "Aylık 25.000 Sipariş Kapasitesi",
          "B2B Bayi Portalı & Çoklu Fiyat Listesi",
          "Canlı Filo GPS Takibi (15 Araç)",
          "Yapay Zeka Rota Optimizasyonu",
          "WhatsApp Sipariş CRM & ERP Senkronu",
        ],
      },
      {
        id: "plan-com-enterprise",
        tier: "ENTERPRISE",
        name: "Global Lojistik & Pazar Yeri",
        description: "Yüksek hacimli lojistik operatörleri ve çok satıcılı pazaryerleri.",
        monthlyPrice: 15900,
        yearlyPrice: 12700,
        currency: "TRY",
        isPopular: false,
        maxUsers: 100,
        storageGb: 1000,
        features: [
          "Sınırsız Sipariş ve Filo Aracı",
          "Multi-Vendor Pazar Yeri Yönetimi",
          "Özel Sürücü Mobil Uygulaması (iOS/Android)",
          "7/24 Teknik SLA Garantisi",
        ],
      },
    ],
    addons: [
      {
        id: "addon-extra-vehicles-10",
        key: "extra-vehicles-10",
        title: "+10 Araç Canlı Filo GPS Takip Lisansı",
        description: "Lojistik haritanıza 10 yeni araç ve canlı telemetri ekler.",
        monthlyPrice: 1100,
        yearlyPrice: 880,
        iconName: "Radio",
      },
    ],
  },
  {
    slug: "nexa-custom",
    title: "Nexa Custom: Kurumsal Özel Yazılım ve IoT Çözümleri",
    tagline:
      "SAP & OData Entegrasyonu, Multi-Tenant Bulut Mimari ve %100 Kaynak Kod Mülkiyeti",
    description:
      "İşletmeye özel (custom) ERP, B2B SaaS platformu, SAP/OData entegrasyonlu kurumsal portaller, eski masaüstü yazılımların buluta taşınması ve endüstriyel IoT otomasyon sistemleri. %100 kaynak kodu ve fikri mülkiyet devriyle 6-8 haftada canlıya alınır.",
    badge: "SAP & OData Entegre Terzi İşi",
    category: "Custom Software",
    pricingType: "QUOTE_BASED",
    type: "service",
    seoTitle: "Nexa Custom | Kurumsal Özel Yazılım, SAP/OData ve IoT Mimarisi",
    seoDescription:
      "Kuruma özel terzi işi yazılım geliştirme, SAP/OData entegrasyonu, eski yazılımları buluta taşıma ve %100 kaynak kod mülkiyeti.",
    ssoUrl: "https://custom.nxa.com.tr/auth/sso",
    panelUrl: "https://custom.nxa.com.tr/auth/sso",
    provisioningApiUrl: "https://api.nxa.com.tr/v1/custom/tenants/provision",
    sortOrder: 5,
    isActive: true,
    price: 0,
    discountPrice: 0,
    pricing: {
      oneTime: 45000,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "%40", label: "Operasyonel Maliyet Düşüşü" },
      { value: "18ms", label: "P99 Mikroservis Yanıt Süresi" },
      { value: "%100", label: "Kod & IP Fikri Mülkiyet Devri" },
    ],
    features: [
      "Multi-Tenant Bulut & Serverless Veritabanı Mimarisi",
      "SAP, Logo & OData Çift Yönlü Canlı Entegrasyon",
      "Eski Masaüstü Yazılımları Modern Web & Mobile Taşıma",
      "Endüstriyel IoT Sensör & PLC Veri Toplama Otomasyonu",
    ],
    featureDetails: [
      {
        title: "Multi-Tenant Bulut & Modern Veri Mimarisi",
        description:
          "İzole müşteri veritabanları, yüksek eşzamanlılık ve otomatik ölçeklenen bulut altyapısı.",
        icon: "Database",
      },
      {
        title: "SAP & OData Entegrasyonlu Terzi İşi Yazılım",
        description:
          "Mevcut SAP, Logo veya Oracle çekirdeğinizle çift yönlü canlı senkronizasyon kuran mikroservisler.",
        icon: "Workflow",
      },
      {
        title: "Eski Masaüstü Yazılımları Buluta Taşıma",
        description:
          "Eski Delphi, Access veya C# uygulamalarınızı modern Next.js ve React Native ekosistemine taşıyoruz.",
        icon: "Layers",
      },
      {
        title: "Yapay Zeka Destekli Endüstriyel IoT Sistemleri",
        description:
          "Makine sensörleri, sıcaklık/basınç telemetrisi ve kestirimci bakım alarmları.",
        icon: "Radio",
      },
    ],
    plans: [
      {
        id: "plan-custom-audit",
        tier: "BASIC",
        name: "Teknik Mimari & Fizibilite Analizi",
        description: "Mevcut sistem analizi, SAP entegrasyon fizibilitesi ve MVP yol haritası.",
        monthlyPrice: 15000,
        yearlyPrice: 15000,
        currency: "TRY",
        isPopular: false,
        maxUsers: 10,
        storageGb: 50,
        features: [
          "Mevcut Veritabanı ve Kod İncelemesi",
          "SAP / OData Entegrasyon Fizibilite Raporu",
          "Next.js & Mobil MVP Yol Haritası",
          "Sabit Bütçeli Proje Taahhüdü",
        ],
      },
      {
        id: "plan-custom-turnkey",
        tier: "PRO",
        name: "Anahtar Teslim Terzi İşi Çözüm",
        badge: "En Çok Tercih Edilen",
        description: "6-8 haftada devreye alınan uçtan uca kurumsal web & mobil ekosistem.",
        monthlyPrice: 45000,
        yearlyPrice: 45000,
        currency: "TRY",
        isPopular: true,
        maxUsers: 100,
        storageGb: 500,
        features: [
          "Next.js Web Portalı & React Native iOS/Android",
          "Tam SAP / OData Çift Yönlü Entegrasyon",
          "%100 Kaynak Kod ve IP Mülkiyeti Devri",
          "1 Yıl Altyapı Bakımı ve 7/24 Kritik SLA",
        ],
      },
      {
        id: "plan-custom-dedicated",
        tier: "ENTERPRISE",
        name: "Dedicated Mühendislik Ekibi",
        description: "Şirketinize atanmış kıdemli yazılım mimarları ve DevOps mühendisleri.",
        monthlyPrice: 95000,
        yearlyPrice: 95000,
        currency: "TRY",
        isPopular: false,
        maxUsers: 500,
        storageGb: 2000,
        features: [
          "Atanmış Kıdemli Full-Stack & DevOps Ekibi",
          "Haftalık Sprint Teslimatları ve Canlı Demo",
          "Endüstriyel IoT & PLC Entegrasyonu",
          "C-Level Doğrudan Teknik Danışmanlık",
        ],
      },
    ],
    addons: [],
  },
  {
    slug: "tam-vaktinde",
    title: "Tam Vaktinde: Saha, Randevu ve Hizmet Yönetim OS",
    tagline:
      "Hizmet Sektörü, Teknik Servis ve Randevulu İşletmeler İçin Otonom SaaS",
    description:
      "Tam Vaktinde; saha ekipleri, teknik servisler, oto bakım, temizlik ve randevulu hizmet işletmeleri için akıllı rota optimizasyonu, otomatik SMS/WhatsApp randevu hatırlatma, kapıda e-Fatura ve mobil müşteri takip altyapısı sunan sektörel SaaS platformudur.",
    badge: "Mobil Saha & Randevu OS",
    category: "Custom Software",
    pricingType: "SUBSCRIPTION",
    type: "saas",
    seoTitle: "Tam Vaktinde | Saha Servis, Randevu ve Rota Yönetim SaaS",
    seoDescription:
      "Teknik servisler, temizlik ve randevulu hizmet işletmeleri için akıllı rota, WhatsApp randevu teyidi ve mobil e-Fatura altyapısı.",
    ssoUrl: "https://tamvaktinde.com.tr/auth/sso",
    panelUrl: "https://tamvaktinde.com.tr/auth/sso",
    provisioningApiUrl: "https://api.tamvaktinde.com/v1/tenants/provision",
    sortOrder: 6,
    isActive: true,
    price: 1890,
    discountPrice: 1490,
    pricing: {
      monthly: 1890,
      yearly: 1490,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "%40", label: "Saha Ekip Verimlilik Artışı" },
      { value: "0", label: "Kaçırılan Randevu Oranı" },
      { value: "Anında", label: "Kapıda Mobil e-Fatura" },
    ],
    features: [
      "Mobil Saha Ekip Takibi & Canlı GPS Rota Planlama",
      "Otonom SMS & WhatsApp Randevu Hatırlatma Botu",
      "Sahada Kapıda Kredi Kartı & Anlık e-Fatura Üretimi",
    ],
    featureDetails: [
      {
        title: "Mobil Saha Ekip Takibi & Canlı Rota",
        description:
          "Teknisyen ve saha personellerinin anlık GPS konumları, en uygun rota planlama ve anlık iş atamaları.",
        icon: "Radio",
      },
      {
        title: "Otonom SMS & WhatsApp Bildirimleri",
        description:
          "Müşterilere randevu onay, yola çıkıldı ve iş tamamlandı mesajları otomatik iletilir.",
        icon: "Zap",
      },
      {
        title: "Sahada Kapıda Kredi Kartı & e-Fatura",
        description:
          "İş bitiminde mobil tahsilat ve anlık mali onaylı e-Fatura / e-Arşiv üretimi.",
        icon: "ShieldCheck",
      },
    ],
    plans: [
      {
        id: "plan-tv-starter",
        tier: "BASIC",
        name: "Standart Ekip",
        description: "Küçük ölçekli teknik servis ve randevulu işletmeler için.",
        monthlyPrice: 1890,
        yearlyPrice: 1490,
        currency: "TRY",
        isPopular: false,
        maxUsers: 5,
        storageGb: 20,
        features: [
          "5 Kullanıcı & Saha Personeli",
          "Canlı Randevu Takvimi",
          "SMS Hatırlatma Entegrasyonu",
          "Mobil Uygulama Erişimi",
        ],
      },
      {
        id: "plan-tv-pro",
        tier: "PRO",
        name: "Profesyonel Filo",
        badge: "En Popüler",
        description: "Büyüyen servis ağları ve çoklu şube yönetimi için.",
        monthlyPrice: 3490,
        yearlyPrice: 2790,
        currency: "TRY",
        isPopular: true,
        maxUsers: 25,
        storageGb: 100,
        features: [
          "25 Personel Lisansı",
          "Canlı GPS Rota Optimizasyonu",
          "WhatsApp Botu & Müşteri Anketi",
          "e-Fatura & Muhasebe Entegrasyonu",
        ],
      },
    ],
    addons: [
      {
        id: "addon-tv-sms",
        key: "extra-sms-1000",
        title: "+1.000 Akıllı SMS Paketi",
        description: "Otomatik hatırlatma ve müşteri memnuniyet SMS kredisi.",
        monthlyPrice: 250,
        yearlyPrice: 200,
        iconName: "Zap",
      },
    ],
  },
  {
    slug: "ai_token_5",
    title: "Ek 5 AI Görsel Jetonu",
    tagline: "Yapay Zeka Destekli Derin Görsel Analiz & Render Jeton Paketi",
    description:
      "Nexa ve Tam Vaktinde SaaS ekosisteminde çalışan yapay zeka modelleri için anında hesabınıza yüklenen 5 adet yüksek çözünürlüklü görsel işleme, 3D render ve stüdyo fotoğraf optimizasyon jetonu.",
    badge: "Anında Hesap Yükleme",
    category: "Custom Software",
    pricingType: "ONE_TIME",
    type: "saas",
    seoTitle: "Ek 5 AI Görsel Jetonu | Nexa Yapay Zeka Render Kredisi",
    seoDescription:
      "Nexa ve Tam Vaktinde platformları için süresiz geçerli 5 adet 4K yapay zeka görsel analiz ve render jeton paketi.",
    ssoUrl: "https://tamvaktinde.com.tr/auth/sso?module=ai_visual",
    panelUrl: "https://tamvaktinde.com.tr/auth/sso?module=ai_visual",
    provisioningApiUrl: "https://api.tamvaktinde.com/v1/tokens/provision",
    sortOrder: 7,
    isActive: true,
    price: 490,
    discountPrice: 490,
    pricing: {
      oneTime: 490,
      currency: "TRY",
    },
    heroMetrics: [
      { value: "5 Jeton", label: "Ultra HD Render Kredisi" },
      { value: "0 Gecikme", label: "Anında Cüzdana Yansıma" },
      { value: "Sınırsız", label: "Süre Aşımı Yok" },
    ],
    features: [
      "Anında SSO ve Cüzdan Senkronizasyonu",
      "Fotogerçekçi 4K Render & Katalog Görseli Çıktısı",
      "Süresiz Geçerlilik ve Ticari Kullanım Lisansı",
    ],
    featureDetails: [
      {
        title: "Anında SSO ve Cüzdan Senkronizasyonu",
        description:
          "Satın alındığı saniye yönetim paneli SSO oturumunuza otomatik kredi olarak geçer.",
        icon: "Zap",
      },
      {
        title: "Fotogerçekçi 4K Render Çıktısı",
        description:
          "Mimari görselleştirme, katalog tasarımı ve e-ticaret stüdyo kalitesinde yapay zeka fotoğraflar.",
        icon: "Layers",
      },
    ],
    plans: [
      {
        id: "plan-ai-token-5-pack",
        tier: "BASIC",
        name: "5'li AI Jeton Paketi",
        description: "5 Adet Yüksek Çözünürlüklü AI Üretim Jetonu.",
        monthlyPrice: 490,
        yearlyPrice: 490,
        currency: "TRY",
        isPopular: true,
        maxUsers: 1,
        storageGb: 5,
        features: [
          "5 Adet AI Görsel Render Kredisi",
          "Ticari Kullanım Lisansı",
          "Süresiz Geçerlilik",
          "Anında SSO Entegrasyonu",
        ],
      },
    ],
    addons: [],
  },
];

const REAL_PORTFOLIO_CASES = [
  {
    slug: "arc-global-steel",
    company: "ARC Global Steel",
    title: "ARC Global Steel: Uluslararası Çelik Ticareti & B2B Dijital Kurumsal Altyapı",
    industry: "Çelik Üretimi, İhracat & Ağır Sanayi",
    summary:
      "Uluslararası pazarlarda faaliyet gösteren ARC Global Steel için yüksek hızlı, çok dilli, teknik ürün spesifikasyonlarını ve B2B teklif akışlarını yöneten modern kurumsal web ve dijital teklif altyapısı inşa edildi.",
    challenge:
      "Yurt dışı satın alma ekiplerinin çelik profil, tonaj ve sertifika bilgilerine hızlı erişememesi ve manuel e-posta üzerinden yürüyen teklif süreçlerinde yanıt sürelerinin uzaması.",
    solution: "Nexa Custom B2B Kurumsal Portal & Dinamik Teklif Akışı",
    architectureStack: ["Next.js App Router", "TypeScript", "MongoDB", "SEO/GEO Schema", "Cloud CDN"],
    relatedProductSlug: "nexa-custom",
    metrics: [
      { label: "Sayfa Açılış Hızı", value: "< 0.8sn", sub: "Global CDN Edge teslimatı" },
      { label: "B2B Teklif Akışı", value: "7/24", sub: "Yapılandırılmış teknik talep formu" },
      { label: "Teknik SEO Skoru", value: "98/100", sub: "Core Web Vitals tam uyum" },
    ],
    isPublished: true,
    sortOrder: 1,
  },
  {
    slug: "yusuf-oner",
    company: "Yusuf Öner",
    title: "Yusuf Öner: Yüksek Dönüşümlü Kurumsal Marka & Dijital Vitrin Mimarisi",
    industry: "Kurumsal Danışmanlık & Marka Yönetimi",
    summary:
      "Yusuf Öner markası için kurumsal otoriteyi güçlendiren, içerik yönetim paneliyle tam entegre, mobil öncelikli ve arama motoru görünürlüğü optimize edilmiş özel web ekosistemi hayata geçirildi.",
    challenge:
      "Statik ve güncellenmesi zor eski arayüz nedeniyle dijital vitrinin marka konumlandırmasını yansıtamaması ve organik arama trafiğinin düşük kalması.",
    solution: "Nexa Custom Marka Platformu & Dinamik CMS",
    architectureStack: ["Next.js", "Tailwind CSS", "MongoDB CMS", "Structured JSON-LD"],
    relatedProductSlug: "nexa-custom",
    metrics: [
      { label: "İçerik Güncelleme", value: "Anlık", sub: "Admin CMS & Revalidation" },
      { label: "Mobil Performans", value: "99/100", sub: "Lighthouse Mobil Skoru" },
      { label: "Organik Görünürlük", value: "+%140", sub: "Yapısal veri optimizasyonu" },
    ],
    isPublished: true,
    sortOrder: 2,
  },
  {
    slug: "kumpir-salad",
    company: "Kumpir Salad",
    title: "Kumpir Salad: Hızlı Servis Gastronomi Zinciri İçin Dijital Menü & Şube Operasyonu",
    industry: "Yeme-İçme & Hızlı Servis Restoran (QSR)",
    summary:
      "Kumpir Salad için müşteri deneyimini hızlandıran yüksek çözünürlüklü dijital QR menü, şube yönetimi, kampanya vitrini ve yoğun saatlerde sıfır gecikmeyle çalışan sipariş/operasyon altyapısı geliştirildi.",
    challenge:
      "Yoğun öğle ve akşam saatlerinde kasa önünde kuyruk oluşması, menü fiyat güncellemelerinin şubeler arasında senkronize edilememesi.",
    solution: "Nexa POS & QR Menü Gastronomi Ekosistemi",
    architectureStack: ["Next.js", "Nexa POS", "QR Menü & KDS", "MongoDB", "PWA"],
    relatedProductSlug: "nexa-pos",
    metrics: [
      { label: "Menü Güncelleme", value: "Tek Tık", sub: "Tüm şubelerde anında senkron" },
      { label: "Sipariş Hazırlık", value: "-%32", sub: "KDS mutfak ekranı hızı" },
      { label: "QR Menü Erişimi", value: "< 1sn", sub: "Mobil uygulama gerektirmeden" },
    ],
    isPublished: true,
    sortOrder: 3,
  },
  {
    slug: "small-wonder-coffee",
    company: "Small Wonder Coffee",
    title: "Small Wonder Coffee: Nitelikli Kahve Markası İçin Çok Şubeli POS & Sadakat Deneyimi",
    industry: "Kahve Zinciri & Franchise Perakende",
    summary:
      "Small Wonder Coffee markası için nitelikli kahve kültürünü dijital vitrine taşıyan, şube bazlı ürün/reçete kontrolü ve marka standartlarını koruyan franchise-uyumlu dijital altyapı oluşturuldu.",
    challenge:
      "Yeni şube açılışlarında konsept tutarlılığının korunması, barista reçete/stok takibi ve şubeler arası ciro görünürlüğünün tek panelde toplanması.",
    solution: "Nexa POS + Nexa Franchise Şube Standartları",
    architectureStack: ["Next.js", "Nexa POS", "Nexa Franchise", "Cloud Analytics"],
    relatedProductSlug: "nexa-franchise",
    metrics: [
      { label: "Şube Senkronizasyonu", value: "%100", sub: "Merkezi fiyat & reçete kontrolü" },
      { label: "Kasa İşlem Hızı", value: "18ms", sub: "Yoğun saatlerde kesintisiz satış" },
      { label: "Marka Tutarlılığı", value: "Standart", sub: "Dijital konsept rehberi" },
    ],
    isPublished: true,
    sortOrder: 4,
  },
  {
    slug: "beyaz-solar-enerji",
    company: "Beyaz Solar Enerji",
    title: "Beyaz Solar Enerji: GES Projeleri İçin Teknik Keşif & Kurumsal Dijital Platform",
    industry: "Yenilenebilir Enerji & Güneş Enerjisi (GES / EPC)",
    summary:
      "Beyaz Solar Enerji'nin endüstriyel çatı ve arazi GES kurulumları için teknik proje vitrini, mühendislik keşif talep hunisi ve kurumsal referans portföyünü yöneten yüksek performanslı B2B platform geliştirildi.",
    challenge:
      "Fabrika ve ticari işletmelerin güneş enerjisi yatırım geri dönüşünü (ROI) ve teknik kurulum süreçlerini şeffaf biçimde inceleyebileceği güvenilir bir dijital kanal eksikliği.",
    solution: "Nexa Custom EPC Web Platformu & Lead Otomasyonu",
    architectureStack: ["Next.js", "TypeScript", "MongoDB", "Lead CRM", "Technical SEO"],
    relatedProductSlug: "nexa-erp",
    metrics: [
      { label: "Nitelikli B2B Lead", value: "+%85", sub: "Yapılandırılmış keşif formu" },
      { label: "Proje Sunum Hızı", value: "Anlık", sub: "Dinamik referans portföyü" },
      { label: "Arama Görünürlüğü", value: "İlk Sayfa", sub: "Bölgesel GES aramaları" },
    ],
    isPublished: true,
    sortOrder: 5,
  },
  {
    slug: "iskenderun-garanti-temizlik",
    company: "İskenderun Garanti Temizlik",
    title: "İskenderun Garanti Temizlik: Saha Ekip Planlama & Bölgesel Hizmet Otomasyonu",
    industry: "Kurumsal & Bireysel Temizlik Hizmetleri",
    summary:
      "İskenderun Garanti Temizlik için saha ekiplerinin randevu planlamasını, bölgesel müşteri taleplerini ve hızlı WhatsApp/telefon dönüşümünü optimize eden yerel SEO uyumlu dijital hizmet platformu kuruldu.",
    challenge:
      "Telefon ve WhatsApp üzerinden dağınık gelen randevu taleplerinin saha ekiplerine düzenli atanamaması ve bölgesel Google aramalarında görünürlük ihtiyacı.",
    solution: "Tam Vaktinde Randevu & Yerel SEO Hizmet Platformu",
    architectureStack: ["Next.js", "Tam Vaktinde OS", "WhatsApp Entegrasyonu", "Local SEO Schema"],
    relatedProductSlug: "tam-vaktinde",
    metrics: [
      { label: "Randevu Dönüşümü", value: "3x", sub: "Tek tık talep & teyit akışı" },
      { label: "Ekip Planlama", value: "Merkezi", sub: "Sıfır çakışan saha görevi" },
      { label: "Yerel SEO", value: "Top 3", sub: "Bölgesel hizmet aramaları" },
    ],
    isPublished: true,
    sortOrder: 6,
  },
  {
    slug: "g-wash",
    company: "G Wash",
    title: "G Wash: Oto Bakım & Detailing İşletmesi İçin Randevu ve Hizmet Takip Sistemi",
    industry: "Otomotiv Bakım, Yıkama & Detailing",
    summary:
      "G Wash için araç kabul, paket seçimi, randevu planlama ve müşteri bilgilendirme süreçlerini dijitalleştiren modern hizmet vitrini ve operasyon akışı devreye alındı.",
    challenge:
      "Hafta sonu yoğunluklarında randevu çakışmaları, detailing paketlerinin şeffaf sunulamaması ve tekrar müşteri takibinin manuel yürütülmesi.",
    solution: "Tam Vaktinde Randevu OS & Paket Vitrini",
    architectureStack: ["Next.js", "Tam Vaktinde OS", "SMS/WhatsApp Bildirim", "MongoDB"],
    relatedProductSlug: "tam-vaktinde",
    metrics: [
      { label: "No-Show Oranı", value: "< %2", sub: "Otomatik randevu hatırlatma" },
      { label: "İstasyon Doluluğu", value: "+%45", sub: "Akıllı slot yönetimi" },
      { label: "Müşteri Geri Dönüşü", value: "+%38", sub: "Periyodik bakım hatırlatıcı" },
    ],
    isPublished: true,
    sortOrder: 7,
  },
  {
    slug: "cocuk-eli-anaokulu",
    company: "Çocuk Eli Anaokulu",
    title: "Çocuk Eli Anaokulu: Veliler İçin Güvenli Dijital İletişim & Kurumsal Eğitim Portalı",
    industry: "Okul Öncesi Eğitim Kurumu",
    summary:
      "Çocuk Eli Anaokulu için velilerin eğitim programlarını, beslenme/etkinlik akışlarını ve ön kayıt başvurularını güvenle takip edebileceği sıcak, hızlı ve KVKK uyumlu dijital kurum platformu tasarlandı.",
    challenge:
      "Veli bilgilendirme süreçlerinin mesajlaşma gruplarında kaybolması ve yeni dönem ön kayıt başvurularının düzenli bir veritabanında toplanamaması.",
    solution: "Nexa Custom Eğitim Portalı & Dijital Ön Kayıt",
    architectureStack: ["Next.js", "Tailwind CSS", "MongoDB", "KVKK Uyumlu Form Altyapısı"],
    relatedProductSlug: "nexa-custom",
    metrics: [
      { label: "Ön Kayıt Yönetimi", value: "%100 Dijital", sub: "Merkezi veli başvuru havuzu" },
      { label: "Veli Erişimi", value: "Mobil Uyumlu", sub: "Tüm cihazlarda hızlı arayüz" },
      { label: "İçerik Yönetimi", value: "Kolay CMS", sub: "Duyuru ve galeri kontrolü" },
    ],
    isPublished: true,
    sortOrder: 8,
  },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("HATA: .env içinde MONGODB_URI bulunamadı!");
    process.exit(1);
  }

  console.log("MongoDB bağlantısı kuruluyor...");
  await mongoose.connect(uri, { bufferCommands: false });
  const db = mongoose.connection.db!;
  const productsCol = db.collection("products");
  const subsCol = db.collection("subscriptions");
  const portfoliosCol = db.collection("portfolios");

  // 1. Gerçek aktif abonelik sayısını ürün bazında hesapla
  const salesAgg = await subsCol
    .aggregate([
      { $match: { status: "active" } },
      { $group: { _id: "$productId", count: { $sum: 1 } } },
    ])
    .toArray();
  const realSalesById = new Map<string, number>();
  for (const row of salesAgg) {
    if (row._id) realSalesById.set(String(row._id), Number(row.count || 0));
  }

  // 2. 7 aktif Nexa ürününü upsert et
  const activeSlugs = ACTIVE_CATALOG.map((p) => p.slug);
  console.log(`\n[1/3] ${ACTIVE_CATALOG.length} aktif Nexa ürünü MongoDB 'products' koleksiyonuna senkronize ediliyor...`);
  for (const prod of ACTIVE_CATALOG) {
    const existing = await productsCol.findOne({ slug: prod.slug });
    const realSales = existing ? realSalesById.get(String(existing._id)) ?? 0 : 0;

    await productsCol.updateOne(
      { slug: prod.slug },
      {
        $set: {
          ...prod,
          salesCount: realSales,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
    console.log(`  ✓ Upsert: ${prod.slug} (${prod.title}) | Gerçek Satış: ${realSales}`);
  }

  // 3. Eski/uyumsuz ürünleri silmeden arşivle (isActive: false) ve sahte salesCount değerlerini düzelt
  console.log("\n[2/3] Eski/uyumsuz ürünler arşivleniyor ve sahte satış sayaçları düzeltiliyor...");
  const legacyProducts = await productsCol
    .find({ slug: { $nin: activeSlugs } })
    .toArray();

  for (const legacy of legacyProducts) {
    const realSales = realSalesById.get(String(legacy._id)) ?? 0;
    await productsCol.updateOne(
      { _id: legacy._id },
      {
        $set: {
          isActive: false,
          salesCount: realSales,
          updatedAt: new Date(),
        },
      },
    );
    console.log(
      `  ✓ Arşivlendi (isActive: false): "${legacy.title || legacy.slug}" | Eski satış: ${legacy.salesCount ?? 0} -> Gerçek: ${realSales}`,
    );
  }

  // 4. 8 Gerçek Müşteri Portföyü projesini upsert et
  console.log(`\n[3/3] ${REAL_PORTFOLIO_CASES.length} gerçek müşteri vaka çalışması 'portfolios' koleksiyonuna yazılıyor...`);
  for (const item of REAL_PORTFOLIO_CASES) {
    await portfoliosCol.updateOne(
      { slug: item.slug },
      {
        $set: {
          ...item,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
    console.log(`  ✓ Portföy Upsert: ${item.company} (${item.slug})`);
  }

  const totalActiveProducts = await productsCol.countDocuments({ isActive: true });
  const totalArchivedProducts = await productsCol.countDocuments({ isActive: false });
  const totalPortfolios = await portfoliosCol.countDocuments({ isPublished: true });

  console.log("\n=== SENKRONİZASYON ÖZETİ ===");
  console.log(`Aktif Ürünler   : ${totalActiveProducts}`);
  console.log(`Arşivli Ürünler : ${totalArchivedProducts}`);
  console.log(`Gerçek Portföy  : ${totalPortfolios}`);
  console.log("Gerçek users/quotes/leads kayıtlarına DOKUNULMADI.");

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("sync-catalog hatası:", err);
  process.exit(1);
});

