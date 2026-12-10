export interface GlossarySeedSpec {
  slug: string;
  title: string;
  category: string;
  relatedProductSlug: string;
  relatedProductName: string;
  excerpt: string;
  paragraphs: [string, string, string];
  keyTakeaways: [string, string, string];
}

export const FIFTY_GLOSSARY_TERMS: GlossarySeedSpec[] = [
  {
    slug: "iso-19650-cde-ortak-veri-ortami",
    title: "ISO 19650 CDE (Ortak Veri Ortamı)",
    category: "İnşaat & BIM Standartları",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "ISO 19650 standardına göre inşaat ve altyapı projelerindeki tüm BIM modelleri, çizimler ve dokümanların tekil doğru kaynakta (Single Source of Truth) yönetildiği dijital ekosistemdir.",
    paragraphs: [
      "ISO 19650 Common Data Environment (CDE), bir yapı projesinin tasarım, ihale, şantiye imalatı ve işletme aşamalarında üretilen tüm grafik ve grafik dışı verilerin merkezi olarak depolandığı, versiyonlandığı ve paylaşıldığı uluslararası standarttır. E-posta ekleri veya dağınık klasörlerde oluşan revizyon karmaşasını ortadan kaldırır.",
      "Standart, her dokümanın dört kesin yaşam döngüsü aşamasından geçmesini zorunlu kılar: WIP (Çalışma Aşamasında), Shared (Disiplinler Arası Paylaşılan), Published (İmalata Onaylanmış) ve Archived (Tarihsel Arşiv). Bu yapı sayesinde sahadaki mühendis yalnızca onaylanmış son revizyona erişebilir.",
      "Nexa ERP, ISO 19650 uyumlu CDE mimarisini çevrimdışı şantiye erişimi ve QR kodlu pafta doğrulamasıyla birleştirerek hatalı revizyondan kaynaklanan kırım ve yeniden yapım maliyetlerini sıfırlar.",
    ],
    keyTakeaways: [
      "WIP, Shared, Published ve Archived olmak üzere 4 zorunlu doküman yaşam döngüsü tanımlar.",
      "Sahada eski pafta revizyonuyla hatalı imalat yapılmasını teknik olarak engeller.",
      "Uluslararası EPC ve büyük kamu/özel taahhüt projelerinde temel uyumluluk kriteridir.",
    ],
  },
  {
    slug: "5d-bim-hakedis-blokesi",
    title: "5D BIM Hakediş Blokesi",
    category: "İnşaat & BIM Standartları",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "3D yapı modelinin zaman (4D) ve maliyet/metraj (5D) boyutlarıyla birleştirilerek sözleşme dışı veya hatalı imalatlarda taşeron ödemelerinin otomatik durdurulması mekanizmasıdır.",
    paragraphs: [
      "5D BIM (Building Information Modeling), üç boyutlu mimari/statik geometrinin üzerine iş programı (4D) ve birim fiyat/maliyet (5D) verilerinin entegre edildiği ileri mühendislik yaklaşımıdır. Her kolon, kiriş, duvar veya tesisat hattı kendi kesin metraj ve maliyet kodunu taşır.",
      "5D BIM Hakediş Blokesi ise bu modelin şantiye finans kontrolüne aktif olarak bağlanmasıdır. Taşeron bir imalat için hakediş talep ettiğinde yazılım; talep edilen miktarı 3D modelin onaylı hacmiyle ve ilgili elemanın kalite kontrol (NCR) statüsüyle karşılaştırır. Metraj aşımı veya açık kalite uygunsuzluğu varsa ödeme kalemi otomatik bloke edilir.",
      "Nexa ERP'nin 5D BIM bloke motoru, geleneksel şantiyelerde ortalama %3 ila %5 seviyesinde görülen metraj şişirmesi ve hatalı imalat ödemelerini daha fatura kesilmeden önler.",
    ],
    keyTakeaways: [
      "3D geometri + 4D zaman + 5D maliyet verilerini tek finansal kontrol kapısında birleştirir.",
      "Açık kalite uygunsuzluğu (NCR) veya metraj aşımı olan hakediş kalemlerini otomatik durdurur.",
      "Taşeron mutabakat süresini günlerden saatlere indirirken şeffaf kanıt sunar.",
    ],
  },
  {
    slug: "offline-first-pwa-ve-dexie-js",
    title: "Offline-First PWA ve Dexie.js Senkronizasyonu",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "İnternet bağlantısının olmadığı veya kararsız olduğu saha ortamlarında uygulamaların yerel IndexedDB veritabanı üzerinden kesintisiz çalışmasını sağlayan modern web mimarisidir.",
    paragraphs: [
      "Offline-First (Önce Çevrimdışı) mimari, ağ bağlantısını bir zorunluluk değil geliştirme (enhancement) olarak ele alır. Progressive Web App (PWA) Service Worker teknolojisi sayesinde uygulama arayüzü ve mantığı cihazda yerel olarak barındırılır; GSM sinyali sıfır olan bodrum katlarda veya tünellerde bile anında açılır.",
      "Dexie.js, tarayıcıların yerleşik NoSQL depolama motoru olan IndexedDB üzerinde yüksek performanslı, tip güvenli ve şifrelenebilir veri yönetimi sağlayan kütüphanedir. Saha personeli internetsiz ortamda hakediş, fotoğraf ve form girişi yaptığında veriler atomik olarak yerel kuyruğa yazılır.",
      "Bağlantı yeniden kurulduğunda arka plan senkronizasyon motoru yalnızca değişen delta paketlerini sunucuya iletir. Nexa ERP ve Nexa POS bu mimari sayesinde ağ kesintilerinde sıfır veri kaybı ve kesintisiz operasyon garantisi sunar.",
    ],
    keyTakeaways: [
      "İnternet kopsa bile veri girişi, fotoğraf ekleme ve kasa satışı kesintisiz devam eder.",
      "Dexie.js + IndexedDB kombinasyonu tarayıcı kapansa dahi yerel verileri güvenle korur.",
      "Ağ geldiğinde otomatik delta senkronizasyonu ve çakışma çözümü uygular.",
    ],
  },
  {
    slug: "yibf-yapi-iliski-bilgi-formu-entegrasyonu",
    title: "YİBF (Yapı İlişki Bilgi Formu) Entegrasyonu",
    category: "İnşaat & Mevzuat",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Türkiye 4708 sayılı Yapı Denetim Kanunu kapsamında her yapıya atanan tekil YİBF kimliğinin şantiye beton dökümü, demir kontrolü ve laboratuvar süreçleriyle dijitalleştirilmesidir.",
    paragraphs: [
      "YİBF (Yapı İlişki Bilgi Formu), Türkiye'de yapı denetimine tabi her inşaat için Çevre, Şehircilik ve İklim Değişikliği Bakanlığı sisteminde üretilen benzersiz kimlik numarasıdır. Ruhsat, şantiye şefi, müteahhit ve yapı denetim kuruluşu arasındaki tüm yasal süreçler bu numara üzerinden izlenir.",
      "Geleneksel şantiyelerde YİBF kapsamındaki demir teslim tutanakları, beton irsaliyeleri ve EBİS çipli beton numune kırım sonuçları fiziki klasörlerde tutulur. Bu durum, deprem yönetmeliği denetimlerinde belge eksikliği ve seviye tespit gecikmelerine yol açar.",
      "Nexa ERP, tüm saha kalite tutanaklarını ve beton döküm kayıtlarını YİBF numarasıyla eşleştirerek yapı denetim firmalarıyla dijital onay akışı kurar ve denetime her an hazır arşiv sunar.",
    ],
    keyTakeaways: [
      "4708 sayılı Yapı Denetim Kanunu süreçlerini şantiye yazılımıyla birebir eşleştirir.",
      "Beton numune 7/28 günlük kırım sonuçlarını kat ve aks bazında YİBF'e bağlar.",
      "Resmi denetim ve iskan aşamalarında belge hazırlama süresini dakikalara indirir.",
    ],
  },
  {
    slug: "stage-gate-franchise-rollout-modeli",
    title: "Stage-Gate Franchise Rollout Modeli",
    category: "Franchise & Operasyon",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    excerpt:
      "Yeni mağaza veya şube açılış süreçlerini zorunlu onay kapılarına (Gate) bölerek bütçe aşımı ve açılış gecikmelerini önleyen kurumsal proje yönetim metodolojisidir.",
    paragraphs: [
      "Stage-Gate metodolojisi, karmaşık şube açılış (rollout) projelerini ardışık aşamalara (Stage) ve bu aşamalar arasındaki zorunlu kalite/onay kapılarına (Gate) ayırır. Franchise dünyasında bu aşamalar tipik olarak Lokasyon Fizibilitesi, Kira & Hukuk, Mimari Konsept, Dekorasyon İnşaatı, Ekipman Kurulumu ve Açılış QA adımlarından oluşur.",
      "Her kapıda tanımlı zorunlu çıktılar (örneğin imzalı kira kontratı veya onaylı elektrik projesi) sisteme yüklenip sorumlu yönetici tarafından onaylanmadan sonraki aşamanın bütçesi veya taşeron iş emri açılmaz. Bu disiplin, eksik ruhsatla inşaata başlama gibi pahalı hataları önler.",
      "Nexa Franchise, Stage-Gate mimarisini görsel Kanban panoları ve şube açılış haritasıyla birleştirerek zincir markaların mağaza açılış sürelerini ortalama %65'e kadar kısaltır.",
    ],
    keyTakeaways: [
      "Eksik hukuki veya teknik evrakla bir sonraki şube açılış aşamasına geçilmesini engeller.",
      "Hukuk, mimari, satın alma ve operasyon departmanlarını tek zaman çizelgesinde hizalar.",
      "Kira ödemeye başlanan boş gün sayısını azaltarak yatırım geri dönüşünü hızlandırır.",
    ],
  },
  {
    slug: "kds-kitchen-display-system-mutfak-ekrani",
    title: "KDS (Kitchen Display System) Mutfak Ekranı",
    category: "Restoran & POS Teknolojisi",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "Restoran ve kafelerde kağıt adisyon yazıcılarının yerini alan, siparişleri hazırlık istasyonlarına dijital olarak yönlendiren ve pişirme sürelerini ölçen mutfak yönetim ekranıdır.",
    paragraphs: [
      "KDS (Kitchen Display System), POS kasasından, garson el terminalinden, QR menüden veya online yemek platformlarından gelen siparişleri doğrudan mutfaktaki dokunmatik ekranlara ileten dijital iş akışı sistemidir. Sıcak mutfak, soğuk meze, ızgara ve bar gibi istasyonlar yalnızca kendi hazırlayacakları kalemleri görür.",
      "Sistem her sipariş için hedef hazırlık süresi (SLA) sayacı çalıştırır; gecikmeye yaklaşan masaları sarı ve kırmızı renklerle uyarır. Şef yemeği tamamladığında ekrana dokunarak garsonun terminaline 'Servis Hazır' bildirimi gönderir.",
      "Nexa POS KDS modülü, kağıt fiş kayıplarını, yanlış pişirme derecesi hatalarını ve mutfak içi bağırma/karmaşayı ortadan kaldırarak yoğun saatlerde servis hızını %30'un üzerinde artırır.",
    ],
    keyTakeaways: [
      "Siparişleri kategoriye göre sıcak, soğuk ve bar ekranlarına otomatik dağıtır.",
      "Renk kodlu SLA sayaçlarıyla geciken masaları anında görünür kılar.",
      "Ortalama yemek hazırlık süresini ölçerek mutfak darboğazlarını raporlar.",
    ],
  },
  {
    slug: "sap-odata-ve-fiori-entegrasyonu",
    title: "SAP OData & Fiori Entegrasyonu",
    category: "Kurumsal Entegrasyon",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "SAP S/4HANA ve ECC sistemlerinin modern web ve mobil uygulamalarla standart HTTP/REST ve JSON protokolü üzerinden güvenli biçimde çift yönlü haberleşmesini sağlayan katmandır.",
    paragraphs: [
      "OData (Open Data Protocol), SAP'nin modern entegrasyon ve Fiori arayüz stratejisinin temelini oluşturan standartlaştırılmış REST API protokolüdür. Karmaşık ve eski RFC/IDoc yapılarına kıyasla JSON/XML formatında doğrudan web ve mobil uygulamalarla iletişim kurar.",
      "Clean Core (Temiz Çekirdek) yaklaşımıyla SAP standart kodlarına müdahale etmeden dışarıda modern Next.js portalleri, B2B bayi ekranları veya saha mobil uygulamaları geliştirmek için OData servisleri kritik rol oynar. Böylece SAP yükseltmeleri sırasında özel yazılımlar bozulmaz.",
      "Nexa Custom, SAP OData v2/v4 servislerini yüksek hızlı ara katman (caching + kuyruk) ile sarmalayarak kurumsal müşterilere 18ms yanıt süreli modern kullanıcı deneyimi sunar.",
    ],
    keyTakeaways: [
      "SAP çekirdeğini bozmadan (Clean Core) modern web ve mobil uygulamalar geliştirilmesini sağlar.",
      "Stok, cari hesap, fatura ve hakediş verilerini çift yönlü gerçek zamanlı senkronize eder.",
      "Saha ve bayi kullanıcıları için yüksek SAP GUI lisans maliyetlerini optimize eder.",
    ],
  },
  {
    slug: "ble-beacon-ve-geofencing-isg-takibi",
    title: "BLE Beacon ve Geofencing İSG Takibi",
    category: "Endüstriyel IoT & İSG",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Düşük enerjili Bluetooth sensörleri ve sanal çit (Geofencing) teknolojisiyle şantiye ve fabrikalardaki tehlikeli bölgelere yetkisiz personel girişini anlık tespit eden güvenlik sistemidir.",
    paragraphs: [
      "BLE (Bluetooth Low Energy) Beacon, son derece düşük pil tüketimiyle saniyede birkaç kez benzersiz kimlik sinyali yayan minyatür radyo vericisidir. İnşaat şantiyelerinde personel baretlerine takılan beacon etiketleri, kule vinç altı veya yüksek iskele gibi riskli noktalardaki sabit okuyucular tarafından algılanır.",
      "Geofencing (Sanal Çit) yazılım katmanı, tehlikeli sahaların dijital sınırlarını çizer. Yüksekte çalışma sertifikası olmayan veya belgesinin süresi dolmuş bir personel bu bölgeye adım attığında İSG uzmanının ekranına ve mobil cihazına anında uyarı düşer.",
      "Nexa ERP İSG modülü, BLE Geofencing teknolojisini acil durum toplanma alanı sayımı ve dijital İSG kayıt defteriyle birleştirerek iş kazası risklerini proaktif olarak minimize eder.",
    ],
    keyTakeaways: [
      "Vinç altı, derin kazı ve yüksek iskele gibi riskli bölgelerde 7/24 dijital sınır güvenliği sağlar.",
      "Sertifikası eksik personelin tehlikeli alana girişinde milisaniyelik alarm üretir.",
      "Acil tahliye anlarında sahada kalan personel sayısını anlık olarak doğrular.",
    ],
  },
  {
    slug: "punch-list-qa-kalite-teslim-denetimi",
    title: "Punch List (QA) Kalite ve Teslim Denetimi",
    category: "İnşaat & Franchise",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    excerpt:
      "İnşaat veya mağaza dekorasyon projelerinin kesin kabulünden önce tespit edilen eksik ve kusurlu imalatların yüklenici bazında takip edilip kapatıldığı dijital kalite listesi sürecidir.",
    paragraphs: [
      "Punch List, bir projenin sözleşmeye ve teknik şartnameye tam uygun olarak teslim edilebilmesi için giderilmesi gereken eksik, hasarlı veya hatalı iş kalemlerinin yapılandırılmış listesidir. Mimari, elektrik, mekanik ve mobilya kalemlerini kapsar.",
      "Dijital Punch List sistemlerinde saha kontrolörü eksikleri doğrudan kat planı üzerine işaretler, fotoğraf ekler ve sorumlu taşerona terminli görev olarak atar. Taşeron düzeltme fotoğrafını yükleyip kontrolör onaylayana kadar madde açık kalır.",
      "Nexa Franchise ve Nexa ERP'de Punch List doğrudan kesin kabul ve son hakediş ödemesine bağlıdır; kritik kusurlar kapanmadan ödeme blokesi kalkmaz.",
    ],
    keyTakeaways: [
      "Eksik imalatları fotoğraf, plan koordinatı ve sorumlu taşeron bazında kayıt altına alır.",
      "Açık kritik QA maddesi varken taşeron kesin kabul ödemesini otomatik kilitler.",
      "Çoklu şube açılışlarında ve konut teslimlerinde marka kalite standardını garanti eder.",
    ],
  },
  {
    slug: "headless-api-first-eticaret-mimarisi",
    title: "Headless API-First E-Ticaret Mimarisi",
    category: "E-Ticaret & Yazılım",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "E-ticaret mağazasının kullanıcı arayüzü (frontend) ile sepet, stok ve ödeme mantığının (backend) birbirinden ayrılıp yüksek hızlı API'ler üzerinden haberleştiği modern mimaridir.",
    paragraphs: [
      "Headless (Başsız) e-ticaret mimarisinde ön yüz (Next.js web mağazası, mobil uygulama, B2B bayi portalı veya kiosk) arka uç ticaret motorundan tamamen bağımsızdır. Tüm veri alışverişi yüksek performanslı REST veya GraphQL API'leri üzerinden gerçekleşir.",
      "Bu ayrım sayesinde işletmeler aynı ürün, stok ve fiyat motorunu kullanarak hem B2C son kullanıcıya hem B2B bayilere hem de mobil uygulamalara milisaniyeler içinde açılan özelleştirilmiş deneyimler sunabilir. Geleneksel şablon kısıtlamaları ortadan kalkar.",
      "Nexa Commerce, Next.js App Router ve Edge önbellekleme ile birleşen Headless mimarisi sayesinde yüksek kampanya trafiğinde bile 35ms altı API yanıt süresi ve üstün SEO performansı sağlar.",
    ],
    keyTakeaways: [
      "Ön yüz ve arka ucu ayırarak sınırsız tasarım ve hız optimizasyonu sunar.",
      "Tek arka uçtan B2B portal, B2C mağaza ve mobil uygulamayı aynı anda besler.",
      "Core Web Vitals ve teknik SEO skorlarını üst düzeye çıkararak organik dönüşümü artırır.",
    ],
  },
  {
    slug: "drone-4d-dijital-ikiz-ve-ortofoto",
    title: "Drone 4D Dijital İkiz ve Ortofoto Haritalama",
    category: "İnşaat & BIM Standartları",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Periyodik drone uçuşlarıyla elde edilen yüksek çözünürlüklü ortofoto ve nokta bulutu verilerinin proje zaman çizelgesiyle (4D) eşleştirilerek fiili ilerlemenin ölçülmesidir.",
    paragraphs: [
      "Ortofoto, drone ile çekilen yüzlerce hava fotoğrafının geometrik bozulmalardan arındırılarak ölçekli ve koordinatlı tek bir haritaya dönüştürülmesidir. Nokta bulutu (point cloud) ile birleştiğinde şantiyenin santimetre hassasiyetinde dijital ikizi oluşur.",
      "Bu verilerin haftalık veya aylık olarak iş programıyla (4D) üst üste bindirilmesi, kazı-dolgu hafriyat hacimlerinin anlık hesaplanmasını ve planlanan ile fiili ilerleme arasındaki sapmaların görsel olarak tespit edilmesini sağlar.",
      "Nexa ERP, drone 4D dijital ikiz verilerini şantiye hakediş ve yatırımcı raporlarına entegre ederek geniş sahaların uzaktan şeffaf yönetimini mümkün kılar.",
    ],
    keyTakeaways: [
      "Hafriyat ve stok yığını hacimlerini topografik ekip beklemeden dakikalar içinde hesaplar.",
      "Zaman kaydırmalı görsel karşılaştırma ile fiili ilerleme sapmalarını anında ortaya çıkarır.",
      "Yatırımcı ve üst yönetim için tartışmasız görsel kanıt arşivi oluşturur.",
    ],
  },
  {
    slug: "multi-tenant-bulut-mimarisi",
    title: "Multi-Tenant (Çok Kiracılı) Bulut Mimarisi",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Tek bir SaaS yazılım altyapısının birden fazla kurumsal müşteriye (tenant) tam veri izolasyonu ve bağımsız yapılandırma ile eşzamanlı hizmet vermesini sağlayan mimaridir.",
    paragraphs: [
      "Multi-Tenant mimari, B2B SaaS platformlarının ölçeklenebilirliğinin temelidir. Her müşteri (tenant) ortak uygulama kodunu kullanırken kendi veritabanı şeması veya sıkı tenant kimliği filtresiyle tamamen izole bir veri alanında çalışır.",
      "Bu yapı sayesinde yeni bir sürüm veya güvenlik yaması yayınlandığında yüzlerce kurumsal müşteri aynı anda ve kesintisiz olarak güncellenir. Ayrıca her tenant için özel alan adı, logo, kullanıcı kotası ve modül yetkileri dinamik olarak yönetilebilir.",
      "Nexa ekosistemindeki tüm SaaS ürünleri ve Nexa Custom ile geliştirilen B2B platformlar, yüksek güvenlikli multi-tenant izolasyonu ve otomatik tenant provisioning altyapısıyla çalışır.",
    ],
    keyTakeaways: [
      "Tek kod tabanından yüzlerce kurumsal müşteriye tam veri izolasyonuyla hizmet verir.",
      "Yeni müşteri kurulumunu günlerden saniyelere indiren otomatik provisioning sağlar.",
      "Bakım, güncelleme ve altyapı maliyetlerini klasik tekil kurulumlara göre %70+ düşürür.",
    ],
  },
  {
    slug: "sso-single-sign-on-tek-oturum-acma",
    title: "SSO (Single Sign-On) Tek Oturum Açma",
    category: "Güvenlik & Kimlik",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Kullanıcıların tek bir doğrulanmış kurumsal kimlikle ERP, POS, CRM ve müşteri portalı gibi birden fazla uygulamaya tekrar şifre girmeden güvenle erişmesini sağlayan kimlik mimarisidir.",
    paragraphs: [
      "Single Sign-On (SSO), kriptografik olarak imzalanmış belirteçler (JWT, OAuth 2.0, OIDC veya SAML 2.0) aracılığıyla kimlik doğrulamayı merkezi bir otoriteye taşır. Kullanıcı ana portalda oturum açtığında yetkili olduğu tüm alt SaaS uygulamalarına tek tıkla geçiş yapar.",
      "Güvenlik açısından en büyük kazanım, şifre yorgunluğunun ortadan kalkması ve işten ayrılan bir çalışanın tüm sistemlerdeki erişiminin tek bir merkezden saniyeler içinde iptal edilebilmesidir.",
      "Nexa Platformu, müşterilerinin satın aldığı tüm ürünlere (Nexa ERP, Franchise, POS, Tam Vaktinde) imzalı SSO köprüsü üzerinden güvenli ve kesintisiz tek tık erişim sağlar.",
    ],
    keyTakeaways: [
      "Çoklu şifre karmaşasını ortadan kaldırarak kullanıcı verimliliğini ve güvenliği artırır.",
      "Merkezi erişim iptali sayesinde personel ayrılışlarında güvenlik açığı bırakmaz.",
      "JWT, OAuth 2.0 ve SAML 2.0 standartlarıyla kurumsal dizinlere tam uyum sağlar.",
    ],
  },
  {
    slug: "royalty-ve-ciro-payi-otomasyonu",
    title: "Royalty (İsim Hakkı) ve Ciro Payı Otomasyonu",
    category: "Franchise & Operasyon",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    excerpt:
      "Franchise zincirlerinde şubelerin POS cirolarından sözleşmeye göre isim hakkı ve reklam katkı payının otomatik hesaplanıp faturalandırılması sürecidir.",
    paragraphs: [
      "Franchise iş modelinde ana marka (franchisor), şube işletmecilerinden (franchisee) aylık brüt veya net ciro üzerinden belirli oranlarda royalty (isim hakkı) ve ortak pazarlama fonu tahsil eder. Şube sayısı 10'u aştığında bu hesaplamaların Excel ile yürütülmesi ciddi mutabakat hatalarına yol açar.",
      "Royalty otomasyonu, şube POS sistemlerinden günlük satış verilerini API aracılığıyla toplar. Kademeli oranlar, minimum garanti tutarları ve muafiyet dönemleri kural motoruyla otomatik uygulanarak şeffaf dönem sonu ekstresi üretilir.",
      "Nexa Franchise, royalty hesaplamasını cari yaşlandırma ve otomatik ödeme hatırlatmalarıyla birleştirerek ana merkezin nakit akışını güvence altına alır.",
    ],
    keyTakeaways: [
      "POS verilerinden sıfır manuel müdahale ile doğru royalty ve reklam fonu hesaplar.",
      "Şube bazlı farklı sözleşme oranlarını ve kademeli tarifeleri destekler.",
      "Ana merkez ile şube yatırımcıları arasında şeffaf ve tartışmasız finansal mutabakat kurar.",
    ],
  },
  {
    slug: "rma-return-merchandise-authorization-sureci",
    title: "RMA (Hasarlı / İade Teslimat) Yönetimi",
    category: "Tedarik Zinciri & Franchise",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    excerpt:
      "Şube açılışlarında veya B2B sevkiyatlarda hasarlı, eksik ya da hatalı gelen ürünlerin fotoğraflı tutanakla kayıt altına alınıp tedarikçiden tazmin/değişim sürecinin yönetilmesidir.",
    paragraphs: [
      "RMA (Return Merchandise Authorization), tedarik zincirinde kusurlu veya hasarlı teslim edilen malzeme ve ekipmanların iade, değişim veya fatura kesintisi işlemlerini standartlaştıran protokoldür. Özellikle eşzamanlı çoklu mağaza açılışlarında mobilya ve mutfak cihazı hasarları büyük finansal kayıp kaynağıdır.",
      "Dijital RMA akışında teslimatı alan saha personeli paket hasarını anında fotoğraflar, barkodla eşleştirir ve tedarikçiye resmi talep numarası açar. Sorun çözülene kadar ilgili tedarikçi faturasına otomatik ödeme blokesi uygulanır.",
      "Nexa Franchise konsolide satın alma modülü, RMA takibini tedarikçi performans puanına (OTIF) bağlayarak kronik sorunlu tedarikçilerin tespit edilmesini sağlar.",
    ],
    keyTakeaways: [
      "Teslimat anında fotoğraflı ve zaman damgalı hasar ispatı oluşturur.",
      "Hasarlı ürün tazmin edilmeden tedarikçi faturasının ödenmesini engeller.",
      "Tedarikçi hasar oranlarını ölçerek satın alma müzakerelerinde veri gücü sağlar.",
    ],
  },
  {
    slug: "pod-proof-of-delivery-dijital-teslimat-ispati",
    title: "POD (Proof of Delivery) Dijital Teslimat İspatı",
    category: "Lojistik & Filo",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Sevkiyatın doğru alıcıya, eksiksiz ve zamanında ulaştığının sürücü mobil uygulaması üzerinden dijital imza, paket fotoğrafı ve GPS koordinatıyla belgelenmesidir.",
    paragraphs: [
      "POD (Proof of Delivery), B2B dağıtım ve e-ticaret lojistiğinde teslimat sonrası doğabilecek 'ürün gelmedi' veya 'eksik/hasarlı geldi' itirazlarını tamamen ortadan kaldıran dijital kanıt mekanizmasıdır. Geleneksel kağıt irsaliyelerin araç içinde kaybolması veya ofise günler sonra dönmesi sorununu çözer.",
      "Sürücü teslimat adresine ulaştığında mobil ekrandan alıcının dokunmatik imzasını alır, gerekirse paket fotoğrafını çeker. Sistem bu kaydı anlık GPS koordinatı ve saat damgasıyla mühürleyerek merkez panele ve müşteriye PDF olarak iletir.",
      "Nexa Commerce filo modülü, POD kaydı tamamlandığı anda ERP'de sevk faturasını tetikleyerek tahsilat döngüsünü hızlandırır.",
    ],
    keyTakeaways: [
      "Dijital imza, fotoğraf ve GPS koordinatıyla tartışmasız teslimat kanıtı üretir.",
      "Kağıt irsaliye kayıplarını ve buna bağlı faturalandırma gecikmelerini ortadan kaldırır.",
      "Kısmi teslimat ve kapıda iade kayıtlarını anında merkez stoğuna bildirir.",
    ],
  },
  {
    slug: "dinamik-rota-optimizasyonu-vrp",
    title: "Dinamik Rota Optimizasyonu (VRP)",
    category: "Lojistik & Filo",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Araç kapasitesi, teslimat saat pencereleri ve trafik verilerini dikkate alarak çoklu araç filoları için en düşük maliyetli dağıtım güzergahını hesaplayan optimizasyon algoritmasıdır.",
    paragraphs: [
      "Araç Rotalama Problemi (Vehicle Routing Problem — VRP), belirli sayıda aracın onlarca veya yüzlerce müşteriye en kısa mesafe ve en düşük yakıt maliyetiyle ulaşmasını sağlayan matematiksel optimizasyon disiplinidir. Zaman pencereleri (VRPTW) ve ağırlık/hacim kapasite kısıtlarını aynı anda çözer.",
      "Dinamik rota optimizasyonu, sabah çizilen statik planın ötesine geçerek gün içinde gelen acil siparişleri veya trafik tıkanıklıklarını anlık olarak değerlendirip en uygun araca yeni durak atayabilir.",
      "Nexa Commerce ve Tam Vaktinde platformlarındaki akıllı rota motoru, dağıtım ve saha servis filolarında ortalama %20-%30 yakıt tasarrufu ve %35 daha fazla günlük teslimat kapasitesi sunar.",
    ],
    keyTakeaways: [
      "Araç tonaj/desi kapasitesi ve müşteri çalışma saatlerini aynı anda optimize eder.",
      "Dağıtım filolarında yakıt tüketimini ve boş kilometreleri %20-30 oranında azaltır.",
      "Gün içi acil siparişleri en yakın uygun araca dinamik olarak yönlendirir.",
    ],
  },
  {
    slug: "paytr-3d-secure-ve-webhook-dogrulamasi",
    title: "PayTR 3D Secure ve HMAC Webhook Doğrulaması",
    category: "Fintek & Ödeme",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Online tahsilatlarda kart sahibinin banka üzerinden doğrulanması ve ödeme sonucunun sunucudan sunucuya kriptografik imza (HMAC-SHA256) ile güvenli işlenmesi mimarisidir.",
    paragraphs: [
      "3D Secure, online kredi kartı işlemlerinde kart sahibinin bankası tarafından SMS/mobil onay ile doğrulanmasını sağlayan güvenlik protokolüdür; işletmeyi ters ibraz (chargeback) riskine karşı korur.",
      "Ancak güvenli bir ödeme akışı için yalnızca 3D Secure yeterli değildir. Müşteri ödeme sonrası tarayıcıyı kapatsa dahi PayTR sunucularının arka planda gönderdiği bildirim (webhook) isteğinin HMAC-SHA256 hash kontrolünden geçirilerek idempotent biçimde işlenmesi gerekir.",
      "Nexa ödeme altyapısı, fiyat hesaplamasını tamamen sunucuda yapar, PayTR token'ını güvenli üretir ve doğrulanmış webhook geldiği saniye siparişi onaylayıp SSO lisansını aktive eder.",
    ],
    keyTakeaways: [
      "Sunucu tarafı fiyat doğrulaması ile istemci kaynaklı tutar manipülasyonunu engeller.",
      "HMAC-SHA256 imza doğrulaması sayesinde sahte ödeme bildirimlerini reddeder.",
      "İdempotent webhook tasarımı ile çift tahsilat veya çift lisans üretimi riskini sıfırlar.",
    ],
  },
  {
    slug: "gib-efatura-ve-earsiv-api-entegrasyonu",
    title: "GİB e-Fatura ve e-Arşiv API Entegrasyonu",
    category: "Fintek & Mevzuat",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "Satış veya abonelik ödemesi tamamlandığında Gelir İdaresi Başkanlığı standartlarında UBL-TR formatlı elektronik faturanın otomatik üretilip iletilmesi entegrasyonudur.",
    paragraphs: [
      "Türkiye'de vergi mevzuatı gereği e-Fatura mükelleflerine kesilen ticari faturaların GİB sistemi üzerinden, mükellef olmayan nihai tüketicilere kesilen faturaların ise e-Arşiv formatında düzenlenmesi zorunludur. Bu ayrımın manuel kontrolü yoğun operasyonlarda ciddi hata kaynağıdır.",
      "API tabanlı entegrasyonda müşterinin VKN/TCKN bilgisi anında GİB mükellef listesinde sorgulanır; doğru senaryo (Temel/Ticari e-Fatura veya e-Arşiv) seçilerek UBL-TR XML belgesi saniyeler içinde onaylanır.",
      "Nexa POS, Nexa Commerce ve Tam Vaktinde sistemleri, satış anında tek tıkla e-Fatura/e-Arşiv üreterek muhasebe mutabakat yükünü ortadan kaldırır.",
    ],
    keyTakeaways: [
      "VKN/TCKN üzerinden anlık e-Fatura mükellefiyeti sorgulayarak yanlış senaryo riskini önler.",
      "Satış anında saniyeler içinde yasal geçerli PDF fatura oluşturup müşteriye iletir.",
      "Muhasebe programlarına otomatik fiş aktarımı ile ay sonu kapanışını hızlandırır.",
    ],
  },
  {
    slug: "opc-ua-ve-modbus-plc-haberlesmesi",
    title: "OPC-UA ve Modbus Endüstriyel PLC Haberleşmesi",
    category: "Endüstriyel IoT & İSG",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Fabrika makinelerindeki PLC kontrol cihazlarından üretim adedi, sıcaklık, basınç ve duruş verilerinin modern bulut yazılımlarına güvenli aktarılmasını sağlayan endüstriyel protokollerdir.",
    paragraphs: [
      "Modbus (RTU/TCP) ve OPC-UA (Open Platform Communications Unified Architecture), üretim tesislerindeki Siemens, Allen-Bradley, Schneider gibi farklı marka PLC ve sensörlerle veri alışverişi yapmanın evrensel endüstriyel standartlarıdır.",
      "OPC-UA, şifreleme, kimlik doğrulama ve hiyerarşik veri modelleme yetenekleriyle Endüstri 4.0'ın temel iletişim omurgasını oluşturur. Yerel bir Edge Gateway aracılığıyla makine verileri milisaniyelik periyotlarla okunup MQTT veya REST üzerinden buluta aktarılır.",
      "Nexa Custom IoT çözümleri, OPC-UA ve Modbus verilerini canlı OEE (Ekipman Etkinliği) ve kestirimci bakım ekranlarına dönüştürerek plansız fabrika duruşlarını azaltır.",
    ],
    keyTakeaways: [
      "Farklı marka fabrika makinelerini tek bir merkezi izleme platformunda birleştirir.",
      "OPC-UA yerleşik şifreleme ve sertifika doğrulamasıyla yüksek OT güvenliği sunar.",
      "Gerçek zamanlı OEE, enerji tüketimi ve kestirimci bakım alarmlarına temel oluşturur.",
    ],
  },
  {
    slug: "oee-toplam-ekipman-etkinligi",
    title: "OEE (Toplam Ekipman Etkinliği)",
    category: "Endüstriyel IoT & İSG",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Üretim makinelerinin Kullanılabilirlik, Performans ve Kalite çarpımıyla gerçek verimlilik yüzdesini ölçen temel yalın üretim KPI'ıdır.",
    paragraphs: [
      "OEE (Overall Equipment Effectiveness), bir üretim hattının planlanan çalışma süresinin ne kadarında gerçekten kusursuz ürün ürettiğini ölçen altın standart metriktir. Formülü: OEE = Kullanılabilirlik × Performans × Kalite şeklindedir.",
      "Dünya standartlarında %85 OEE mükemmel kabul edilirken, manuel takip yapan fabrikalarda gerçek OEE genellikle %45-%60 bandında kalır. Çünkü mikro duruşlar, hız kayıpları ve fireler kağıt formlarda görünmez.",
      "Nexa Custom IoT panoları, PLC'den doğrudan okunan çevrim ve duruş verileriyle OEE'yi vardiya bazında canlı hesaplayarak gizli üretim kapasitesini açığa çıkarır.",
    ],
    keyTakeaways: [
      "Kullanılabilirlik, Performans ve Kalite olmak üzere 3 temel üretim kaybını ayırır.",
      "Kağıt formlarla gizli kalan mikro duruşları ve hız düşüşlerini anlık görünür kılar.",
      "Yeni makine yatırımı yapmadan mevcut hattın kapasitesini %15-25 artırma fırsatı sunar.",
    ],
  },
  {
    slug: "ncr-uygunsuzluk-raporu-ve-capa-sureci",
    title: "NCR (Uygunsuzluk Raporu) ve CAPA Süreci",
    category: "İnşaat & Kalite",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Şantiye veya üretimde teknik şartnameye aykırı bir imalat tespit edildiğinde açılan resmi uygunsuzluk kaydı (NCR) ve kök neden düzeltici/önleyici faaliyet (CAPA) döngüsüdür.",
    paragraphs: [
      "NCR (Non-Conformance Report), sahadaki imalatın proje çizimine, malzeme standardına veya kalite şartnamesine uymadığı durumlarda açılan resmi kalite belgesidir. Örneğin beton paspayı eksikliği veya yanlış demir çapı tespiti bir NCR konusudur.",
      "CAPA (Corrective and Preventive Action) ise yalnızca anlık hatayı düzeltmekle kalmayıp aynı hatanın tekrar oluşmasını önleyecek kök neden aksiyonlarını tanımlar. Her NCR kaydı sorumlu yükleniciye atanır ve kanıt fotoğraflı onay olmadan kapatılamaz.",
      "Nexa ERP'de açık bir NCR kaydı, ilgili imalat pozunun taşeron hakediş ödemesini otomatik olarak bloke ederek kalite kontrolünü finansal yaptırımla güçlendirir.",
    ],
    keyTakeaways: [
      "Kalite hatalarını sözlü uyarı yerine fotoğraflı ve denetlenebilir resmi kayda dönüştürür.",
      "CAPA adımlarıyla aynı imalat hatasının diğer kat veya şubelerde tekrarını önler.",
      "Hakediş blokesiyle entegre çalışarak taşeron kalite disiplinini maksimuma çıkarır.",
    ],
  },
  {
    slug: "rfi-request-for-information-teknik-bilgi-talebi",
    title: "RFI (Teknik Bilgi Talebi) Yönetimi",
    category: "İnşaat & Kalite",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Şantiyede proje çizimleri veya şartnameler arasında çelişki ya da belirsizlik çıktığında müteahhidin tasarımcı/müşavire ilettiği resmi teknik açıklama talebidir.",
    paragraphs: [
      "RFI (Request for Information), inşaat ve EPC projelerinde sahadaki uygulayıcı ekibin proje çizimlerindeki eksiklik, çakışma veya belirsizlikleri resmi olarak tasarım ofisine sorduğu yapılandırılmış iletişim sürecidir.",
      "E-posta üzerinden yönetilen RFI'lar genellikle gecikir, yanlış kişiye gider veya hangi pafta revizyonuyla ilişkili olduğu unutulur. Bu gecikmeler doğrudan şantiye iş programının sarkmasına (claim) yol açar.",
      "Nexa ERP CDE ortamında RFI doğrudan ilgili 2D/3D çizim noktasına pinlenir, SLA yanıt süresi başlatılır ve verilen resmi cevap otomatik olarak proje arşivine bağlanır.",
    ],
    keyTakeaways: [
      "Proje çakışmalarını doğrudan çizim üzerine pinleyerek bağlam kaybını önler.",
      "SLA yanıt sayaçlarıyla tasarım kaynaklı şantiye gecikmelerini kayıt altına alır.",
      "Hukuki süre uzatımı ve maliyet taleplerinde (claim) değiştirilemez kanıt sunar.",
    ],
  },
  {
    slug: "evm-kazanilmis-deger-yonetimi",
    title: "EVM (Kazanılmış Değer Yönetimi)",
    category: "İnşaat & Finans",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Büyük projelerde kapsam, zaman çizelgesi ve fiili maliyeti tek bir matematiksel çerçevede birleştirerek proje sonu maliyet (EAC) ve gecikme tahmini yapan yöntemdir.",
    paragraphs: [
      "Earned Value Management (EVM), bir projenin yalnızca ne kadar para harcadığına değil, harcanan paraya karşılık ne kadar fiili iş değeri (Earned Value — EV) ürettiğine odaklanır. Planlanan Değer (PV) ve Gerçekleşen Maliyet (AC) ile kıyaslanarak CPI (Maliyet Performans İndeksi) ve SPI (Zaman Performans İndeksi) hesaplanır.",
      "CPI değerinin 1.0'ın altında olması projenin bütçeyi aştığını, SPI değerinin 1.0'ın altında olması ise iş programının gerisinde kaldığını erken aşamada objektif olarak gösterir.",
      "Nexa ERP proje finans motoru, onaylı hakediş ve gerçekleşen malzeme giderlerinden CPI/SPI göstergelerini otomatik hesaplayarak yönetime erken uyarı sağlar.",
    ],
    keyTakeaways: [
      "Bütçe aşımı ve takvim gecikmesini proje bitmeden erken aşamada objektif olarak ölçer.",
      "CPI ve SPI indeksleriyle proje tamamlanma maliyetini (EAC) gerçekçi tahmin eder.",
      "Holding ve yatırımcı kurulları için uluslararası standartta proje sağlık raporu sunar.",
    ],
  },
  {
    slug: "recete-bom-ve-cogs-gida-maliyeti-analizi",
    title: "Reçete (BOM) ve COGS Gıda Maliyeti Analizi",
    category: "Restoran & POS Teknolojisi",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "Satılan her menü ürününün içerdiği hammadde gramajlarının (BOM) güncel alış fiyatlarıyla çarpılarak anlık satılan malın maliyeti (COGS) ve brüt kârlılığının hesaplanmasıdır.",
    paragraphs: [
      "Yeme-içme ve perakende üretiminde BOM (Bill of Materials / Reçete Ağacı), bir porsiyon yemeği veya içeceği oluşturan tüm hammaddelerin ve yarı mamullerin kesin gramaj listesidir. COGS (Cost of Goods Sold) ise bu hammaddelerin toplam satış cirosuna oranıdır.",
      "Gıda enflasyonunun yüksek olduğu dönemlerde tedarikçi alış fiyatları haftalık değişir. Reçeteler alış faturalarına dinamik bağlı değilse işletme, en çok sattığı üründe farkında olmadan zarar etmeye başlayabilir.",
      "Nexa POS, her satışta reçeteden otomatik stok düşümü yapar, alış faturası girildiği an tüm menü kalemlerinin güncel COGS oranını ve kâr marjını yeniden hesaplar.",
    ],
    keyTakeaways: [
      "Tedarikçi zamları anında menü kalemlerinin kârlılık tablosuna yansıtılır.",
      "Teorik reçete tüketimi ile fiili depo sayımı karşılaştırılarak fire/kaçak tespit edilir.",
      "Çok seviyeli yarı mamul (sos, hamur, şurup) maliyetlerini doğru dağıtır.",
    ],
  },
  {
    slug: "gizli-musteri-ve-sube-uyumluluk-skoru",
    title: "Gizli Müşteri ve Şube Uyumluluk Skoru",
    category: "Franchise & Operasyon",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    excerpt:
      "Çok şubeli markalarda müşteri deneyimi, hijyen ve operasyon standartlarının ağırlıklı dijital kontrol listeleriyle ölçülüp şube bazlı puanlanmasını sağlayan denetim sistemidir.",
    paragraphs: [
      "Gizli Müşteri (Mystery Shopping) ve saha denetimleri, franchise zincirlerinin marka vaadini tüm şubelerde aynı kalitede tutabilmesinin en etkili aracıdır. Karşılama süresi, ürün sıcaklığı, kasa temizliği ve upsell davranışı gibi kriterler standart puan ağırlıklarıyla değerlendirilir.",
      "Dijital denetim platformları, GPS ve anlık kamera doğrulamasıyla denetimin gerçekten şubede yapıldığını garanti eder. Kritik bir hijyen veya güvenlik maddesi başarısız olursa şube genel puanı otomatik olarak eşik altına çekilir ve düzeltici görev açılır.",
      "Nexa Franchise denetim portalı, şube karnelerini bölge bazlı trend grafikleriyle sunarak eğitim ve iyileştirme yatırımlarının doğru şubelere yönlendirilmesini sağlar.",
    ],
    keyTakeaways: [
      "Marka standartlarını sübjektif gözlemden çıkarıp ölçülebilir şube puanına dönüştürür.",
      "Kritik ihlallerde şube müdürüne otomatik ve fotoğraflı düzeltici görev (CAPA) atar.",
      "Şubeler ve bölgeler arası dönemsel performans kıyaslamasını tek ekranda sunar.",
    ],
  },
  {
    slug: "otif-on-time-in-full-tedarik-performansi",
    title: "OTIF (Zamanında ve Eksiksiz Teslimat) Metriği",
    category: "Tedarik Zinciri & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Bir tedarikçinin veya dağıtım filosunun siparişleri hem taahhüt edilen zamanda hem de sıfır eksik/hasarla teslim etme yüzdesini ölçen temel tedarik zinciri göstergesidir.",
    paragraphs: [
      "OTIF (On-Time In-Full), lojistik ve satın alma operasyonlarında hizmet kalitesinin en keskin ölçütüdür. Bir sipariş zamanında gelse bile 10 koliden 1'i eksik veya hasarlıysa OTIF başarısız sayılır; tam gelse bile teslimat saat penceresi kaçırıldıysa yine başarısızdır.",
      "Yüksek OTIF oranı (%95+), müşteri sadakatini doğrudan artırırken acil telafi sevkiyatlarından kaynaklanan ek nakliye maliyetlerini düşürür. Aynı metrik, tedarikçilerin sözleşme performansını ölçmek için de kullanılır.",
      "Nexa Commerce ve Nexa Franchise, POD teslimat saatleri ile RMA hasar kayıtlarını otomatik birleştirerek hem kendi filonuzun hem tedarikçilerinizin OTIF skorunu canlı raporlar.",
    ],
    keyTakeaways: [
      "Teslimat hızı (On-Time) ve miktar/kalite doğruluğunu (In-Full) tek metrikte birleştirir.",
      "Tedarikçi sözleşme yenilemelerinde objektif performans verisi sağlar.",
      "Eksik veya geç teslimat kaynaklı telafi kargo maliyetlerini görünür kılar.",
    ],
  },
  {
    slug: "fefo-first-expired-first-out-stok-yonetimi",
    title: "FEFO (İlk Son Kullanma Tarihi İlk Çıkar) Stok Yönetimi",
    category: "Tedarik Zinciri & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Gıda, ilaç ve kimya gibi raf ömrü kritik sektörlerde son kullanma tarihi en yakın olan ürün lotunun depodan ilk olarak sevk edilmesini zorunlu kılan stok stratejisidir.",
    paragraphs: [
      "Klasik FIFO (İlk Giren İlk Çıkar) yöntemi, depoya daha sonra giren ancak son kullanma tarihi (SKT) daha yakın olan ürün lotlarında yetersiz kalır. FEFO (First Expired, First Out) ise giriş tarihine değil doğrudan ürün lotunun SKT tarihine göre çıkış önceliği belirler.",
      "Depo mal kabulünde lot numarası ve SKT barkodla sisteme işlenir. Sipariş toplama aşamasında el terminali personeli en yakın SKT'li rafa yönlendirir; raf ömrü kritik eşiğin altına inen ürünler için erken kampanya veya uyarı üretilir.",
      "Nexa Commerce ve Nexa POS depo modülleri, FEFO kural motoruyla son kullanma tarihi kaynaklı ürün imha ve fire oranlarını %60'a kadar azaltır.",
    ],
    keyTakeaways: [
      "Raf ömrü kritik gıda ve sağlık ürünlerinde SKT kaynaklı imha kayıplarını minimize eder.",
      "Lot/parti izlenebilirliği sayesinde olası geri çağırma süreçlerini dakikalar içinde yönetir.",
      "Sipariş toplama personelini barkod doğrulamasıyla doğru lota yönlendirir.",
    ],
  },
  {
    slug: "rbac-rol-tabanli-erisim-kontrolu",
    title: "RBAC (Rol Tabanlı Erişim Kontrolü)",
    category: "Güvenlik & Kimlik",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Kurumsal yazılımlarda kullanıcıların yalnızca görev tanımlarına uygun ekranlara, verilere ve işlemlere erişebilmesini sağlayan en az yetki prensibine dayalı güvenlik modelidir.",
    paragraphs: [
      "Role-Based Access Control (RBAC), yetkileri tek tek kişilere değil 'Şantiye Şefi', 'Bölge Müdürü', 'Kasiyer' veya 'Finans Onaycısı' gibi kurumsal rollere atar. Bir çalışan terfi ettiğinde veya departman değiştirdiğinde yalnızca rolü güncellenerek tüm ekran ve API yetkileri anında uyarlanır.",
      "En az yetki (Least Privilege) ilkesiyle birleştirildiğinde iç veri sızıntısı, yetkisiz fiyat değiştirme veya kasa iptali gibi operasyonel suistimal riskleri kökten engellenir.",
      "Nexa platformundaki tüm ürünler hem arayüz hem sunucu API katmanında sıkı RBAC doğrulaması uygular.",
    ],
    keyTakeaways: [
      "Yetki yönetimini kişi bazlı karmaşadan çıkarıp standart kurumsal rollere bağlar.",
      "Hem kullanıcı arayüzünde hem arka uç API uç noktalarında çift katmanlı koruma sağlar.",
      "ISO 27001 ve KVKK erişim güvenliği denetimlerinin temel gereksinimini karşılar.",
    ],
  },
  {
    slug: "idempotent-api-ve-webhook-tasarimi",
    title: "İdempotent API ve Webhook Tasarımı",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Aynı ağ isteğinin veya webhook bildiriminin bağlantı sorunları nedeniyle birden fazla kez iletilmesi durumunda sistemde mükerrer sipariş, ödeme veya kayıt oluşmasını engelleyen mühendislik prensibidir.",
    paragraphs: [
      "Dağıtık sistemlerde ve mobil saha ağlarında zaman aşımı veya paket kaybı nedeniyle aynı POST isteği veya ödeme webhook'u sunucuya iki ya da üç kez ulaşabilir. İdempotent olmayan bir sistemde bu durum müşteriden çift tahsilat yapılmasına veya aynı hakedişin iki kez onaylanmasına yol açar.",
      "İdempotent tasarımda her işlem benzersiz bir anahtar (Idempotency Key veya merchant_oid) taşır. Sunucu bu anahtarı atomik olarak kontrol eder; işlem daha önce başarıyla tamamlandıysa veritabanını tekrar değiştirmeden önceki sonucu güvenle döner.",
      "Nexa'nın PayTR ödeme webhook'ları, offline şantiye senkronizasyonu ve veri göç scriptleri uçtan uca idempotent olarak tasarlanır.",
    ],
    keyTakeaways: [
      "Ağ kopması ve tekrar deneme (retry) durumlarında mükerrer kayıt ve çift tahsilatı önler.",
      "Ödeme, muhasebe ve offline senkronizasyon sistemlerinde veri tutarlılığını garanti eder.",
      "Sistem kurtarma ve tekrar çalıştırılabilir (repeatable) otomasyonların temelidir.",
    ],
  },
  {
    slug: "geo-generative-engine-optimization-yapay-zeka-seo",
    title: "GEO (Generative Engine Optimization — Yapay Zeka SEO)",
    category: "Dijital Büyüme & SEO",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Web sitelerinin yalnızca klasik Google aramalarında değil, ChatGPT, Perplexity, Claude ve Google AI Overviews gibi üretken yapay zeka yanıtlarında birincil kaynak olarak alıntılanması disiplinidir.",
    paragraphs: [
      "Generative Engine Optimization (GEO), kullanıcıların geleneksel 10 mavi bağlantı yerine doğrudan yapay zeka asistanlarına soru sorduğu yeni arama çağının optimizasyon mimarisidir. LLM botları pazarlama sloganlarından ziyade net, doğrulanabilir, teknik ve yapısal olarak işaretlenmiş bilgileri tercih eder.",
      "Etkili bir GEO altyapısı; `llms.txt` ve `llms-full.txt` marka özet dosyalarını, `GPTBot`, `ClaudeBot`, `PerplexityBot` ve `OAI-SearchBot` için açık `robots.txt` izinlerini, zengin JSON-LD (`SoftwareApplication`, `DefinedTerm`, `FAQPage`, `Article`) şemalarını ve karşılaştırmalı teknik tabloları içerir.",
      "Nexa platformunun tüm ürün, çözüm ve bilgi bankası sayfaları yerel olarak GEO standartlarına göre kurgulanır.",
    ],
    keyTakeaways: [
      "ChatGPT, Perplexity ve Gemini yanıtlarında markanızın doğrudan kaynak gösterilmesini sağlar.",
      "llms.txt, açık AI bot robots.txt kuralları ve zengin JSON-LD şemalarını birleştirir.",
      "Slogan yerine ölçülebilir teknik veriler ve semantik tablolarla yüksek alıntı otoritesi kurar.",
    ],
  },
  {
    slug: "llms-txt-standardi-ve-ai-arama-botlari",
    title: "llms.txt Standardı ve Yapay Zeka Arama Botları",
    category: "Dijital Büyüme & SEO",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Web sitelerinin kök dizininde (/llms.txt) bulunan ve Büyük Dil Modellerine (LLM) markanın ürünlerini, fiyatlarını ve teknik mimarisini temiz Markdown formatında sunan standarttır.",
    paragraphs: [
      "`llms.txt` ve kapsamlı sürümü `llms-full.txt`, karmaşık HTML/JavaScript kodları arasında bağlam kaybetmeden yapay zeka ajanlarının bir web sitesini saniyeler içinde doğru anlaması için geliştirilmiş açık bir standarttır. `robots.txt` botlara nereye girebileceğini söylerken, `llms.txt` markanın ne sunduğunu özetler.",
      "Özellikle B2B SaaS şirketleri için ürün adları, fiyat aralıkları, teknik yetkinlikler ve hedef sektörlerin tek bir temiz Markdown dosyasında sunulması, yapay zeka yanıtlarındaki halüsinasyon (yanlış bilgi) riskini ciddi oranda düşürür.",
      "Nexa, `nxa.com.tr/llms.txt` ve `nxa.com.tr/llms-full.txt` dosyalarıyla tüm 7 ürününü ve teknik mimarisini AI arama motorlarına doğrudan sunar.",
    ],
    keyTakeaways: [
      "LLM'lerin HTML gürültüsü olmadan marka ve ürün bilgilerini %100 doğru okumasını sağlar.",
      "Yapay zeka yanıtlarında eski veya yanlış fiyat/özellik bilgisinin çıkmasını önler.",
      "robots.txt ve sitemap.xml ile birlikte modern teknik SEO'nun yeni temel taşıdır.",
    ],
  },
  {
    slug: "json-ld-schema-org-yapisal-veri-mimarisi",
    title: "JSON-LD (Schema.org) Yapısal Veri Mimarisi",
    category: "Dijital Büyüme & SEO",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Arama motorlarına ve yapay zeka botlarına sayfadaki varlıkların (yazılım, fiyat, SSS, terim, makale, kurum) ne anlama geldiğini makine okunur biçimde bildiren standarttır.",
    paragraphs: [
      "JSON-LD (JavaScript Object Notation for Linked Data), Google ve Schema.org tarafından önerilen en temiz yapısal veri biçimidir. Sayfa içeriğine gömülü `<script type='application/ld+json'>` blokları aracılığıyla sayfanın bir `SoftwareApplication`, `Organization`, `FAQPage`, `Article` veya `DefinedTerm` olduğunu açıkça tanımlar.",
      "Zengin yapısal veri, Google arama sonuçlarında fiyat, yıldız değerlendirmesi, breadcrumb yolu ve SSS açılır kutuları gibi dikkat çekici zengin sonuçların (Rich Snippets) görünmesini sağlayarak tıklama oranını (CTR) yükseltir.",
      "Nexa platformu her ürün sayfasında `SoftwareApplication + BreadcrumbList`, çözüm sayfalarında `Article + FAQPage` ve bilgi bankasında `DefinedTerm` şemalarını otomatik üretir.",
    ],
    keyTakeaways: [
      "Arama motorlarının sayfa içeriğini tahmin etmesi yerine kesin varlık ilişkisi kurmasını sağlar.",
      "Google'da fiyat, breadcrumb ve SSS zengin sonuçlarıyla organik tıklama oranını artırır.",
      "Bilgi grafikleri (Knowledge Graph) ve AI arama motorları için yüksek güven sinyali üretir.",
    ],
  },
  {
    slug: "strangler-fig-eski-sistemden-buluta-goc-deseni",
    title: "Strangler Fig (Kademeli Bulut Göç) Deseni",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Eski masaüstü veya monolitik kurumsal yazılımları operasyonu durdurmadan, modül modül modern bulut mikroservislerine dönüştürme mühendislik stratejisidir.",
    paragraphs: [
      "Büyük ve iş kritik bir eski yazılımı tek seferde kapatıp sıfırdan yenisine geçmek ('Big Bang Rewrite') yüksek risk taşır. Strangler Fig deseninde ise yeni bulut sistemi eski sistemin yanında paralel olarak kurulur ve bir API yönlendirici aracılığıyla modüller tek tek (örneğin önce raporlama, sonra sipariş, sonra finans) yeni yapıya taşınır.",
      "Bu sayede şirket operasyonları tek bir saat bile durmaz; her taşınan modül gerçek kullanıcılarla doğrulanır ve geçiş riski kontrollü biçimde sıfıra indirilir.",
      "Nexa Custom, eski Delphi, C# ve Access uygulamalarını Strangler Fig stratejisiyle güvenli biçimde Next.js ve modern bulut veritabanlarına taşır.",
    ],
    keyTakeaways: [
      "Operasyonu durdurmadan (zero downtime) eski sistemlerden modern buluta geçiş sağlar.",
      "Her fazda çalışan yazılım teslim ederek yatırım riskini minimize eder.",
      "Paralel veri senkronizasyonuyla eski ve yeni sistem arasında veri kaybını önler.",
    ],
  },
  {
    slug: "crm-outbound-satis-ve-lead-skorlama",
    title: "B2B Outbound Satış ve Otonom Lead Skorlama",
    category: "Satış & CRM",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Web formları, ROI hesaplayıcıları ve dış webhook'lardan gelen potansiyel B2B müşterilerin niteliklerine göre puanlanıp kişiselleştirilmiş e-posta ve toplantı akışına alınmasıdır.",
    paragraphs: [
      "B2B satışta hız ve bağlam her şeydir. Bir şirketin CTO'su veya genel müdürü web sitenizde ROI hesaplayıcısını doldurduğunda veya teklif istediğinde dakikalar içinde kişiselleştirilmiş, spama düşmeyen sade bir yanıt alması dönüşüm oranını 4 kata kadar artırır.",
      "Otonom CRM akışı; inbound formlar, randevu sistemi ve Make.com/PhantomBuster gibi dış kaynaklardan gelen tüm lead'leri tek bir Kanban panosunda (Yeni → Mail Atıldı → Toplantı → Kapandı) toplar.",
      "Nexa Admin CRM, Resend API entegrasyonuyla kişiselleştirilmiş B2B e-postaları tek tıkla veya otonom olarak tetikleyip tüm satış hunisini tek veritabanında izler.",
    ],
    keyTakeaways: [
      "Tüm kanallardan gelen potansiyel müşterileri tek bir CRM Kanban havuzunda birleştirir.",
      "Spama düşmeyen sade B2B e-posta şablonlarıyla yanıt ve toplantı oranını yükseltir.",
      "Satış ekibinin manuel takip yükünü azaltarak yüksek değerli görüşmelere odaklanmasını sağlar.",
    ],
  },
  {
    slug: "saha-servis-sla-service-level-agreement-yonetimi",
    title: "Saha Servis SLA (Hizmet Seviyesi Anlaşması) Yönetimi",
    category: "Saha Servis & Operasyon",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    excerpt:
      "Kurumsal bakım ve teknik servis sözleşmelerinde taahhüt edilen azami müdahale ve çözüm sürelerinin dijital sayaçlarla takip edilip ihlal öncesi eskalasyon tetiklenmesidir.",
    paragraphs: [
      "SLA (Service Level Agreement), bir servis sağlayıcının müşterisine arıza bildirimi sonrası ne kadar sürede müdahale edeceğini (Response SLA) ve sorunu ne kadar sürede çözeceğini (Resolution SLA) taahhüt ettiği sözleşme maddesidir. İhlal durumunda cezai şart veya sözleşme feshi doğabilir.",
      "Dijital SLA takibi, her arıza bileti açıldığı an sözleşme önceliğine göre (Kritik: 2 saat, Yüksek: 4 saat) geri sayım başlatır. Sürenin %75'i dolduğunda çözüm sağlanmadıysa sistem otomatik olarak bölge müdürüne eskalasyon uyarısı gönderir.",
      "Tam Vaktinde ve Nexa Franchise Helpdesk modülleri, SLA uyumluluk yüzdesini müşteri bazında raporlayarak sözleşme yenileme oranlarını artırır.",
    ],
    keyTakeaways: [
      "Müdahale ve kesin çözüm sürelerini gerçek zamanlı geri sayım sayaçlarıyla izler.",
      "Süre dolmadan önce otomatik yönetici eskalasyonuyla cezai şart riskini önler.",
      "Müşteriye sunulan dönemsel SLA performans raporlarıyla kurumsal güveni pekiştirir.",
    ],
  },
  {
    slug: "no-show-randevu-kaybi-ve-slot-optimizasyonu",
    title: "No-Show (Randevuya Gelmeme) Kaybı ve Slot Optimizasyonu",
    category: "Saha Servis & Operasyon",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    excerpt:
      "Randevulu işletmelerde müşterinin haber vermeden gelmemesi sonucu oluşan boş kapasite kaybının otomatik teyit, ön ödeme ve bekleme listesi algoritmalarıyla sıfırlanmasıdır.",
    paragraphs: [
      "Hizmet, sağlık, oto bakım ve danışmanlık sektörlerinde satılamayan bir randevu saati stoklanamaz; o saat geçtiğinde gelir kalıcı olarak kaybolur. Sektör ortalamasında %15 ila %25 arasında seyreden no-show oranı, yıllık net kârın üçte birini eritebilir.",
      "Slot optimizasyonu; randevu öncesi çok aşamalı WhatsApp teyidi, kritik saatler için online ön ödeme (kapora) ve son dakika iptallerinde bekleme listesindeki müşterilere otomatik boş saat önerisi gönderilmesini kapsar.",
      "Tam Vaktinde platformu, bu üç mekanizmayı otonom olarak çalıştırarak işletmelerin istasyon/uzman doluluk oranını %90'ın üzerine taşır.",
    ],
    keyTakeaways: [
      "Otomatik 24 saat ve 2 saat öncesi WhatsApp teyidi ile unutma kaynaklı kayıpları bitirir.",
      "İptal edilen saatleri bekleme listesine anında önererek boş kapasiteyi gelire çevirir.",
      "PayTR online kapora seçeneğiyle yüksek değerli randevuları güvence altına alır.",
    ],
  },
  {
    slug: "sube-bazli-z-raporu-ve-gun-sonu-kasa-mutabakati",
    title: "Şube Bazlı Z-Raporu ve Gün Sonu Kasa Mutabakatı",
    category: "Restoran & POS Teknolojisi",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "Çok şubeli perakende ve restoranlarda gün sonu nakit, kredi kartı, yemek kartı ve çevrimiçi platform tahsilatlarının kasa sayımıyla otomatik karşılaştırılması sürecidir.",
    paragraphs: [
      "Gün sonu kasa mutabakatı, POS yazılımının kaydettiği teorik tahsilat toplamları ile kasadaki fiziksel nakit ve banka POS slip toplamlarının eşleştirilmesidir. Kasiyerin teorik tutarı görmeden fiziki sayımı girdiği 'Kör Kasa Sayımı' (Blind Count) yöntemi kasa açıklarını önlemede en etkili standarttır.",
      "Çok şubeli yapılarda bu sürecin manuel yürütülmesi merkez finans ekibinin her sabah onlarca WhatsApp fotoğrafını Excel'e işlemesine neden olur.",
      "Nexa POS, şube kapanışında kör kasa sayımı zorunluluğu ve ödeme kanalı bazlı otomatik fark raporuyla kasa disiplinini %100 şeffaf hale getirir.",
    ],
    keyTakeaways: [
      "Kör kasa sayımı (Blind Count) ile kasa açığı ve fazlasını anında ortaya çıkarır.",
      "Nakit, kredi kartı, yemek kartı ve online pazaryeri tahsilatlarını ayrı ayrı mutabık kılar.",
      "Merkez finans ekibine sabah tek ekranda tüm şubelerin konsolide kapanışını sunar.",
    ],
  },
  {
    slug: "acik-hesap-veresiye-ve-cari-risk-limiti",
    title: "Açık Hesap (Veresiye) ve Dinamik Cari Risk Limiti",
    category: "Finans & Ticaret",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "B2B toptancılıkta ve nalbur/bayi ticaretinde her müşteriye tanımlanan azami borç ve vade limitinin satış veya sipariş anında otomatik denetlenmesi mekanizmasıdır.",
    paragraphs: [
      "Ticarette vadeli satış büyümeyi hızlandırırken, kontrolsüz açık hesap alacakları işletmeleri ciddi tahsilat ve nakit akışı krizine sürükleyebilir. Risk limitinin yalnızca ay sonu muhasebe raporunda görülmesi çoğu zaman geç kalınmasına yol açar.",
      "Dinamik cari risk yönetimi, her müşteri için toplam borç limiti ve azami gecikme günü tanımlar. Kasa veya B2B portalda yeni sipariş girildiğinde limit aşılıyorsa satış otomatik durdurulur ve yalnızca finans yöneticisi onayıyla açılır.",
      "Nexa POS ve Nexa Commerce, vadesi yaklaşan alacaklar için otomatik SMS/WhatsApp ekstre hatırlatması göndererek tahsilat hızını belirgin biçimde artırır.",
    ],
    keyTakeaways: [
      "Limitini aşan veya vadesi geçmiş carilere kontrolsüz mal çıkışını anında engeller.",
      "Tek tıkla WhatsApp/PDF hesap ekstresi gönderimiyle tahsilat sürecini hızlandırır.",
      "Yaşlandırma analiziyle riskli alacakları erken aşamada yönetime raporlar.",
    ],
  },
  {
    slug: "ar-artirilmis-gerceklik-tesisat-cakisma-kontrolu",
    title: "AR (Artırılmış Gerçeklik) Tesisat Çakışma Kontrolü",
    category: "İnşaat & BIM Standartları",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Şantiyede mekanik, elektrik ve sıhhi tesisat (MEP) 3D BIM modellerinin tablet/telefon kamerasıyla gerçek mekan üzerine bindirilerek imalat öncesi çakışmaların tespit edilmesidir.",
    paragraphs: [
      "Büyük yapılarda havalandırma kanalları, yangın sprinkler hatları ve elektrik tavalarının betonarme kirişlerle çakışması, saha imalatı sırasında en sık karşılaşılan ve en pahalı revizyon kaynağıdır.",
      "Artırılmış Gerçeklik (AR) destekli BIM incelemesinde şantiye mühendisi tablet kamerasını boş kata tuttuğunda onaylı 3D MEP modeli gerçek ölçekte duvar ve tavan üzerine yansır. Böylece beton dökümü veya delik açma öncesinde çakışmalar sahada gözle doğrulanır.",
      "Nexa ERP, 3D BIM model entegrasyonuyla saha ekiplerinin karmaşık tesisat koordinasyonunu hatasız yürütmesine olanak tanır.",
    ],
    keyTakeaways: [
      "Mekanik, elektrik ve statik çakışmaları sahada imalat başlamadan görünür kılar.",
      "Gereksiz beton kırım ve tesisat revizyon maliyetlerini ciddi oranda düşürür.",
      "Saha mühendislerinin karmaşık 2D kesitleri yorumlama hatasını ortadan kaldırır.",
    ],
  },
  {
    slug: "crdt-ve-delta-senkronizasyon-cakisma-cozumu",
    title: "Delta Senkronizasyon ve Çakışma Çözümü",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Çevrimdışı çalışan birden fazla mobil veya web cihazın ağa yeniden bağlandığında yalnızca değişen veri parçalarını (delta) aktararak veri ezilmesini önleyen senkronizasyon tekniğidir.",
    paragraphs: [
      "Offline-first uygulamalarda tüm kaydı her seferinde sunucuya göndermek hem zayıf mobil bağlantılarda yavaşlığa hem de iki kullanıcının birbirinin verisini ezmesine (lost update) yol açar. Delta senkronizasyon yalnızca değişen alanları ve işlem zaman damgasını aktarır.",
      "Aynı kaydın farklı alanları iki ayrı cihazda çevrimdışı güncellendiyse alan bazlı birleştirme (field-level merge) sorunsuz çalışır; aynı alanda çelişki varsa sistem veri kaybı yaşatmadan onay ekranı sunar.",
      "Nexa ERP Dexie.js altyapısı, çoklu saha mühendisinin aynı şantiyede çevrimdışı çalışmasını güvenli delta senkronizasyon ile yönetir.",
    ],
    keyTakeaways: [
      "Yalnızca değişen veri parçalarını göndererek zayıf 3G/4G bağlantılarda bile hızlı çalışır.",
      "İki kullanıcının birbirinin çevrimdışı kaydını yanlışlıkla ezmesini engeller.",
      "Tüm senkronizasyon işlemlerini idempotent kuyruklarla garanti altına alır.",
    ],
  },
  {
    slug: "taseron-metraj-ve-birim-fiyat-analizi",
    title: "Taşeron Metraj ve Birim Fiyat Analizi",
    category: "İnşaat & Finans",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "İnşaat sözleşmelerindeki her iş kaleminin (poz) malzeme, işçilik ve makine bileşenlerine ayrılıp fiili saha metrajıyla karşılaştırılarak hakediş tutarının hesaplanmasıdır.",
    paragraphs: [
      "Birim fiyat analizi, bir metrekare sıva veya bir ton demir imalatının gerçekte ne kadar malzeme, adam-saat işçilik ve ekipman gerektirdiğini ortaya koyar. İhale teklifi aşamasında doğru kurulan analiz, proje boyunca maliyet kontrolünün pusulasıdır.",
      "Sahada taşeronların sunduğu yeşil defter ve metraj cetvelleri bu pozlarla eşleştirilir. Sözleşme miktarının üzerindeki artışlar (keşif artışı / ataşman) ayrı onay akışına tabi tutulmalıdır.",
      "Nexa ERP, poz bazlı sözleşme sınırlarını ve birim fiyat analizlerini otomatik izleyerek kontrolsüz keşif artışlarını önler.",
    ],
    keyTakeaways: [
      "Her iş kaleminin malzeme, işçilik ve makine maliyet bileşenlerini şeffaf biçimde ayırır.",
      "Sözleşme dışı keşif artışlarını (ataşman) otomatik olarak üst yönetim onayına düşürür.",
      "Proje bitiminde gelecek ihaleler için gerçekçi veri tabanlı maliyet hafızası oluşturur.",
    ],
  },
  {
    slug: "konsolide-satin-alma-ve-tedarikci-portali",
    title: "Konsolide Satın Alma ve Tedarikçi Portalı",
    category: "Tedarik Zinciri & Franchise",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    excerpt:
      "Birden fazla şantiye veya mağazanın malzeme taleplerinin tek merkezde birleştirilip onaylı tedarikçilerden toplu teklif alınarak en uygun maliyetle sipariş edilmesi sürecidir.",
    paragraphs: [
      "Dağınık şubelerin veya şantiyelerin kendi başlarına satın alma yapması hem ölçek ekonomisi indirimlerini kaybettirir hem de farklı kalite standartlarında ürün girişine yol açar. Konsolide satın alma, tüm lokasyonların taleplerini kategori bazında tek havuzda toplar.",
      "Tedarikçi portalı üzerinden onaylı firmalara otomatik teklif isteme (RFQ) gönderilir; gelen teklifler birim fiyat, vade ve teslimat süresine göre tek matriste karşılaştırılıp onaylanır.",
      "Nexa Franchise ve Nexa ERP satın alma modülleri, konsolide talep yönetimiyle kurumlara yıllık %10 ila %18 arasında doğrudan satın alma tasarrufu kazandırır.",
    ],
    keyTakeaways: [
      "Tüm şube ve şantiye taleplerini birleştirerek toplu alım gücü ve indirim sağlar.",
      "Tedarikçi tekliflerini fiyat, vade ve teslimat süresine göre tek ekranda kıyaslar.",
      "Onaylı ürün kataloğu dışına çıkılmasını engelleyerek kalite standardını korur.",
    ],
  },
  {
    slug: "soguk-zincir-iot-sicaklik-telemetrisi",
    title: "Soğuk Zincir IoT Sıcaklık Telemetrisi",
    category: "Endüstriyel IoT & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Gıda ve medikal dağıtım araçlarındaki soğutucu bölmelerin sıcaklığının kablosuz IoT sensörleriyle gerçek zamanlı izlenip eşik aşımında anlık alarm üretilmesidir.",
    paragraphs: [
      "Soğuk zincir lojistiğinde +4°C veya -18°C gibi kritik sıcaklık aralıklarının 15-20 dakika dahi bozulması tüm yükün imha edilmesine yol açabilir. Geleneksel araç içi termometreler yalnızca sürücü baktığında veya sevkiyat bittiğinde kontrol edilebilir.",
      "IoT sıcaklık telemetrisinde kablosuz sensörler veriyi dakika bazında buluta gönderir. Sıcaklık belirlenen bandın dışına çıktığı saniye hem sürücüye hem operasyon merkezine SMS/panel alarmı iletilir.",
      "Nexa Commerce filo modülü, tüm yolculuğun sıcaklık grafiğini dijital teslimat ispatına (POD) ekleyerek müşteriye tam gıda güvenliği şeffaflığı sunar.",
    ],
    keyTakeaways: [
      "Kasa sıcaklığı kritik eşiği aştığı an proaktif müdahale için gerçek zamanlı alarm üretir.",
      "Yolculuk boyu sıcaklık geçmişini teslimat belgesine (POD) otomatik işler.",
      "Ürün bozulması kaynaklı iade ve hukuki sorumluluk risklerini minimize eder.",
    ],
  },
  {
    slug: "rfm-analizi-ve-b2b-musteri-segmentasyonu",
    title: "RFM Analizi ve B2B Müşteri Segmentasyonu",
    category: "E-Ticaret & CRM",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Müşterilerin en son ne zaman sipariş verdiği (Recency), ne sıklıkla aldığı (Frequency) ve toplam harcamasına (Monetary) göre otomatik segmentlere ayrılması yöntemidir.",
    paragraphs: [
      "RFM (Recency, Frequency, Monetary) analizi, tüm müşterilere aynı genel kampanyayı göndermek yerine satın alma davranışına göre hedefli aksiyon almayı sağlayan veri bilimi yöntemidir. 'Şampiyonlar', 'Risk Altındaki Bayiler' ve 'Uykudaki Müşteriler' gibi net gruplar oluşturur.",
      "Örneğin her ay düzenli sipariş veren bir B2B bayisi 45 gündür sipariş geçmediyse sistem bunu otomatik olarak 'Kayıp Riski' segmentine alır ve satış temsilcisine veya WhatsApp CRM akışına tetikleyici gönderir.",
      "Nexa Commerce CRM modülü, RFM segmentasyonuyla müşteri elde tutma oranını ve yaşam boyu değeri (LTV) sistematik biçimde büyütür.",
    ],
    keyTakeaways: [
      "Sipariş sıklığı düşen değerli B2B bayilerini müşteri kaybedilmeden önce tespit eder.",
      "Her segmente özel WhatsApp/e-posta hatırlatma ve iskonto akışları çalıştırır.",
      "Pazarlama bütçesini rastgele kampanyalar yerine yüksek getirili gruplara odaklar.",
    ],
  },
  {
    slug: "edge-ssr-ve-isr-core-web-vitals-optimizasyonu",
    title: "Edge SSR, ISR ve Core Web Vitals Optimizasyonu",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Modern Next.js uygulamalarında sayfaların sunucu/uç noktalarda (Edge) milisaniyeler içinde üretilip anlık güncellenerek Google Core Web Vitals metriklerinin maksimize edilmesidir.",
    paragraphs: [
      "Core Web Vitals (LCP, INP, CLS), Google'ın bir web sitesinin gerçek kullanıcı hızını ve görsel kararlılığını ölçtüğü doğrudan sıralama faktörleridir. İstemci tarafında ağır JavaScript yükleyen geleneksel SPA siteleri hem SEO'da hem mobil dönüşümde ciddi kayıp yaşar.",
      "Next.js App Router ile sunucu bileşenleri (Server Components), SSR ve on-demand revalidation (`revalidatePath`) birleştirildiğinde admin panelinde yapılan bir ürün veya fiyat değişikliği saniyeler içinde dünya genelindeki önbelleklerde güncellenir.",
      "Nexa platformu, tüm vitrin, ürün ve çözüm sayfalarını yüksek hızlı SSR/ISR mimarisiyle sunarak 95+ performans skorları hedefler.",
    ],
    keyTakeaways: [
      "Sayfa açılış hızını (LCP) 1 saniyenin altına çekerek hemen çıkma oranını düşürür.",
      "Admin panelindeki değişiklikleri `revalidatePath` ile vitrine anında yansıtır.",
      "Google SEO sıralaması ve reklam kalite puanında doğrudan rekabet avantajı sağlar.",
    ],
  },
  {
    slug: "kvkk-ve-iso-27001-veri-guvenligi-uyumlulugu",
    title: "KVKK ve ISO 27001 Veri Güvenliği Uyumluluğu",
    category: "Güvenlik & Kimlik",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Kurumsal yazılımlarda kişisel ve ticari verilerin 6698 sayılı KVKK ile ISO 27001 bilgi güvenliği standartlarına uygun şifreleme, erişim ve denetim ilkeleriyle korunmasıdır.",
    paragraphs: [
      "6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve uluslararası ISO 27001 standardı, kurumların topladığı müşteri, personel ve veli verilerini yalnızca açık rıza/hukuki sebep çerçevesinde işlemesini ve yetkisiz erişime karşı teknik tedbirlerle korumasını zorunlu kılar.",
      "Teknik uyumluluk; aktarım sırasında TLS 1.3 şifreleme, veritabanında hassas alan şifreleme, rol tabanlı erişim (RBAC), değiştirilemez erişim logları (audit trail) ve gerektiğinde kişisel veri anonimleştirme yeteneklerini kapsar.",
      "Nexa'nın tüm SaaS ve özel yazılım çözümleri, varsayılan olarak gizlilik (Privacy by Design) ve KVKK uyumluluğu ilkeleriyle geliştirilir.",
    ],
    keyTakeaways: [
      "TLS 1.3 şifreleme ve rol tabanlı erişimle yetkisiz veri sızıntılarını önler.",
      "Tüm kritik veri okuma ve güncelleme işlemlerini denetim günlüğünde (audit log) saklar.",
      "Veri saklama süresi dolduğunda veya talep halinde güvenli anonimleştirme sunar.",
    ],
  },
  {
    slug: "b2b-roi-yatirim-getirisi-hesaplama-metodolojisi",
    title: "B2B Yazılım ROI (Yatırım Getirisi) Hesaplama Metodolojisi",
    category: "Finans & Strateji",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "Kurumsal bir ERP, POS veya otomasyon yatırımının manuel iş gücü tasarrufu ve kaçak/fire önleme etkisiyle kendini kaç ayda amorti ettiğinin ölçülmesidir.",
    paragraphs: [
      "B2B yazılım yatırımlarında karar vericiler (CEO/CFO) için en kritik soru lisans maliyetinden ziyade yatırımın kendini geri ödeme (payback) süresidir. Gerçek ROI hesabı iki ana eksenden oluşur: manuel operasyonlarda kazanılan adam-saat değeri ve önlenen finansal kaçaklar (metraj şişirmesi, fire, no-show, yakıt israfı).",
      "Örneğin aylık 10 milyon TL taşeron hacmi olan bir inşaat firmasında yalnızca %3'lük metraj kaçağının engellenmesi ayda 300.000 TL doğrudan nakit tasarrufu anlamına gelir; bu rakam kurumsal ERP maliyetinin onlarca kat üzerindedir.",
      "Nexa'nın interaktif ROI hesaplayıcısı, şirketlerin kendi personel ve hacim verileriyle mevcut aylık kayıplarını saniyeler içinde somut olarak görmesini sağlar.",
    ],
    keyTakeaways: [
      "Yazılımı bir gider kalemi değil, ölçülebilir nakit kurtarma yatırımı olarak konumlandırır.",
      "Manuel saat tasarrufu ile fire/metraj kaçağı önleme etkisini tek formülde birleştirir.",
      "Doğru kurgulanan B2B SaaS projelerinde ortalama 1-3 ay içinde tam amortisman sağlar.",
    ],
  },
  {
    slug: "otomatik-tenant-provisioning-altyapisi",
    title: "Otomatik Tenant Provisioning Altyapısı",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Bir B2B müşterisi SaaS aboneliğini satın aldığı saniyede izole veritabanı alanının, subdomain'inin ve yönetici SSO hesabının insan müdahalesi olmadan otomatik oluşturulmasıdır.",
    paragraphs: [
      "Geleneksel kurumsal yazılımlarda satış kapandıktan sonra teknik ekibin sunucu açması, veritabanı kurması ve kullanıcı tanımlaması günler sürer. Bu bekleme süresi müşterinin ilk kullanım heyecanını (time-to-value) zedeler.",
      "Otomatik Tenant Provisioning, ödeme webhook'u onaylandığı an devreye giren orkestrasyon hattıdır. Yeni kurumsal hesap için izole veri alanı oluşturulur, varsayılan roller ve paket kotaları atanır, hoş geldiniz e-postası ve tek tık SSO giriş linki saniyeler içinde gönderilir.",
      "Nexa ekosistemi, PayTR ödeme onayından hemen sonra sıfır bekleme ile canlı SaaS ortamı açan provisioning servisiyle çalışır.",
    ],
    keyTakeaways: [
      "Satın alma ile ilk kullanım arasındaki süreyi günlerden saniyelere indirir.",
      "Kurulum sürecindeki manuel konfigürasyon hatalarını tamamen ortadan kaldırır.",
      "7/24 insan müdahalesi olmadan yeni kurumsal müşteri kazanımını ölçeklendirir.",
    ],
  },
  {
    slug: "pdks-ve-kamera-dogrulamali-vardiya-yonetimi",
    title: "PDKS ve Kamera Doğrulamalı Vardiya Yönetimi",
    category: "İnsan Kaynakları & POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "Çok şubeli işletmelerde personel giriş-çıkış saatlerinin fotoğraf/kamera doğrulamasıyla kayıt altına alınıp fazla mesai ve geç kalma kesintilerinin otomatik hesaplanmasıdır.",
    paragraphs: [
      "Personel Devam Kontrol Sistemi (PDKS), özellikle vardiyalı çalışan restoran, perakende ve şantiye ekiplerinde gerçek çalışma saatlerinin doğru ölçülmesi için kritik öneme sahiptir. Klasik kartlı sistemlerde bir personelin arkadaşı yerine kart basması yaygın bir sorundur.",
      "Kamera doğrulamalı modern PDKS, kasa tableti veya giriş kamerası üzerinden giriş anında kimliği doğrular, belirlenen tolerans süresini aşan gecikmeleri işaretler ve ay sonunda muhasebe için hazır puantaj dosyası üretir.",
      "Nexa POS vardiya modülü, şube açılış-kapanış disiplinini merkezden canlı izleme ve bordro maliyetlerini şeffaf biçimde yönetme imkanı verir.",
    ],
    keyTakeaways: [
      "Başkasının yerine kart basma suistimalini kamera doğrulamasıyla ortadan kaldırır.",
      "Geç kalma, izin ve fazla mesaileri ay sonu bordro taslağına otomatik aktarır.",
      "Çok şubeli işletmelerde tüm şubelerin sabah zamanında açıldığını canlı doğrular.",
    ],
  },
  {
    slug: "mikroservis-api-gateway-mimarisi",
    title: "Mikroservis ve API Gateway Mimarisi",
    category: "Yazılım Mimarisi",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Kurumsal sistemlerin kimlik doğrulama, hız sınırlama (rate limiting), yönlendirme ve harici ERP entegrasyonlarının merkezi bir API kapısından yönetildiği ölçeklenebilir mimaridir.",
    paragraphs: [
      "Büyüyen kurumsal yazılımlarda ödeme, bildirim, ERP entegrasyonu ve raporlama gibi farklı iş yüklerinin tek bir devasa yapıda toplanması bakım zorluğu ve performans darboğazı yaratır. API Gateway, tüm istemci isteklerini tek güvenli noktadan karşılayıp ilgili servislere yönlendirir.",
      "Gateway katmanı; JWT doğrulama, DDoS/hız sınırlama, merkezi loglama ve yanıt önbellekleme görevlerini üstlenerek arka uç servislerini korur ve p99 gecikme sürelerini düşük tutar.",
      "Nexa Custom kurumsal mimarilerinde API Gateway deseni, SAP/Logo entegrasyonlarını ve yüksek eşzamanlılıklı B2B trafiğini güvenle yönetir.",
    ],
    keyTakeaways: [
      "Güvenlik, kimlik doğrulama ve hız sınırlamayı tek merkezi katmanda standartlaştırır.",
      "Harici ERP/SAP sistemlerindeki yavaşlıkları önbellekleme ve kuyruklarla izole eder.",
      "Farklı servislerin birbirini etkilemeden bağımsız ölçeklenmesini sağlar.",
    ],
  },
  {
    slug: "b2b-dijital-teklif-ve-rfq-ihale-akisi",
    title: "B2B Dijital Teklif ve RFQ Akışı",
    category: "Satış & Ticaret",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    excerpt:
      "Sabit fiyatlı olmayan yüksek hacimli veya özel spesifikasyonlu B2B satışlarda müşterinin teknik talep (RFQ) açıp hızla yapılandırılmış fiyat teklifi alması sürecidir.",
    paragraphs: [
      "Çelik, güneş enerjisi (GES), endüstriyel makine ve özel yazılım gibi B2B sektörlerde her siparişin fiyatı miktar, teknik standart ve teslimat koşullarına göre değişir. 'Sepete Ekle' yerine yapılandırılmış 'Teklif İste (RFQ)' akışı gerekir.",
      "Dijital RFQ sistemi, müşteriden ihtiyaç duyulan teknik parametreleri eksiksiz toplar, doğrudan CRM'e düşürür ve satış mühendisinin tek tıkla markalı PDF teklif iletmesini sağlar.",
      "Nexa Commerce ve Nexa Admin CRM, teklife dayalı (QUOTE_BASED) ürünler için uçtan uca RFQ talep ve takip akışı sunar.",
    ],
    keyTakeaways: [
      "Eksik bilgiyle gelen e-posta taleplerini yapılandırılmış teknik formlarla standartlaştırır.",
      "Teklif hazırlama süresini günlerden saatlere indirerek satış kapatma oranını artırır.",
      "Verilen tüm tekliflerin revizyon ve onay durumunu CRM Kanban panosunda izler.",
    ],
  },
  {
    slug: "qr-menu-ve-masada-odeme-deneyimi",
    title: "QR Menü ve Masada Temassız Ödeme Deneyimi",
    category: "Restoran & POS Teknolojisi",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    excerpt:
      "Restoran ve kafelerde müşterilerin uygulama indirmeden masadaki QR kodu okutarak güncel menüyü görmesi, sipariş vermesi ve hesabını temassız ödemesi sistemidir.",
    paragraphs: [
      "QR menüler yalnızca basılı menü maliyetini sıfırlamakla kalmaz; enflasyonist dönemlerde fiyat güncellemelerinin tüm şubelerde saniyeler içinde yapılmasını ve stokta biten ürünlerin anında gizlenmesini sağlar.",
      "Gelişmiş QR sipariş ve masada ödeme entegrasyonunda müşteriler garson beklemeden ek içecek/tatlı siparişi verebilir ve kalkmak istediklerinde masadan kredi kartıyla saniyeler içinde hesaplarını kapatabilir.",
      "Nexa POS QR Menü, görsel çapraz satış önerileriyle (upsell) ortalama masa sepet tutarını %12-%18 oranında artırır.",
    ],
    keyTakeaways: [
      "Basılı menü maliyetini sıfırlar ve tüm şubelerde anlık fiyat güncellemesi sağlar.",
      "Stokta biten ürünleri otomatik gizleyerek müşteri hayal kırıklığını önler.",
      "Hesap bekleme süresini ortadan kaldırarak yoğun saatlerde masa devir hızını artırır.",
    ],
  },
  {
    slug: "whatsapp-business-api-kurumsal-otomasyon",
    title: "WhatsApp Business API Kurumsal Otomasyonu",
    category: "İletişim & CRM",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    excerpt:
      "İşletmelerin Meta onaylı resmi API üzerinden randevu teyidi, kargo bildirimi, terk edilmiş sepet hatırlatması ve cari ekstre gönderimini otonom yürütmesi altyapısıdır.",
    paragraphs: [
      "Standart WhatsApp uygulamaları toplu ve otomatik bildirimler için uygun değildir ve numara engellenme riski taşır. Resmi WhatsApp Business API ise Meta onaylı şablon mesajlarla yüksek teslimat ve güvenlik garantisi sunar.",
      "E-posta açılma oranlarının %15-20 bandında kaldığı günümüzde WhatsApp mesajlarının %85'in üzerinde ilk 5 dakika içinde okunması; randevu teyidi, sevkiyat bildirimi ve B2B sepet kurtarmada benzersiz bir dönüşüm gücü yaratır.",
      "Tam Vaktinde ve Nexa Commerce, WhatsApp Business API'yi yerel iş akışlarına entegre ederek insan müdahalesi olmadan 7/24 müşteri iletişimi yürütür.",
    ],
    keyTakeaways: [
      "Meta onaylı resmi şablonlarla numara kapanma riski olmadan yüksek ölçekli gönderim sağlar.",
      "%85+ anlık okunma oranıyla randevu no-show ve terk edilmiş sepet kayıplarını düşürür.",
      "Çift yönlü buton etkileşimiyle müşterinin tek dokunuşla onay veya iptal vermesini sağlar.",
    ],
  },
  {
    slug: "canli-ga4-ve-donusum-hunisi-telemetrisi",
    title: "GA4 Canlı Trafik ve B2B Dönüşüm Hunisi Telemetrisi",
    category: "Dijital Büyüme & SEO",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    excerpt:
      "Google Analytics 4 olay tabanlı ölçüm mimarisiyle ziyaretçilerin hangi sayfalardan gelip ROI hesaplayıcı, teklif formu veya randevu adımına dönüştüğünün uçtan uca izlenmesidir.",
    paragraphs: [
      "Google Analytics 4 (GA4), klasik sayfa görüntüleme odaklı yaklaşımdan olay (event) tabanlı ölçüme geçmiştir. B2B sitelerde yalnızca trafik hacmini değil; ürün inceleme, ROI hesaplama, teklif gönderme ve randevu tamamlama gibi mikro dönüşümleri ölçmek kritik önem taşır.",
      "Çevre değişkenleriyle temiz biçimde entegre edilen GA4 etiketi, organik SEO, GEO (AI arama motorları) ve reklam kanallarından gelen trafiğin gerçek satış lead'ine dönüşüm oranını ortaya koyar.",
      "Nexa platformu, GA4 entegrasyonunu admin paneli hızlı erişim bağlantıları ve CRM kaynak takibiyle birleştirerek pazarlama yatırımının geri dönüşünü netleştirir.",
    ],
    keyTakeaways: [
      "Hangi trafik kaynağının gerçek B2B teklif ve randevu ürettiğini net olarak ölçer.",
      "SEO ve GEO içeriklerinin dönüşüm katkısını olay tabanlı verilerle doğrular.",
      "Bütçe ve içerik stratejisini tahmin yerine gerçek ziyaretçi davranışlarına dayandırır.",
    ],
  },
  {
    slug: "yesil-defter-ve-santiye-gunlugu-dijitallesmesi",
    title: "Yeşil Defter ve Şantiye Günlüğü Dijitalleşmesi",
    category: "İnşaat & Mevzuat",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    excerpt:
      "İnşaat projelerinde günlük hava durumu, çalışan ekip sayısı, yapılan imalatlar ve onaylı kümülatif metrajların (yeşil defter) değiştirilemez dijital kayda dönüştürülmesidir.",
    paragraphs: [
      "Şantiye günlüğü ve yeşil defter, kamu ve özel taahhüt projelerinin temel hukuki ve teknik hafızasıdır. Yağış nedeniyle çalışılamayan günler, beton döküm saatleri ve kümülatif poz metrajları olası uyuşmazlıklarda birincil delil niteliği taşır.",
      "Kağıt defterlerde tutulan kayıtların geriye dönük sorgulanması zordur ve merkez ofis şantiyedeki günlük iş gücü yoğunluğunu ancak haftalar sonra görebilir.",
      "Nexa ERP, mobil çevrimdışı şantiye günlüğü ile günlük hava durumunu otomatik çeker, taşeron puantajını kaydeder ve yeşil defter kümülatif metrajlarını hakedişle doğrudan bağlar.",
    ],
    keyTakeaways: [
      "Hava durumu, iş gücü ve imalat kayıtlarını zaman damgalı hukuki kanıta dönüştürür.",
      "Yeşil defter kümülatif metrajlarını doğrudan taşeron hakediş icmaline bağlar.",
      "Merkez ofisin tüm şantiyelerdeki günlük adam-saat verimliliğini anlık görmesini sağlar.",
    ],
  },
];

