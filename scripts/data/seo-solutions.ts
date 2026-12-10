export interface SolutionSeedSpec {
  slug: string;
  title: string;
  category: string;
  relatedProductSlug: string;
  relatedProductName: string;
  problem: string;
  architecture: string;
  traditionalVsNexa: [string, string, string][];
  faqs: [string, string][];
}

export const FIFTY_SOLUTIONS: SolutionSeedSpec[] = [
  // =========================================================================
  // 1. İNŞAAT & ŞANTİYE ERP (10 SENARYO)
  // =========================================================================
  {
    slug: "internetsiz-santiyede-cevrimdisi-hakedis-ve-puantaj",
    title: "İnternetsiz Şantiyede Çevrimdışı Hakediş ve Puantaj Yönetimi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Tünel, baraj, bodrum kat veya kırsal altyapı şantiyelerinde GSM/internet bağlantısı koptuğunda saha mühendisleri metraj ve puantaj verilerini kağıda not almak zorunda kalır; akşam ofise girilen verilerde %8-12 oranında kayıp ve gecikme yaşanır.",
    architecture:
      "Nexa ERP Offline-First PWA katmanı, Dexie.js üzerinden tarayıcı içi şifreli IndexedDB veritabanı oluşturur. Saha şefi internetsiz ortamda fotoğraf, beton döküm tutanağı ve taşeron puantajı girer; cihaz ağa bağlandığı an idempotent delta kuyruğu çakışma çözümüyle (CRDT/timestamp) sunucuya senkronize edilir.",
    traditionalVsNexa: [
      ["Bağlantı Bağımlılığı", "İnternet kesilince form kaybolur veya kağıda dönülür", "%100 çevrimdışı IndexedDB/Dexie.js yerel kayıt"],
      ["Veri Senkronizasyonu", "Akşam Excel'e elle aktarım (ortalama 2 saat/gün)", "Bağlantı geldiğinde otomatik arka plan delta sync"],
      ["Kanıt & Fotoğraf", "WhatsApp gruplarında kaybolan imalat fotoğrafları", "GPS ve zaman damgalı poz bazlı yerel önbellek"],
      ["Hata Oranı", "Çift kayıt ve eksik metraj riski yüksek", "Şema doğrulamalı ve çakışma korumalı kayıt"],
    ],
    faqs: [
      ["Şantiyede 3 gün boyunca hiç internet olmazsa veriler silinir mi?", "Hayır. Dexie.js verileri cihazın kalıcı IndexedDB deposunda şifreli olarak saklar; tarayıcı kapansa dahi veriler korunur ve bağlantı sağlandığında otomatik aktarılır."],
      ["iOS ve Android telefonlarda ek uygulama indirmek gerekir mi?", "Nexa ERP PWA mimarisi sayesinde doğrudan tarayıcıdan ana ekrana eklenerek yerel uygulama hızında çalışır; uygulama mağazası onay süreci gerektirmez."],
      ["Aynı pozda iki mühendis çevrimdışı değişiklik yaparsa ne olur?", "Delta senkronizasyon motoru kullanıcı, zaman damgası ve alan bazlı çakışma çözümü uygular; çelişen kayıtları onay ekranında şantiye şefine sunar."],
    ],
  },
  {
    slug: "5d-bim-tabanli-taseron-hakedis-blokesi",
    title: "5D BIM Tabanlı Otomatik Taşeron Hakediş Blokesi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Taşeronların sözleşme metrajının üzerinde şişirilmiş metraj beyan etmesi veya teknik şartnameye aykırı hatalı imalatlar için ödeme talep etmesi, büyük projelerde toplam maliyetin %3-5'i oranında kontrolsüz finansal kaçağa yol açar.",
    architecture:
      "Revit/IFC modelleri 5D BIM (3D Geometri + Zaman + Maliyet) motoruna aktarılır. Her yapı elemanı (kolon, kiriş, döşeme) poz koduyla eşleşir. Taşeron hakediş girdiğinde sistem onaylı BIM hacmini ve kalite kontrol (NCR) durumunu sorgular; açık uygunsuzluk veya metraj aşımı varsa ödemeyi otomatik bloke eder.",
    traditionalVsNexa: [
      ["Metraj Doğrulama", "2D CAD çizimlerinden manuel kontrol (günler sürer)", "IFC/Revit 3D hacimden anlık otomatik doğrulama"],
      ["Hatalı İmalat Kontrolü", "Ödeme yapıldıktan sonra fark edilen revizyonlar", "Açık NCR/kalite kaydı varsa otomatik hakediş blokesi"],
      ["Taşeron Şeffaflığı", "Uzun ve tartışmalı mutabakat toplantıları", "Model üzerinde renk kodlu anlık onay durumu"],
      ["Finansal Kaçak", "Ortalama %3-%5 metraj şişirme riski", "Sözleşme dışı fazla ödemenin sıfırlanması"],
    ],
    faqs: [
      ["Hangi BIM dosya formatları desteklenmektedir?", "IFC 2x3, IFC 4 ve Autodesk Revit dışa aktarımları doğrudan CDE ortamına yüklenebilir ve poz kodlarıyla eşleştirilebilir."],
      ["Bloke edilen hakediş nasıl açılır?", "Kalite kontrol mühendisi sahada düzeltici faaliyeti fotoğraflı olarak onaylayıp NCR kaydını kapattığında bloke otomatik kalkar."],
      ["Mevcut muhasebe veya SAP sistemine nasıl aktarılır?", "Onaylanan hakediş icmali SAP OData veya Logo REST API üzerinden otomatik satın alma faturasına dönüştürülür."],
    ],
  },
  {
    slug: "yibf-ve-yapi-denetim-beton-dokum-takibi",
    title: "YİBF Uyumlu Yapı Denetim ve Beton Döküm Dijital Takibi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Türkiye deprem yönetmeliği kapsamındaki YİBF süreçlerinde demir teslim tutanakları, beton numune sonuçları (7/28 günlük kırımlar) ve yapı denetim onayları klasörlerde tutulduğunda denetim anında eksik belge riski doğar.",
    architecture:
      "Nexa ERP, her beton dökümünü YİBF numarası, transmikser irsaliyesi, slump testi ve çipli numune takip koduyla ilişkilendirir. 7. ve 28. gün laboratuvar kırım sonuçları eksik olan döşemelerde bir sonraki katın kalıp onayını uyarır.",
    traditionalVsNexa: [
      ["Numune Takibi", "Laboratuvar PDF'leri e-postalarda dağınık kalır", "YİBF ve kat/aks bazlı merkezi kırım arşivi"],
      ["İrsaliye Eşleştirme", "Beton santrali fişleri ay sonunda elle toplanır", "QR/fotoğraf ile döküm anında anlık işleme"],
      ["Denetim Hazırlığı", "Resmi denetim öncesi günlerce dosya tarama", "Tek tıkla YİBF uyumlu dijital denetim klasörü"],
      ["Deprem Yönetmeliği Uyumu", "İnsan inisiyatifine bağlı kontrol listeleri", "Zorunlu aşama kapılarıyla dijital imza akışı"],
    ],
    faqs: [
      ["Yapı denetim firmaları sisteme ayrı yetkiyle girebilir mi?", "Evet. Rol tabanlı erişim (RBAC) ile yapı denetim kontrol mühendisleri yalnızca kendi sorumlu oldukları şantiye ve tutanakları onaylayabilir."],
      ["Beton kırım dayanımı sınırın altında çıkarsa sistem ne yapar?", "Otomatik kritik alarm üretir, ilgili aks/eleman için karot testi iş akışı açar ve üst yönetimi bilgilendirir."],
      ["Eski şantiye belgeleri sisteme yüklenebilir mi?", "Toplu PDF yükleme ve YİBF numarasına göre otomatik indeksleme desteği mevcuttur."],
    ],
  },
  {
    slug: "ble-beacon-ve-geofencing-yuksek-iskele-isg-takibi",
    title: "BLE Beacon ve Geofencing ile Yüksek İskele ve Vinç Altı İSG Takibi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Kule vinç yük rotaları, derin kazı alanları ve yüksek iskele bölgelerine yetkisiz veya gerekli İSG sertifikası olmayan personelin girmesi ölümlü iş kazalarına ve ağır hukuki sorumluluklara neden olur.",
    architecture:
      "Baretlere takılan düşük enerjili BLE Beacon etiketleri ve riskli bölgelere yerleştirilen sabit okuyucular (gateway) sanal çit (Geofencing) oluşturur. Yüksekte çalışma belgesi süresi dolmuş bir personel iskele bölgesine girdiğinde İSG uzmanına milisaniyeler içinde uyarı düşer.",
    traditionalVsNexa: [
      ["Tehlikeli Bölge Denetimi", "Sadece İSG uzmanının fiziksel devriyesiyle sınırlı", "7/24 otomatik BLE Beacon sanal çit izleme"],
      ["Sertifika Kontrolü", "Süresi dolmuş mesleki yeterlilik belgeleri gözden kaçar", "Bölge girişinde anlık belge geçerlilik doğrulaması"],
      ["Acil Durum Tahliyesi", "Deprem/yangında sahada kaç kişi kaldığı bilinemez", "Toplanma alanı bazlı canlı personel sayımı"],
      ["Hukuki Kayıt", "Kağıt imza föyleri ile sınırlı ispat", "Zaman damgalı dijital İSG ihlal ve uyarı logları"],
    ],
    faqs: [
      ["BLE Beacon pilleri şantiye koşullarında ne kadar dayanır?", "Endüstriyel IP67 korumalı baret beacon'ları tek pille 18 ila 24 ay kesintisiz çalışır."],
      ["Personel KVKK hakları nasıl korunur?", "Sistem yalnızca şantiye sınırları içinde ve vardiya saatlerinde anonimleştirilmiş cihaz ID'si ile çalışır; saha dışında konum izlemez."],
      ["Mevcut turnike sistemleriyle entegre olur mu?", "Evet, PDKS ve turnike sistemlerinden giriş yapan personelin aktif İSG evrakları tek ekranda eşleştirilir."],
    ],
  },
  {
    slug: "drone-4d-dijital-ikiz-ve-santiye-ilerleme-analizi",
    title: "Drone Ortofoto ile 4D Dijital İkiz ve Şantiye İlerleme Analizi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Geniş araziye yayılan konut, otoyol veya güneş enerjisi (GES) şantiyelerinde haftalık fiili ilerleme ile iş programı arasındaki sapmalar çıplak gözle geç fark edilir.",
    architecture:
      "Haftalık drone uçuşlarından üretilen ortofoto ve nokta bulutu (point cloud) çıktıları Nexa ERP 4D zaman çizelgesine yüklenir. Planlanan iş programı ile fiili hafriyat/imalat hacimleri üst üste bindirilerek sapma haritası çıkarılır.",
    traditionalVsNexa: [
      ["Hafriyat Metrajı", "Topografik ölçüm için harita ekibi bekleme", "Drone fotogrametri ile dakikalık kazı/dolgu hacmi"],
      ["Yönetim Raporlaması", "Karmaşık Gantt şemaları ve statik fotoğraflar", "Zaman kaydırmalı görsel 4D ilerleme ekranı"],
      ["Gecikme Tespiti", "Ay sonu hakedişte fark edilen gecikmeler", "Haftalık kritik yol sapma erken uyarısı"],
      ["Arşivleme", "Harici disklerde kaybolan ham görüntüler", "Proje tarihçesinde bulut tabanlı versiyonlu arşiv"],
    ],
    faqs: [
      ["Özel bir drone markası zorunlu mu?", "Hayır. DJI veya endüstriyel RTK drone'lardan alınan GeoTIFF ortofoto ve LAS/LAZ nokta bulutu dosyaları standart olarak desteklenir."],
      ["Veriler merkez ofisteki yatırımcılarla paylaşılabilir mi?", "Evet. Salt okunur yatırımcı portalı üzerinden anlık ilerleme yüzdesi ve 4D karşılaştırma paylaşılabilir."],
      ["İnternet hızı düşük şantiyede büyük dosyalar nasıl yüklenir?", "Parçalı (chunked) ve kaldığı yerden devam eden yükleme protokolü kullanılır."],
    ],
  },
  {
    slug: "santiye-malzeme-fire-ve-demir-beton-stok-kontrolu",
    title: "Şantiye Malzeme Fire ve Demir-Beton Stok Kontrol Otomasyonu",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "İnşaat bütçesinin %60'ından fazlasını oluşturan demir, beton, kablo ve seramik gibi kalemlerde irsaliye-sipariş uyumsuzluğu ve kontrolsüz saha firesi kârlılığı doğrudan eritir.",
    architecture:
      "Satın alma talebi, kantar/irsaliye kabulü, depo çıkışı ve taşeron zimmeti tek zincirde izlenir. Teorik proje sarfiyatı ile fiili şantiye çıkışı karşılaştırılarak eşik üstü firelerde otomatik yönetici uyarısı tetiklenir.",
    traditionalVsNexa: [
      ["İrsaliye Kabulü", "Kantar fişi ile fatura arasında ay sonu farklar", "Sahada mobil barkod/fotoğraf ile anlık eşleştirme"],
      ["Fire Takibi", "Proje bitiminde fark edilen %7+ malzeme kaybı", "Kat ve imalat bazlı anlık teorik/fiili fire alarmı"],
      ["Taşeron Zimmeti", "Kimin ne kadar malzeme aldığı belirsiz", "Taşeron hakedişinden otomatik malzeme mahsuplaşması"],
      ["Stok Görünürlüğü", "Birden fazla şantiye arasında mükerrer alımlar", "Şantiyeler arası canlı stok transfer ekranı"],
    ],
    faqs: [
      ["Taşerona verilen malzeme hakedişten otomatik düşülebilir mi?", "Evet. 'Malzemeli/Malzemesiz' sözleşme kuralına göre taşerona zimmetlenen sarf malzemeleri hakediş kesintisine otomatik yansır."],
      ["E-İrsaliye entegrasyonu var mı?", "GİB e-İrsaliye XML verileri doğrudan mal kabul ekranına düşer, veri giriş hatası sıfırlanır."],
      ["Çoklu şantiye deposu tek ekrandan izlenebilir mi?", "Merkez satın alma ekibi tüm şantiyelerdeki kritik stokları tek konsolide tabloda görür."],
    ],
  },
  {
    slug: "iso-19650-ortak-veri-ortami-cde-dokuman-revizyon",
    title: "ISO 19650 Uyumlu Ortak Veri Ortamı (CDE) ve Revizyon Kontrolü",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Mimari, statik ve MEP (mekanik-elektrik) paftalarının eski revizyonlarıyla sahada imalat yapılması kırımlara, maliyet artışına ve haftalar süren gecikmelere sebep olur.",
    architecture:
      "ISO 19650 standartlarına göre WIP (Çalışma), Shared (Paylaşılan), Published (Yayınlanan) ve Archived durum akışları zorunlu kılınır. Sahadaki her QR kodlu pafta taratıldığında güncel revizyon kontrolü anında yapılır.",
    traditionalVsNexa: [
      ["Pafta Güncelliği", "E-posta ve WhatsApp'ta karışan 'Son_Final_v3' dosyaları", "ISO 19650 tekil kaynak ve otomatik revizyon kilidi"],
      ["Onay Akışı", "Kimin ne zaman onayladığı belirsiz", "Değiştirilemez denetim izi (audit trail) ve dijital imza"],
      ["Saha Erişimi", "Eski çıktı ile yanlış imalat riski", "Pafta üzerindeki QR kod ile anlık revizyon doğrulama"],
      ["RFI (Bilgi Talebi)", "Cevapsız kalan teknik e-postalar", "SLA süreli ve çizim üzerine pinlenen RFI takibi"],
    ],
    faqs: [
      ["DWG ve PDF dosyaları tarayıcıda görüntülenebilir mi?", "Evet, ek CAD lisansı gerekmeden tarayıcı içinde katmanlı görüntüleme ve revizyon farkı (overlay) karşılaştırması yapılabilir."],
      ["Eski revizyonlar tamamen silinir mi?", "Hayır, hukuki ve teknik izlenebilirlik için 'Archived' statüsünde salt okunur olarak saklanır."],
      ["Uluslararası müşavir firmalarla çalışmaya uygun mu?", "ISO 19650 dosya isimlendirme kuralları ve İngilizce/Türkçe çoklu dil desteğiyle uluslararası projelere tam uyumludur."],
    ],
  },
  {
    slug: "is-makinesi-ve-ekipman-yakit-bakim-telemetrisi",
    title: "Şantiye İş Makinesi Yakıt, Çalışma Saati ve Bakım Yönetimi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Kiralık veya özmal ekskavatör, vinç ve kamyonların rölanti süreleri, yakıt tüketimleri ve periyodik bakım zamanları takip edilmediğinde ciddi makine arızaları ve yakıt kaçakları oluşur.",
    architecture:
      "Operatör mobil uygulaması ve yakıt tankeri QR kayıtlarıyla her makinenin günlük çalışma saati, kilometre/saat başı yakıt tüketimi ve bakım eşikleri izlenir; anormal tüketimde anında uyarı verilir.",
    traditionalVsNexa: [
      ["Kiralık Makine Puantajı", "Tedarikçi beyanına dayalı tartışmalı faturalar", "Günlük operatör + şantiye şefi onaylı dijital saat kaydı"],
      ["Yakıt Kontrolü", "Tanker dağıtımlarında kontrolsüz sarfiyat", "Makine başı litre/saat anomali tespiti"],
      ["Periyodik Bakım", "Arıza çıkınca yapılan yüksek maliyetli onarımlar", "250/500 saatlik otomatik önleyici bakım iş emri"],
      ["Maliyet Dağıtımı", "Makine giderlerinin iş kalemine yansıtılamaması", "Poz ve blok bazlı gerçek makine maliyet muhasebesi"],
    ],
    faqs: [
      ["Mevcut araç takip GPS cihazlarından veri çekilebilir mi?", "Evet, standart REST/webhook API ile mevcut telemetri sağlayıcılarından çalışma saati ve yakıt verileri entegre edilir."],
      ["Kiralık makineler için hak ediş raporu çıkar mı?", "Ay sonunda makine bazlı net çalışma, arıza ve bekleme saatlerini gösteren otomatik kiralama icmali üretilir."],
      ["Operatörler internet olmadan saat girebilir mi?", "Offline-first PWA ile operatörler vardiya başlangıç/bitiş saat sayacı fotoğrafını internetsiz kaydedebilir."],
    ],
  },
  {
    slug: "epc-ve-ges-santiyeleri-icin-coklu-saha-yonetimi",
    title: "EPC ve Güneş Enerjisi (GES) Şantiyeleri İçin Çoklu Saha Yönetimi",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Aynı anda farklı şehirlerde yürüyen çatı ve arazi GES/EPC kurulumlarında panel/inverter seri no takibi, montaj ekiplerinin ilerlemesi ve geçici kabul evrakları merkezden izlenemez.",
    architecture:
      "Her GES projesi seri numaralı ekipman envanteri, string bazlı test sonuçları ve kabullerle yönetilir. Merkez mühendislik ekibi tüm Türkiye'deki aktif sahaları tek harita üzerinden canlı takip eder.",
    traditionalVsNexa: [
      ["Ekipman Seri Takibi", "Garanti anında bulunamayan panel/inverter seri noları", "Barkod tarama ile string bazlı seri no haritalama"],
      ["Geçici Kabul Dosyası", "Eksik fotoğraf ve test raporu nedeniyle geciken kabuller", "Zorunlu kontrol listesi ile eksiksiz TEDAŞ kabul paketi"],
      ["Çoklu Saha Görünürlüğü", "Telefonla alınan sözlü durum güncellemeleri", "Harita tabanlı canlı kWp kurulum ve ilerleme panosu"],
      ["Maliyet Kontrolü", "Proje bazlı kârlılığın geç hesaplanması", "Anlık bütçe-fiili maliyet ve nakit akışı takibi"],
    ],
    faqs: [
      ["Seri numaraları telefon kamerasıyla toplu okutulabilir mi?", "Evet, mobil PWA barkod/QR okuyucu ile palet ve panel seri numaraları saniyeler içinde sisteme işlenir."],
      ["Bakım-işletme (O&M) aşamasında da kullanılabilir mi?", "Kurulum tamamlandığında tüm seri no ve şema arşivi doğrudan O&M bakım modülüne devredilir."],
      ["Yatırımcıya özel raporlama ekranı var mı?", "Müşteriye salt okunur proje ilerleme linki tanımlanabilir."],
    ],
  },
  {
    slug: "insaat-sirketleri-icin-nakit-akisi-ve-butce-kontrolu",
    title: "İnşaat Şirketleri İçin Proje Bazlı Nakit Akışı ve Bütçe Kontrolü",
    category: "İnşaat & Şantiye ERP",
    relatedProductSlug: "nexa-erp",
    relatedProductName: "Nexa ERP",
    problem:
      "Enflasyonist ortamda malzeme fiyat değişimleri, taşeron avansları ve çek/senet vadeleri proje bütçesiyle anlık eşleştirilmediğinde kârlı görünen projeler nakit sıkışıklığına girer.",
    architecture:
      "Birim fiyat analizleri, sözleşme avansları, teminat mektupları ve onaylı hakedişler tek nakit akışı projeksiyonunda birleşir. Sapma analizi (EVM — Kazanılmış Değer Yönetimi) ile proje sonu maliyet tahmini (EAC) canlı hesaplanır.",
    traditionalVsNexa: [
      ["Bütçe Takibi", "Yılda iki kez güncellenen statik Excel tabloları", "Anlık fiili maliyet + taahhütlü bütçe karşılaştırması"],
      ["Avans & Kesinti", "Taşeron avanslarının mahsubunda yapılan hatalar", "Sözleşme oranına göre otomatik avans/teminat kesintisi"],
      ["Döviz & Kur Riski", "Farklı para birimlerindeki alımların manuel çevrimi", "Çoklu para birimi (TRY/USD/EUR) canlı kur değerlemesi"],
      ["Yönetim Kararı", "Gecikmeli muhasebe mizanına dayalı kararlar", "Günlük proje bazlı kârlılık ve nakit akışı tahmini"],
    ],
    faqs: [
      ["SAP, Logo veya Mikro muhasebe ile entegre olur mu?", "Evet, çift yönlü OData/REST entegrasyonu ile cari hesap, fatura ve ödeme kayıtları otomatik senkronize edilir."],
      ["Teminat mektubu vadeleri takip edilebilir mi?", "Vadesi yaklaşan kesin ve avans teminat mektupları için otomatik bildirim üretilir."],
      ["Holding bünyesindeki birden fazla şirket tek panelde izlenebilir mi?", "Multi-company yapısıyla grup şirketleri konsolide olarak raporlanır."],
    ],
  },

  // =========================================================================
  // 2. FRANCHISE ROLLOUT & ÇOKLU MAĞAZA (8 SENARYO)
  // =========================================================================
  {
    slug: "franchise-markalari-icin-stage-gate-sube-acilis-yonetimi",
    title: "Franchise Markaları İçin Stage-Gate Şube Açılış (Rollout) Yönetimi",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Aynı anda 10+ yeni şube açan markalarda lokasyon onayı, kira kontratı, mimari çizim, belediye ruhsatı ve ekipman kurulumu e-posta zincirlerinde kaybolur; her haftalık gecikme şube başına on binlerce lira kira kaybı yaratır.",
    architecture:
      "Nexa Franchise, her şube açılışını 6 zorunlu Stage-Gate onay kapısına (Lokasyon → Hukuk/Kira → Mimari → İnşaat → Ekipman → Açılış QA) böler. Önceki kapının kritik evrakları tamamlanmadan sonraki aşamaya geçilmez.",
    traditionalVsNexa: [
      ["Açılış Takibi", "Dağınık Excel ve WhatsApp grupları", "Merkezi Rollout Haritası ve Kanban aşama panosu"],
      ["Gecikme Maliyeti", "Ortalama 3-4 hafta plansız açılış sarkması", "%65'e varan daha hızlı ve öngörülebilir açılış"],
      ["Departman Koordinasyonu", "Hukuk, mimari ve satın alma arasında kopukluk", "Rol bazlı otomatik görev atama ve SLA bildirimleri"],
      ["Yönetim Görünürlüğü", "Haftalık toplantılarda sözlü durum aktarma", "Tüm şehirlerdeki şube açılışlarının canlı haritası"],
    ],
    faqs: [
      ["Markamızın kendi açılış adımlarına göre şablon oluşturabilir miyiz?", "Evet. Konsept bazlı (AVM, Cadde, Kiosk, Express) sınırsız özel Stage-Gate şablonu tanımlanabilir."],
      ["Franchise yatırımcısı kendi şubesinin durumunu görebilir mi?", "Evet, yatırımcı portalı üzerinden sadece kendi şubesinin ilerlemesini ve yüklemesi gereken evrakları görebilir."],
      ["Açılış bütçesi aşımları takip edilebilir mi?", "Her şube için planlanan dekorasyon/ekipman bütçesi ile fiili taşeron faturaları anlık karşılaştırılır."],
    ],
  },
  {
    slug: "coklu-magaza-punch-list-qa-ve-teslim-denetimi",
    title: "Çoklu Mağaza Punch List (QA) ve Dekorasyon Teslim Denetimi",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Yeni mağaza açılışından günler önce elektrik, aydınlatma, tabela veya mobilya eksikleri tespit edildiğinde yükleniciye fotoğraf atmakla yetinilir; açılış sonrası yarım kalan işler marka algısını zedeler.",
    architecture:
      "Saha mimarı mobil üzerinden mağaza planı/BIM görseli üzerine kusurları (Punch List) pinler, fotoğraf ve termin tarihiyle doğrudan ilgili taşerona atar. Tüm kritik maddeler kapanmadan taşeronun kesin kabul hakedişi onaylanmaz.",
    traditionalVsNexa: [
      ["Kusur Tespiti", "Kağıt kontrol listeleri ve dağınık telefon fotoğrafları", "Plan üzerine pinlenen öncelikli dijital Punch List"],
      ["Taşeron Takibi", "Telefonla hatırlatma ve belirsiz terminler", "Taşeron portalında terminli görev ve SLA sayacı"],
      ["Kesin Kabul", "Eksikler bitmeden ödenen dekorasyon faturaları", "Açık QA maddesi varken otomatik ödeme blokesi"],
      ["Konsept Standardı", "Şubeden şubeye değişen uygulama kalitesi", "Her şubede zorunlu kurumsal QA doğrulaması"],
    ],
    faqs: [
      ["Mağaza içinde internet çekmezken denetim yapılabilir mi?", "Evet, mobil uygulama çevrimdışı modda fotoğraf ve kusur kaydı alır, bağlantı kurulduğunda yükler."],
      ["Taşeronlar sadece kendi eksiklerini mi görür?", "Evet, elektrik taşeronu yalnızca elektrik kalemlerini, mobilya yüklenicisi yalnızca mobilya kalemlerini görür."],
      ["Öncesi/sonrası fotoğraf karşılaştırması var mı?", "Her kusur maddesi kapatılırken taşeronun düzeltme sonrası fotoğraf yüklemesi zorunlu tutulabilir."],
    ],
  },
  {
    slug: "franchise-sube-royalty-ve-ciro-payi-otomasyonu",
    title: "Franchise Şube Royalty ve Ciro Payı Otomasyonu",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Onlarca şubeden ay sonunda gelen ciro raporlarını toplamak, sözleşmeye göre değişen royalty/reklam katkı payı oranlarını hesaplamak ve faturalandırmak finans ekiplerinin günlerini alır.",
    architecture:
      "Nexa Franchise, şubelerin POS sistemlerinden günlük ciroları otomatik çeker. Sözleşmede tanımlı kademeli royalty ve reklam fonu oranlarını uygular, ay sonunda otomatik mutabakat ekstresi ve fatura taslağı üretir.",
    traditionalVsNexa: [
      ["Ciro Toplama", "Şubelerden ay sonu Excel bekleme", "POS API ile günlük otomatik ciro akışı"],
      ["Oran Hesaplama", "Kademeli sözleşmelerde manuel hesap hatası", "Sözleşme kural motoruyla sıfır hata hesaplama"],
      ["Tahsilat Takibi", "Geciken royalty ödemelerinin geç fark edilmesi", "Otomatik vade hatırlatma ve cari yaşlandırma"],
      ["Yönetim Analizi", "Şube performansının geç görülmesi", "Bölge ve şube bazlı canlı royalty & ciro panosu"],
    ],
    faqs: [
      ["Her şube için farklı royalty oranı tanımlanabilir mi?", "Evet, şube bazlı sabit oran, ciro kademeli oran veya minimum garanti tutar kuralları tanımlanabilir."],
      ["Nexa POS dışındaki kasa sistemlerinden ciro alınabilir mi?", "Standart REST API veya günlük Z-raporu içe aktarımı ile harici POS sistemlerinden veri çekilebilir."],
      ["Yatırımcı kendi ekstresini panelden indirebilir mi?", "Evet, her franchise sahibi kendi dönemlik royalty dökümünü PDF olarak indirebilir."],
    ],
  },
  {
    slug: "gizli-musteri-ve-saha-sube-denetim-portali",
    title: "Gizli Müşteri ve Periyodik Saha Şube Denetim Portalı",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Büyüyen zincirlerde hijyen, ürün gramajı, vitrin düzeni ve personel karşılama standartları merkezden denetlenemediğinde müşteri memnuniyeti şubeler arasında ciddi dalgalanma gösterir.",
    architecture:
      "Bölge müdürleri ve gizli müşteriler ağırlıklı puanlamalı mobil formlarla denetim yapar. Kritik hijyen veya marka ihlallerinde şube müdürüne anında düzeltici eylem görevi (CAPA) açılır.",
    traditionalVsNexa: [
      ["Denetim Formları", "PDF/kağıt formların merkeze geç ulaşması", "GPS ve fotoğraf doğrulamalı anlık mobil denetim"],
      ["Puanlama", "Şube karnelerinin manuel hesaplanması", "Otomatik ağırlıklı skor ve bölge sıralaması"],
      ["Düzeltici Aksiyon", "Denetim sonrası takipsiz kalan eksikler", "Süreli ve kanıt fotoğraflı otomatik CAPA görevi"],
      ["Trend Analizi", "Tekrarlayan sorunların görülmemesi", "Kategori bazlı (hijyen/servis/ürün) kök neden grafiği"],
    ],
    faqs: [
      ["Denetçinin gerçekten şubede olduğu doğrulanabilir mi?", "Evet, form açılışında GPS koordinatı ve anlık kamera zorunluluğu (galeriden seçimi engelleme) aktif edilebilir."],
      ["Düşük puan alan şubeler için otomatik bildirim gider mi?", "Eşik puanın (ör. 75/100) altındaki denetimler bölge direktörüne anında e-posta ve panel bildirimi olarak düşer."],
      ["Farklı departmanlar için ayrı denetim şablonları oluşturulabilir mi?", "Gıda güvenliği, görsel mağazacılık ve İSG için sınırsız soru seti hazırlanabilir."],
    ],
  },
  {
    slug: "sube-bakim-onarim-helpdesk-ve-ekipman-sla",
    title: "Çoklu Şube Bakım-Onarım Helpdesk ve Ekipman SLA Yönetimi",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Bir şubede espresso makinesi, soğuk hava deposu veya klima arızalandığında telefon trafiği büyür; hangi cihazın garantide olduğu ve servisin ne kadar sürede müdahale ettiği izlenemez.",
    architecture:
      "Her mağaza ekipmanına QR kimlik atanır. Şube personeli arızalı cihazın QR kodunu okutup tek tıkla destek bileti açar; sistem garanti durumunu kontrol eder ve anlaşmalı servise SLA süreli iş emri iletir.",
    traditionalVsNexa: [
      ["Arıza Bildirimi", "WhatsApp mesajlarında kaybolan talepler", "Cihaz QR kodlu yapılandırılmış Helpdesk bileti"],
      ["Garanti Kontrolü", "Garantili cihaza gereksiz servis ücreti ödenmesi", "Otomatik garanti ve servis sözleşmesi uyarısı"],
      ["Müdahale Hızı", "Ölçülemeyen servis bekleme süreleri", "SLA geri sayımı ve gecikme eskalasyonu"],
      ["Ekipman Ömrü", "Sürekli arızalanan cihazların fark edilmemesi", "Cihaz bazlı toplam bakım maliyeti (TCO) raporu"],
    ],
    faqs: [
      ["Dış teknik servis firmaları sisteme erişebilir mi?", "Evet, anlaşmalı servisler yalnızca kendilerine atanan arıza biletlerini görüp fotoğraf ve fatura yükleyebilir."],
      ["Periyodik filtre/klima bakımları otomatik açılabilir mi?", "Takvim bazlı otomatik önleyici bakım bileti oluşturma kuralı desteklenir."],
      ["Şube bazlı bakım maliyetleri kıyaslanabilir mi?", "Yönetim panelinde şube ve ekipman grubu bazlı yıllık bakım harcamaları raporlanır."],
    ],
  },
  {
    slug: "merkezi-konsolide-satin-alma-ve-rma-hasarli-teslimat",
    title: "Franchise Zincirleri İçin Konsolide Satın Alma ve RMA Yönetimi",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Şubelerin kendi başına malzeme/ekipman alması hacim indirimini kaybettirir; sevkiyatta kırılan veya eksik gelen ürünlerin (RMA) tedarikçiden tazmini çoğunlukla takipsiz kalır.",
    architecture:
      "Tüm şube talepleri merkez satın alma havuzunda konsolide edilerek toplu sipariş oluşturulur. Şubede teslimat anında hasar veya eksik tespit edilirse mobil RMA tutanağı açılıp tedarikçi cari hesabına bloke konur.",
    traditionalVsNexa: [
      ["Tedarik Maliyeti", "Şube bazlı dağınık alımlarla yüksek birim fiyat", "Konsolide toplu siparişle %12-18 satın alma avantajı"],
      ["Hasarlı Teslimat (RMA)", "Tutanak tutulmadığı için sineye çekilen kayıplar", "Fotoğraflı anlık RMA ve tedarikçi iade/tazmin takibi"],
      ["Tedarikçi Performansı", "Sübjektif değerlendirmeler", "Zamanında ve hasarsız teslimat (OTIF) puan kartı"],
      ["Stok Planlama", "Acil ve pahalı kargo siparişleri", "Minimum stok eşiğine göre otomatik merkez talebi"],
    ],
    faqs: [
      ["Şubeler yalnızca onaylı ürün kataloğundan mı sipariş verebilir?", "Evet, merkez tarafından belirlenen onaylı tedarikçi ve ürün kataloğu dışına çıkılması engellenir."],
      ["Belli tutarın üstündeki şube siparişleri onaya düşebilir mi?", "Çok kademeli bütçe onay limitleri tanımlanabilir."],
      ["RMA süreçleri muhasebe iade faturasına bağlanabilir mi?", "Onaylanan RMA kayıtları muhasebe departmanına iade/mahsup talebi olarak aktarılır."],
    ],
  },
  {
    slug: "dijital-sube-ruhsat-kira-ve-evrak-arsivi",
    title: "Çok Şubeli İşletmeler İçin Dijital Ruhsat, Kira ve Evrak Arşivi",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Belediye çalışma ruhsatı, itfaiye raporu, baca temizliği, sigorta poliçesi ve kira artış dönemleri yüzlerce dosya arasında takip edilemediğinde idari para cezaları ve şube mühürleme riski oluşur.",
    architecture:
      "Her şubenin hukuki ve resmi evrakları son geçerlilik tarihleriyle bulut arşivinde tutulur. Süresi dolmasına 60, 30 ve 7 gün kala hukuk departmanına ve şube müdürüne otomatik yenileme uyarısı gönderilir.",
    traditionalVsNexa: [
      ["Kira Artış & Yenileme", "Fesih/yenileme ihbar sürelerinin kaçırılması", "Otomatik 60/30 gün önceden sözleşme alarmı"],
      ["Resmi Denetim", "Eksik itfaiye veya hijyen belgesi nedeniyle ceza", "Şube bazlı %100 uyumluluk (compliance) skoru"],
      ["Evrak Erişimi", "Merkez klasörlerinde aranan taranmış belgeler", "Şube QR/arama ile saniyeler içinde PDF erişimi"],
      ["Yetki Güvenliği", "Kira kontratlarının yetkisiz kişilerce görülmesi", "KVKK uyumlu rol bazlı şifreli erişim kontrolü"],
    ],
    faqs: [
      ["TÜFE/ÜFE kira artış hesaplaması hatırlatılır mı?", "Evet, kontrat yıldönümünde artış oranı girişi ve yeni kira planı güncellemesi için görev açılır."],
      ["Sigorta poliçeleri tek ekrandan izlenebilir mi?", "Yangın, iş yeri ve 3. şahıs mali mesuliyet poliçeleri vade takviminde toplu görüntülenir."],
      ["Yeni açılan şube için zorunlu evrak listesi otomatik oluşur mu?", "Konsept şablonuna göre belediye, vergi levhası, ruhsat ve sigorta kalemleri otomatik açılır."],
    ],
  },
  {
    slug: "magaza-3d-bim-ve-konsept-sablon-standardizasyonu",
    title: "Mağaza 3D/BIM Modelleri ve Konsept Şablon Standardizasyonu",
    category: "Franchise & Rollout",
    relatedProductSlug: "nexa-franchise",
    relatedProductName: "Nexa Franchise",
    problem:
      "Farklı mimarlık ofisleri ve taşeronlarla çalışan zincirlerde her yeni mağazada malzeme kodları, aydınlatma değerleri ve tezgah ölçüleri sapar; marka kimliği bozulur.",
    architecture:
      "Merkez mimari ekip onaylı konsept kütüphanesini (malzeme kodları, 3D/BIM blokları, metraj şablonları) tek kaynak olarak yayınlar. Yeni şube tasarımları bu standart üzerinden revize edilip onaylanır.",
    traditionalVsNexa: [
      ["Konsept Tutarlılığı", "Her şubede farklı boya, aydınlatma ve mobilya detayı", "Merkezi onaylı dijital konsept kataloğu"],
      ["Maliyet Öngörüsü", "Her şube için sıfırdan metraj çıkarma", "Metrekare bazlı otomatik standart keşif bütçesi"],
      ["Mimari Revizyon", "E-posta eklerinde kaybolan çizimler", "Tarayıcı içi versiyonlu çizim ve onay akışı"],
      ["Ölçeklenebilirlik", "Yılda 5 şubeden sonra yönetim tıkanması", "Yılda 50+ şube açılışını destekleyen standart altyapı"],
    ],
    faqs: [
      ["AVM yönetimlerinin istediği teknik şartname dosyaları saklanabilir mi?", "Evet, her şube dosyasında AVM teknik şartnamesi ve mimari onay yazışmaları ayrı sekmede tutulur."],
      ["Dış mimarlık ofisleri sisteme davet edilebilir mi?", "Proje bazlı kısıtlı yetkiyle dış mimarlar çizim yükleyip revizyon alabilir."],
      ["Mağaza içi demirbaş listesi otomatik oluşur mu?", "Onaylı konsept şablonundan ekipman ve mobilya demirbaş listesi otomatik türetilir."],
    ],
  },

  // =========================================================================
  // 3. RESTORAN, CAFE & PERAKENDE POS (9 SENARYO)
  // =========================================================================
  {
    slug: "qr-menu-garson-el-terminali-ve-kds-mutfak-entegrasyonu",
    title: "QR Menü, Garson El Terminali ve KDS Mutfak Ekranı Entegrasyonu",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Yoğun servis saatlerinde kağıt adisyonların kaybolması, garsonun mutfağa gidip gelerek zaman kaybetmesi ve yanlış ürün hazırlanması hem masa devir hızını düşürür hem müşteri şikayeti doğurur.",
    architecture:
      "Müşteri QR menüden veya garson el terminalinden sipariş girdiğinde ürün kategorisine göre (sıcak mutfak, soğuk meze, bar) ilgili KDS mutfak ekranına milisaniyeler içinde düşer; şef 'Hazır' dediğinde garson saatine/telefonuna bildirim gider.",
    traditionalVsNexa: [
      ["Sipariş Aktarımı", "Kağıt fiş ve sözlü mutfak iletişimi", "Sıfır gecikmeli dijital KDS istasyon yönlendirmesi"],
      ["Hazırlık Süresi", "Geciken masaların fark edilmemesi", "KDS üzerinde renk kodlu SLA süre takibi"],
      ["Hatalı Sipariş", "El yazısı ve unutulan opsiyon hataları", "Zorunlu pişirme/alerjen opsiyonlu dijital sipariş"],
      ["Masa Devir Hızı", "Servis bekleyen masalarda ciro kaybı", "%25'e varan daha hızlı servis ve hesap kapama"],
    ],
    faqs: [
      ["Mutfakta termal fiş yazıcı yerine veya yanında KDS kullanılabilir mi?", "Evet, tamamen kağıtsız KDS ekranı kullanılabileceği gibi hibrit olarak belirli istasyonlarda yazıcı da çalıştırılabilir."],
      ["QR menüden doğrudan ödeme alınabilir mi?", "PayTR ve sanal POS entegrasyonu ile masada QR üzerinden doğrudan hesap ödeme aktifleştirilebilir."],
      ["İnternet kesilirse garson ve mutfak ekranı çalışmaya devam eder mi?", "Yerel ağ (LAN) senkronizasyonu ve çevrimdışı önbellek sayesinde internet kopsa da sipariş akışı durmaz."],
    ],
  },
  {
    slug: "stm-ve-arti-pos-donanim-uyumlu-bulut-kasa",
    title: "STM Yazılım ve Artı POS Donanım Uyumlu Hibrit Bulut Kasa",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "İşletmeler yeni nesil bulut POS'a geçmek istediğinde mevcut dokunmatik terminallerini, yazar kasalarını, barkod okuyucularını ve terazilerini çöpe atmak zorunda kalarak yüksek donanım maliyetine katlanır.",
    architecture:
      "Nexa POS yerel donanım köprüsü (bridge), STM ve Artı POS uyumlu dokunmatik terminaller, seri port/USB barkod okuyucular, mali onaylı ÖKC'ler ve fiş yazıcılarla tak-çalıştır haberleşir.",
    traditionalVsNexa: [
      ["Donanım Yatırımı", "Sıfırdan tüm kasa donanımını yenileme zorunluluğu", "Mevcut STM & Artı POS donanımlarıyla tam uyum"],
      ["İşlem Hızı", "Yavaş sunucu yanıtı nedeniyle kasa kuyruğu", "18ms P99 yerel hızda anlık barkod ve satış"],
      ["Mali Uyum", "Kasa ve ÖKC arasında elle tutar girme hatası", "Otomatik ÖKC tutar aktarımı ve GİB e-Arşiv"],
      ["Merkezi Yönetim", "Her kasaya tek tek fiyat güncellemesi", "Buluttan tüm kasalara saniyeler içinde fiyat basma"],
    ],
    faqs: [
      ["Mevcut yeni nesil ÖKC (yazar kasa POS) cihazımızla çalışır mı?", "GMP3 ve standart ÖKC entegrasyon protokollerini destekleyen cihazlarla uyumludur."],
      ["Kurulum ve geçiş ne kadar sürer?", "Mevcut ürün barkod listesi Excel'den içe aktarılarak aynı gün içinde canlı satışa geçilebilir."],
      ["Terazi barkodları (gramajlı etiket) otomatik okunur mu?", "EAN-13 ağırlık ve tutar kodlamalı tüm market/şarküteri terazi barkodları desteklenir."],
    ],
  },
  {
    slug: "cevrimdisi-calisan-kesintisiz-restoran-ve-perakende-kasasi",
    title: "İnternet Kesintisinde Durmayan Çevrimdışı (Offline) Bulut POS",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Sadece buluta bağımlı POS yazılımları, yoğun bir cumartesi akşamında fiber hat koptuğunda tamamen kilitlenir; kasa satış yapamaz, adisyon kesilemez ve ciddi ciro kaybı yaşanır.",
    architecture:
      "Nexa POS, tüm ürün kataloğunu, fiyat listelerini ve aktif adisyonları kasa cihazında yerel olarak tutar. İnternet kopsa bile satış, indirim, parçalı ödeme ve fiş basımı kesintisiz sürer; bağlantı gelince tüm fişler buluta eşitlenir.",
    traditionalVsNexa: [
      ["İnternet Kesintisi", "Kasa tamamen durur, hesaplar kağıda yazılır", "%100 kesintisiz çevrimdışı satış ve adisyon"],
      ["Veri Güvenliği", "Elektrik/ağ kesintisinde kaybolan adisyonlar", "Atomik yerel işlem günlüğü ile sıfır veri kaybı"],
      ["Çoklu Kasa", "Ağ kopunca kasalar birbirini göremez", "Bağlantı gelince otomatik çakışmasız merkez birleştirme"],
      ["Gün Sonu Raporu", "Eksik ve tutarsız Z-raporları", "Tüm offline satışları içeren tam mutabakatlı rapor"],
    ],
    faqs: [
      ["Çevrimdışı modda stok düşümü nasıl işler?", "Offline satışlar zaman damgasıyla kuyruğa alınır, bağlantı sağlandığı anda merkez stoktan ve reçetedeki hammaddeden düşülür."],
      ["Fiyat güncellemesi çevrimdışı kasaya ne zaman yansır?", "Kasa internete bağlandığı ilk saniyede arka planda güncel katalog indirilir."],
      ["Elektrik kesintisi sonrası açık adisyonlar geri gelir mi?", "Evet, her sipariş satırı anında yerel kalıcı belleğe yazılır."],
    ],
  },
  {
    slug: "nalbur-manav-sarkuteri-ve-toptanci-bulut-pos",
    title: "Nalbur, Manav, Şarküteri ve Toptancılar İçin Esnek Bulut POS",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Standart market yazılımları nalburlardaki metre/adet/kilo parçalı satışlarını, ustaların açık hesap veresiye takibini veya manav/şarküterideki dara düşümlü hızlı tartımı desteklemekte yetersiz kalır.",
    architecture:
      "Nexa POS sektör profilleriyle tek tıkla uyarlanır: çoklu birim dönüşümü (koli→adet→metre), cari/usta açık hesap limiti, hızlı görsel tuş takımı ve entegre terazi okuması tek ekranda sunulur.",
    traditionalVsNexa: [
      ["Veresiye / Açık Hesap", "Defterde unutulan veya tahsil edilemeyen alacaklar", "Müşteri bazlı risk limitli dijital cari ve SMS ekstre"],
      ["Çoklu Birim Satışı", "Koli bozup adet satarken stok karışıklığı", "Otomatik birim dönüşümlü (koli/metre/kg) stok takibi"],
      ["Hızlı Satış", "Barkodsuz ürünlerde uzun arama süresi", "Görsel kategori kısayolları ve anlık terazi entegrasyonu"],
      ["Kâr Marjı", "Alış fiyatı değişince zararına satış riski", "Anlık maliyet güncelleme ve marj uyarı sistemi"],
    ],
    faqs: [
      ["Müşteriye WhatsApp'tan anlık cari hesap ekstresi gönderilebilir mi?", "Evet, tek tıkla PDF hesap ekstresi oluşturulup müşteriye WhatsApp veya e-posta ile iletilebilir."],
      ["Stok takibi yapmadan sadece kasa-finans modu kullanılabilir mi?", "Stoksuz hızlı kasa finans modu tek ayarla aktifleştirilebilir."],
      ["Barkodsuz ürünler için etiket basabilir miyim?", "Dahili barkod üretici ile raf ve ürün etiketi tasarlanıp termal yazıcıdan basılabilir."],
    ],
  },
  {
    slug: "recete-maliyet-ve-sube-bazli-fire-kontrolu",
    title: "Restoran ve Kahve Zincirleri İçin Reçete Maliyeti ve Fire Kontrolü",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Satılan her latte veya hamburgerin içindeki kahve çekirdeği, süt, et ve ambalaj gramajı anlık düşülmediğinde şubelerdeki gizli fire ve kaçaklar gıda maliyetini (COGS) %5-8 yukarı çeker.",
    architecture:
      "Her menü kalemi alt reçetelere (gram/ml/adet) bağlanır. Kasadan satış geçtiği an hammadde stoğundan düşer; haftalık fiziki sayım ile teorik stok arasındaki fark şube bazlı fire raporu olarak sunulur.",
    traditionalVsNexa: [
      ["Gıda Maliyeti (COGS)", "Ay sonunda tahmin edilen kâr marjları", "Güncel alış fiyatına göre anlık porsiyon maliyeti"],
      ["Gizli Fire & Kaçak", "Fark edilemeyen porsiyon aşımı ve kayıplar", "Teorik vs fiili sayım sapma alarmı"],
      ["Yarı Mamul", "Sos ve hamur gibi ara ürünlerin izlenememesi", "Çok seviyeli yarı mamul reçete ağacı"],
      ["Menü Mühendisliği", "Hangi ürünün gerçekten kâr ettirdiği belirsiz", "Satış hızı x katkı payı yıldız ürün matrisi"],
    ],
    faqs: [
      ["Süt alternatifi (yulaf/badem) gibi opsiyonlar reçeteyi günceller mi?", "Evet, opsiyon bazlı dinamik reçete değişimi (ör. inek sütü çıkar, yulaf sütü düş) otomatik çalışır."],
      ["Tedarikçi fiyatı arttığında menü kârlılığı otomatik güncellenir mi?", "Yeni alış faturası girildiği an tüm bağlı reçetelerin maliyeti ve kâr oranı anında yeniden hesaplanır."],
      ["Şubeler arası maliyet kıyaslaması yapılabilir mi?", "Merkez panelde aynı ürünün farklı şubelerdeki fire oranları yan yana karşılaştırılır."],
    ],
  },
  {
    slug: "kamera-entegreli-personel-mesai-ve-otomatik-kesinti",
    title: "Kamera Entegreli Personel Mesai Takibi ve Bordro Otomasyonu",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Çok şubeli işletmelerde personelin birbirinin yerine kart basması, geç gelme ve erken çıkışların puantaja doğru yansımaması her ay ciddi fazla mesai ve disiplin maliyeti doğurur.",
    architecture:
      "Kasa kamerası veya şube giriş kamerasıyla doğrulanan vardiya giriş-çıkışları, tanımlı tolerans süreleriyle (ör. 10 dk) karşılaştırılır; geç kalma kesintileri ve fazla mesailer ay sonu bordro taslağına otomatik işlenir.",
    traditionalVsNexa: [
      ["Vardiya Doğrulama", "Başkasının yerine kart basma (buddy punching)", "Fotoğraf/kamera doğrulamalı gerçek giriş kaydı"],
      ["Puantaj Hazırlama", "Muhasebenin günler süren Excel puantaj çalışması", "Tek tıkla dışa aktarılan onaylı aylık puantaj"],
      ["Şube Gözetimi", "Sabah şubenin zamanında açılıp açılmadığı belirsiz", "Vardiya başlangıcında anlık açılış bildirimi"],
      ["Bordro Kesintisi", "Sübjektif ve tartışmalı kesinti/mesai hesabı", "Şeffaf, kurallı ve zaman damgalı otomatik hesap"],
    ],
    faqs: [
      ["Ek biyometrik donanım satın almak şart mı?", "Hayır, mevcut kasa tabletinin veya şube IP kamerasının entegrasyonu yeterlidir."],
      ["Farklı vardiya düzenleri (part-time, tam zamanlı) desteklenir mi?", "Evet, saatlik ücretli, part-time ve tam zamanlı personel kuralları ayrı ayrı tanımlanır."],
      ["KVKK aydınlatma ve saklama kurallarına uygun mu?", "Giriş kayıtları şifreli saklanır ve belirlenen saklama süresi sonunda otomatik anonimleştirilir."],
    ],
  },
  {
    slug: "cok-subeli-anlik-urun-ciro-ve-patron-ekrani",
    title: "Çok Şubeli Anlık Ürün Ciro Kontrolü ve Mobil Patron Ekranı",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Birden fazla şubesi olan işletme sahipleri gün içinde hangi şubenin ne kadar nakit/kart sattığını, iptal/ikram oranlarını ve en çok satan ürünleri ancak gece Z-raporu atılınca öğrenebilir.",
    architecture:
      "Tüm şube kasalarından akan işlemler gerçek zamanlı özetlenir. İşletme sahibi telefonundan anlık şube cirosu, açık masa tutarı, iptal/iade/ikram oranları ve saatlik yoğunluk haritasını canlı izler.",
    traditionalVsNexa: [
      ["Ciro Görünürlüğü", "Gece yarısı WhatsApp'tan atılan Z-raporu fotoğrafı", "Saniyelik güncellenen canlı mobil patron ekranı"],
      ["İptal & İkram Kontrolü", "Kasada yapılan suistimallerin fark edilmemesi", "Eşik üstü iptal/ikramda anlık yönetici bildirimi"],
      ["Şube Kıyaslama", "Geçen haftayla manuel karşılaştırma", "Otomatik geçen hafta/ay aynı gün kıyaslama grafiği"],
      ["Ödeme Dağılımı", "Nakit, kart ve yemek kartı komisyonlarının karışması", "Ödeme kanalı bazlı net ciro ve nakit akışı"],
    ],
    faqs: [
      ["Yemek kartları (Multinet, Sodexo, Ticket) ayrı raporlanır mı?", "Evet, tüm ödeme yöntemleri ayrı kalemlerde izlenir ve gün sonu kasa sayımıyla eşleştirilir."],
      ["Bölge müdürleri sadece kendi şubelerini görebilir mi?", "Rol bazlı şube yetkilendirmesi ile her yönetici yalnızca sorumlu olduğu şubeleri izler."],
      ["İptal işlemi için yönetici PIN'i zorunlu tutulabilir mi?", "Evet, mutfağa gönderilmiş siparişin iptalinde şube müdürü PIN onayı ve zorunlu iptal nedeni istenebilir."],
    ],
  },
  {
    slug: "online-yemek-platformlari-ve-paket-servis-entegrasyonu",
    title: "Online Yemek Platformları ve Paket Servis Merkezi Yönetimi",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Yemeksepeti, GetirYemek, Trendyol Yemek ve telefon siparişleri için kasada 4 farklı tablet bulunması, siparişlerin POS'a elle tekrar girilmesi ve kurye takibinin karışması ciddi hata doğurur.",
    architecture:
      "Tüm pazaryeri siparişleri tek API köprüsünden doğrudan Nexa POS ve KDS mutfak ekranına düşer. Menü tükendiğinde (86'landığında) tüm platformlarda tek tıkla pasife alınır.",
    traditionalVsNexa: [
      ["Tablet Karmaşası", "Kasada 4 ayrı tablet ve sürekli zil sesi", "Tek POS ekranında birleşik tüm kanallar"],
      ["Tekrar Veri Girişi", "Siparişi tabletten okuyup kasaya elle yazma", "Sıfır manuel giriş, doğrudan KDS aktarımı"],
      ["Stok / Ürün Kapatma", "Biten ürünü her platformda tek tek kapatma", "Tek tıkla tüm pazaryerlerinde anlık pasifleştirme"],
      ["Kurye Mutabakatı", "Kapıda nakit/POS tahsilatında gün sonu açıkları", "Kurye bazlı otomatik paket ve tahsilat kapama"],
    ],
    faqs: [
      ["Pazaryerlerine özel farklı fiyat listesi tanımlanabilir mi?", "Evet, salon, gel-al ve her bir yemek platformu için bağımsız fiyat listesi yönetilebilir."],
      ["Otomatik sipariş onaylama kuralı konulabilir mi?", "Mutfak yoğunluk eşiğine göre otomatik onay veya manuel onay modu seçilebilir."],
      ["Kurye teslim süreleri raporlanır mı?", "Sipariş kabul, mutfak çıkış ve kurye teslim süreleri dakika bazında ölçülür."],
    ],
  },
  {
    slug: "gib-efatura-earsiv-ve-otomatik-muhasebe-aktarimi",
    title: "POS Üzerinden Anlık GİB e-Fatura, e-Arşiv ve Muhasebe Aktarımı",
    category: "Restoran & Perakende POS",
    relatedProductSlug: "nexa-pos",
    relatedProductName: "Nexa POS",
    problem:
      "Kurumsal yemek veya toptan perakende satışlarında müşterinin fatura talebi için muhasebeye bilgi iletilmesi, günler sonra kesilen faturalar ve yanlış KDV oranları operasyonel yük oluşturur.",
    architecture:
      "Kasa ekranında VKN/TCKN girildiğinde sistem müşterinin e-Fatura mükellefi olup olmadığını anında sorgular; tek tıkla e-Fatura veya e-Arşiv üretip müşteriye PDF olarak iletir ve muhasebe fişini oluşturur.",
    traditionalVsNexa: [
      ["Fatura Kesim Süresi", "Muhasebeye bilgi notu bırakıp ertesi günü bekleme", "Kasada 3 saniyede otomatik e-Fatura / e-Arşiv"],
      ["Mükellef Kontrolü", "e-Fatura mükellefine yanlışlıkla e-Arşiv kesme", "GİB servisinden anlık otomatik mükellef sorgusu"],
      ["Muhasebe Entegrasyonu", "Ay sonunda yüzlerce fişin elle işlenmesi", "Logo, Mikro, Paraşüt ve SAP'a otomatik aktarım"],
      ["KDV Doğruluğu", "Farklı KDV oranlı ürünlerde manuel hata", "Ürün kartından gelen otomatik KDV ayrımı"],
    ],
    faqs: [
      ["Hangi e-Fatura özel entegratörleri destekleniyor?", "Türkiye'deki başlıca GİB onaylı özel entegratörlerle standart API köprüsü mevcuttur."],
      ["İade ve iptal faturaları POS'tan kesilebilir mi?", "Yetkili kullanıcılar için iade fişi ve e-Arşiv iptal akışı desteklenir."],
      ["Müşteriye faturası otomatik e-posta gider mi?", "Evet, fatura onaylandığı an PDF çıktısı müşterinin e-posta veya SMS bağlantısına iletilir."],
    ],
  },

  // =========================================================================
  // 4. HEADLESS B2B E-TİCARET & FİLO LOJİSTİK (8 SENARYO)
  // =========================================================================
  {
    slug: "b2b-bayi-portali-ve-ozel-iskonto-matrisi",
    title: "B2B Bayi Portalı, Çoklu Fiyat Listesi ve Özel İskonto Matrisi",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Toptancılar ve üreticiler yüzlerce bayiden gelen WhatsApp/telefon siparişlerini elle ERP'ye girerken yanlış iskonto uygulanması, açık hesap limitinin aşılması ve stok çakışması yaşar.",
    architecture:
      "Nexa Commerce B2B Bayi Portalı, her bayiye özel iskonto matrisi, cari açık hesap limiti, vadeli çek/PayTR tahsilat seçeneği ve ERP ile anlık stok rezervasyonu sunar.",
    traditionalVsNexa: [
      ["Sipariş Alma", "Telefon ve WhatsApp mesajlarıyla manuel kayıt", "7/24 self-servis B2B bayi sipariş portalı"],
      ["Fiyat & İskonto", "Plasiyer inisiyatifine bağlı hatalı iskonto", "Bayi grubu ve ürün bazlı otomatik iskonto matrisi"],
      ["Cari Risk Kontrolü", "Limit aşımının sevkiyat sonrası fark edilmesi", "Sepette anlık açık hesap ve risk limiti kontrolü"],
      ["Tekrar Sipariş", "Bayinin her hafta aynı listeyi tekrar yazdırması", "Tek tıkla geçmiş siparişi tekrarlama ve Excel yükleme"],
    ],
    faqs: [
      ["Bayiler kendi alt kullanıcılarına farklı yetki verebilir mi?", "Evet, bayi yöneticisi satın alma personelinin onay limitini ve sipariş yetkisini tanımlayabilir."],
      ["Kredi kartı ile cari tahsilat (B2B sanal POS) yapılabilir mi?", "PayTR 3D Secure ile tek çekim veya taksitli cari bakiye tahsilatı yapılabilir."],
      ["ERP'deki stok değişimi bayi portalına ne hızda yansır?", "Webhook/API senkronizasyonu ile stok güncellemeleri saniyeler içinde yansır."],
    ],
  },
  {
    slug: "canli-filo-gps-konum-izleme-ve-teslimat-ispati-pod",
    title: "Canlı Filo GPS Konum İzleme ve Dijital Teslimat İspatı (POD)",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Kendi dağıtım aracıyla sevkiyat yapan distribütörler, araçların nerede olduğunu, hangi müşteriye teslimat yapıldığını ve teslim anında hasar olup olmadığını anlık göremez.",
    architecture:
      "Sürücü mobil uygulaması canlı GPS konumunu merkez haritasına aktarır. Teslimat noktasında alıcının dijital imzası, paket fotoğrafı ve koordinat damgalı Teslimat İspatı (POD) kaydedilerek müşteriye otomatik bildirilir.",
    traditionalVsNexa: [
      ["Araç Takibi", "Sürücüyü telefonla arayarak konum sorma", "Harita üzerinde milisaniyelik canlı filo radarı"],
      ["Teslimat İspatı", "Islak imzalı irsaliyelerin araçta kaybolması", "Fotoğraf + dijital imza + GPS damgalı anlık POD"],
      ["Müşteri İletişimi", "'Siparişim nerede?' çağrı merkezi yoğunluğu", "Müşteriye canlı takip linki ve tahmini varış (ETA)"],
      ["İade & Hasar", "Teslimat sonrası tartışmalı hasar bildirimleri", "Kapıda fotoğraflı kısmi teslimat ve iade kaydı"],
    ],
    faqs: [
      ["Sürücülerin ek GPS donanımı taktırması gerekir mi?", "Hayır, sürücünün akıllı telefonundaki mobil uygulama yeterlidir; istenirse araç OBD/GPS cihazları da bağlanabilir."],
      ["Müşteri teslimat saatini haritadan görebilir mi?", "Evet, araç müşteriye 2 durak kala otomatik SMS/WhatsApp ile canlı takip linki gönderilebilir."],
      ["İnternet zayıf bölgelerde POD kaydı alınabilir mi?", "Offline önbellek ile imza ve fotoğraf kaydedilir, sinyal gelince merkeze yüklenir."],
    ],
  },
  {
    slug: "yapay-zeka-destekli-dinamik-sevkiyat-rota-optimizasyonu",
    title: "Yapay Zeka Destekli Dinamik Sevkiyat Rota Optimizasyonu",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Günde 50-500 noktaya dağıtım yapan filolarda rotaların sürücü tecrübesine göre manuel çizilmesi, gereksiz kilometre, yüksek yakıt tüketimi ve geç teslimatlara yol açar.",
    architecture:
      "Rota optimizasyon motoru; araç hacim/tonaj kapasitesi, müşteri teslimat saat pencereleri, trafik yoğunluğu ve soğuk zincir önceliklerini hesaplayarak en düşük maliyetli durak sırasını saniyeler içinde üretir.",
    traditionalVsNexa: [
      ["Rota Planlama", "Sabah 1-2 saat süren manuel dağıtım listesi", "Saniyeler içinde otomatik çoklu araç optimizasyonu"],
      ["Yakıt & Kilometre", "Çapraz ve verimsiz sürüş güzergahları", "%20-%30 arası yakıt ve kilometre tasarrufu"],
      ["Saat Penceresi Uyumu", "Müşterinin kapalı olduğu saatte kapıya gitme", "Zaman penceresi kısıtlı kesin teslimat sırası"],
      ["Acil Sipariş", "Gün içi yeni siparişin rotaya eklenememesi", "En yakın uygun araca dinamik ara durak atama"],
    ],
    faqs: [
      ["Araçların desi ve kilogram kapasitesi dikkate alınıyor mu?", "Evet, her aracın maksimum ağırlık ve hacim sınırı aşılmayacak şekilde yük dağıtımı yapılır."],
      ["Sürücü navigasyon uygulamasına tek tıkla geçebilir mi?", "Optimize edilen her durak Google Maps, Yandex veya Apple Haritalar'a tek dokunuşla aktarılır."],
      ["Kaç araca kadar desteklenir?", "5 araçlık yerel filolardan yüzlerce araçlık ulusal dağıtım ağlarına kadar ölçeklenir."],
    ],
  },
  {
    slug: "headless-nextjs-yuksek-hizli-eticaret-mimarisi",
    title: "API-First Headless Next.js Yüksek Hızlı E-Ticaret Mimarisi",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Hazır monolitik e-ticaret paketleri yüksek trafik ve kampanya anlarında yavaşlar, Core Web Vitals skorları düşer ve özel B2B iş kurallarının kodlanmasına izin vermez.",
    architecture:
      "Nexa Commerce, ön yüzü Next.js App Router (SSR/ISR + Edge Cache) ile ayırır; arka yüzde yüksek eşzamanlılıklı REST/GraphQL API katmanıyla 35ms altı yanıt süresi ve sınırsız tasarım özgürlüğü sağlar.",
    traditionalVsNexa: [
      ["Sayfa Yükleme Hızı", "3-5 saniye açılış süresi ve yüksek hemen çıkma", "Edge SSR ile 1 saniye altı açılış ve yüksek dönüşüm"],
      ["Özelleştirme", "Kapalı şablon ve eklenti kısıtlamaları", "%100 özelleştirilebilir modern React bileşenleri"],
      ["SEO & GEO", "Zayıf teknik SEO ve yinelenen URL sorunları", "Dinamik metadata, JSON-LD ve 95+ Lighthouse skoru"],
      ["Kampanya Dayanımı", "Büyük indirim günlerinde sunucu çökmesi", "Otomatik ölçeklenen sunucusuz (serverless) altyapı"],
    ],
    faqs: [
      ["Mevcut ERP ürün kataloğumuz otomatik aktarılabilir mi?", "Evet, ERP'den ürün adı, varyant, stok ve fiyat bilgileri zamanlanmış veya anlık webhook ile çekilir."],
      ["Çoklu dil ve çoklu para birimi desteklenir mi?", "İhracat (e-ihracat) için TRY, USD, EUR, GBP ve çoklu dil alt yapısı dahildir."],
      ["PayTR dışında başka sanal POS bağlanabilir mi?", "Modüler ödeme adaptörü ile PayTR, İyzico ve banka direkt POS entegrasyonları kolayca eklenir."],
    ],
  },
  {
    slug: "whatsapp-siparis-hatirlatici-ve-terk-edilmis-sepet-crm",
    title: "WhatsApp Sipariş Hatırlatıcı ve Terk Edilmiş Sepet CRM Motoru",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "E-ticaret sitelerinde sepete ürün ekleyen ziyaretçilerin %68'i ödeme adımını tamamlamadan çıkar; standart e-posta hatırlatmalarının açılma oranı ise %15'in altında kalır.",
    architecture:
      "Terk edilmiş sepet algılandığında kişiselleştirilmiş WhatsApp mesajı ve tek tık ödeme linki tetiklenir. Ayrıca periyodik tüketilen B2B/B2C ürünlerde yeniden sipariş zamanı geldiğinde otomatik hatırlatma yapılır.",
    traditionalVsNexa: [
      ["Sepet Kurtarma", "Spam klasörüne düşen düşük etkili e-postalar", "%85+ okunma oranlı anlık WhatsApp sepet kurtarma"],
      ["Kargo Bilgilendirme", "Müşterinin kargo takip numarası sorması", "Otomatik kargo çıkış ve teslimat bildirimleri"],
      ["Tekrar Satış", "Müşterinin tekrar sipariş vermesini bekleme", "Tüketim döngüsüne göre akıllı yeniden sipariş mesajı"],
      ["Müşteri Segmentasyonu", "Herkese aynı toplu kampanya gönderimi", "Sipariş sıklığı (RFM) bazlı hedefli otomasyon"],
    ],
    faqs: [
      ["WhatsApp Business API resmi uyumlu mu?", "Evet, Meta onaylı şablon mesajları (template messages) ile numara kapanma riski olmadan çalışır."],
      ["İYS (İleti Yönetim Sistemi) izni kontrol edilir mi?", "Yalnızca ticari ileti onayı vermiş müşterilere pazarlama mesajı gönderilir."],
      ["Dönüşüm oranı panelden ölçülebilir mi?", "Her otomasyon akışının açılma, tıklama ve kurtarılan ciro tutarı canlı izlenir."],
    ],
  },
  {
    slug: "cok-saticili-b2b-pazaryeri-multi-vendor-altyapisi",
    title: "Çok Satıcılı B2B Pazar Yeri (Multi-Vendor) Altyapısı",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Sektörel B2B pazaryeri kurmak isteyen girişimler; satıcı komisyon dağılımı, alt üye işyeri ödemeleri, çoklu kargo bölünmesi ve satıcı onay süreçlerini standart mağaza yazılımlarıyla yönetemez.",
    architecture:
      "Nexa Commerce Enterprise, her satıcıya bağımsız yönetim paneli, kategori bazlı komisyon motoru, PayTR Pazaryeri alt üye işyeri ödeme dağıtımı ve tek sepette çoklu satıcı kargo bölünmesi sunar.",
    traditionalVsNexa: [
      ["Ödeme Dağıtımı", "Manuel havale ve muhasebe karmaşası", "PayTR Pazaryeri API ile otomatik hak ediş dağıtımı"],
      ["Satıcı Yönetimi", "Excel ile ürün listesi toplama", "Self-servis satıcı paneli ve onay moderasyonu"],
      ["Komisyon Kuralları", "Tek tip sabit komisyon zorunluluğu", "Kategori, satıcı ve ciro bazlı dinamik komisyon"],
      ["Kargo Bölünmesi", "Farklı satıcıların ürünlerinin tek kargoda karışması", "Satıcı bazlı otomatik alt sipariş ve barkod üretimi"],
    ],
    faqs: [
      ["Satıcılar kendi ERP veya XML beslemelerini bağlayabilir mi?", "Evet, satıcı panelinde XML/Excel toplu ürün yükleme ve stok güncelleme aracı yer alır."],
      ["İade durumunda komisyon otomatik geri alınır mı?", "İade onaylandığında satıcı hak edişinden ilgili tutar ve komisyon otomatik mahsup edilir."],
      ["B2B teklif (RFQ) modülü eklenebilir mi?", "Alıcıların birden fazla satıcıdan toplu ihale/teklif toplayabileceği RFQ akışı entegre edilebilir."],
    ],
  },
  {
    slug: "paytr-3d-secure-ve-otomatik-abonelik-tahsilat-mimarisi",
    title: "PayTR 3D Secure ve Otomatik B2B Tahsilat Mimarisi",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Ödeme adımında kopan iFrame akışları, doğrulanmayan webhook bildirimleri ve manuel sipariş onayları hem müşteri güvenini zedeler hem finansal mutabakat hatalarına yol açar.",
    architecture:
      "Sunucu tarafında HMAC-SHA256 imzalı PayTR token üretimi, 3D Secure doğrulama, idempotent webhook işleme ve ödeme onaylandığı saniye otomatik fatura + lisans/SSO aktivasyonu sağlanır.",
    traditionalVsNexa: [
      ["Güvenlik", "İstemci tarafında manipüle edilebilir fiyat", "Sunucu tarafında veritabanı fiyat doğrulamalı token"],
      ["Webhook Güvenilirliği", "Çift sipariş veya ödenip açılmayan hesaplar", "HMAC hash doğrulamalı idempotent webhook motoru"],
      ["Aktivasyon Hızı", "Ödeme sonrası manuel onay bekleme", "Ödeme anında sıfır gecikmeli otomatik aktivasyon"],
      ["Taksit & Kartlar", "Kısıtlı banka desteği", "Tüm Türkiye kredi kartlarına taksitli 3D Secure"],
    ],
    faqs: [
      ["Ödeme sırasında internet koparsa sipariş kaybolur mu?", "PayTR sunucudan sunucuya (S2S) webhook bildirimini tekrar dener; müşteri tarayıcıyı kapatsa bile sipariş kesinleşir."],
      ["KDV ve iskonto hesaplaması nerede yapılır?", "Tüm ara toplam, iskonto ve %20 KDV hesaplamaları yalnızca sunucu tarafında yapılır."],
      ["E-posta doğrulaması olmadan ödeme engellenebilir mi?", "Evet, doğrulanmamış hesapların ödeme adımına geçmesini engelleyen güvenlik katmanı aktiftir."],
    ],
  },
  {
    slug: "soguk-zincir-ve-gida-dagitim-lojistik-otomasyonu",
    title: "Soğuk Zincir ve Gıda Dağıtım Filoları İçin Lojistik Otomasyonu",
    category: "E-Ticaret & Lojistik",
    relatedProductSlug: "nexa-commerce",
    relatedProductName: "Nexa Commerce",
    problem:
      "Gıda, et, süt ve dondurulmuş ürün dağıtımında araç kasa sıcaklığının bozulması, SKT (son kullanma tarihi) takipsizliği ve geç teslimatlar hem ürün imhasına hem gıda güvenliği ihlaline yol açar.",
    architecture:
      "Araç içi IoT sıcaklık sensörleri canlı filo haritasına bağlanır. FEFO (ilk son kullanma tarihi ilk çıkar) lot takibi ve sıcaklık ihlal alarmlarıyla soğuk zincir uçtan uca kayıt altına alınır.",
    traditionalVsNexa: [
      ["Sıcaklık Takibi", "Teslimat sonunda fark edilen bozulmuş yük", "Canlı IoT sensör verisi ve eşik aşımında SMS alarmı"],
      ["Lot & SKT", "Depoda tarihi geçen ürün kayıpları", "Otomatik FEFO lot öncelikli sevkiyat toplama"],
      ["İade Sebebi", "Müşteri kaynaklı mı nakliye kaynaklı mı belirsiz", "Yolculuk boyu sıcaklık grafiğiyle ispatlı POD"],
      ["Rota Süresi", "Soğutmalı aracın trafikte gereksiz beklemesi", "Sıcaklık hassasiyetli öncelikli rota sıralaması"],
    ],
    faqs: [
      ["Müşteriye teslimatla birlikte sıcaklık raporu verilebilir mi?", "Evet, sevkiyat boyunca ölçülen sıcaklık eğrisi dijital teslimat belgesine (POD) eklenir."],
      ["Mevcut soğutucu ünite sensörleriyle uyumlu mu?", "Standart Modbus/MQTT ve GSM tabanlı sıcaklık veri kaydedicilerle entegre olur."],
      ["Çok bölmeli (donuk + serin) araçlar izlenebilir mi?", "Aynı araçta birden fazla bağımsız sıcaklık bölgesi ayrı ayrı takip edilebilir."],
    ],
  },

  // =========================================================================
  // 5. SAP / ODATA ÖZEL YAZILIM & ENDÜSTRİYEL IOT (8 SENARYO)
  // =========================================================================
  {
    slug: "sap-odata-ve-fiori-cift-yonlu-kurumsal-entegrasyon",
    title: "SAP OData & Fiori Çift Yönlü Kurumsal Web ve Mobil Entegrasyonu",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "SAP ERP kullanan büyük şirketler; saha ekipleri, bayiler veya müşteriler için modern ve hızlı web/mobil portaller geliştirmek istediğinde SAP lisans maliyetleri ve hantal GUI arayüzleriyle tıkanır.",
    architecture:
      "Nexa Custom, SAP S/4HANA veya ECC çekirdeğine OData v2/v4 ve RFC/BAPI protokolleriyle güvenli bir ara katman (API Gateway) üzerinden bağlanır; dış kullanıcılar Next.js/React Native hızında çalışırken veriler SAP'ta anlık senkron kalır.",
    traditionalVsNexa: [
      ["Kullanıcı Deneyimi", "Karmaşık ve mobil uyumsuz SAP GUI ekranları", "Modern, 18ms yanıtlı Next.js ve mobil arayüz"],
      ["Lisans Maliyeti", "Her saha/bayi kullanıcısı için yüksek SAP lisansı", "Kontrollü API Gateway ile optimize lisans mimarisi"],
      ["Çevrimdışı Saha", "SAP bağlantısı kopunca saha işleminin durması", "Kuyruklu offline ara katman ile güvenli senkron"],
      ["Geliştirme Hızı", "Aylar süren ABAP uyarlama süreçleri", "6-8 haftada canlıya alınan modern mikroservisler"],
    ],
    faqs: [
      ["SAP çekirdek koduna (standarda) dokunuluyor mu?", "Hayır. Clean Core yaklaşımıyla yalnızca standart OData/BAPI uç noktaları üzerinden güvenli entegrasyon yapılır."],
      ["Yetki ve güvenlik (SSO) nasıl sağlanır?", "Azure AD, SAML 2.0 veya OAuth2 tabanlı kurumsal SSO ile mevcut şirket dizininizle bütünleşir."],
      ["Kaynak kodlar bize mi ait olur?", "Evet, Nexa Custom projelerinde %100 kaynak kodu, Git reposu ve fikri mülkiyet (IP) müşteriye devredilir."],
    ],
  },
  {
    slug: "eski-masaustu-delphi-csharp-yazilimlarini-buluta-tasima",
    title: "Eski Masaüstü (Delphi, C#, Access) Yazılımlarını Buluta Taşıma",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "15-20 yıllık Delphi, VB6, Access veya Windows masaüstü yazılımları yalnızca ofis içi yerel ağda çalışır, mobil erişim sunmaz, siber güvenlik açıkları barındırır ve bakımını yapacak uzman bulunamaz.",
    architecture:
      "Strangler Fig (kademeli geçiş) stratejisiyle mevcut veritabanı şeması ve iş kuralları analiz edilir; veri kaybı ve operasyon kesintisi olmadan modern Next.js + TypeScript + Bulut Veritabanı mimarisine taşınır.",
    traditionalVsNexa: [
      ["Erişim Özgürlüğü", "Sadece ofisteki Windows bilgisayarlara mahkum", "Her yerden web, tablet ve mobil erişim"],
      ["Bakım & Güvenlik", "Güncellenmeyen eski kütüphaneler ve çökme riski", "Modern TypeScript, TLS 1.3 ve otomatik yedekleme"],
      ["Geçiş Riski", "Tek gecede sistem kapatma riski", "Paralel çalışan kademeli ve sıfır veri kayıplı göç"],
      ["Performans", "Büyüyen yerel veritabanında kilitlenmeler", "İndeksli bulut veritabanı ve yüksek eşzamanlılık"],
    ],
    faqs: [
      ["Geçmiş 10 yıllık tüm verilerimiz yeni sisteme aktarılır mı?", "Evet, özel ETL göç scriptleriyle tüm geçmiş cari, fatura, stok ve belge kayıtları doğrulanarak taşınır."],
      ["Personelin alışkanlıkları bozulur mu?", "Mevcut klavye kısayolları ve iş akışı mantığı korunarak çok daha hızlı ve sade ekranlar tasarlanır."],
      ["Geçiş süreci ne kadar sürer?", "Kapsama göre ilk çekirdek modüller 6-8 haftada paralel kullanıma açılır."],
    ],
  },
  {
    slug: "endustriyel-iot-plc-opcua-ve-makine-telemetri-otomasyonu",
    title: "Endüstriyel IoT, PLC (OPC-UA / Modbus) ve Makine Telemetrisi",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "Üretim tesislerinde makine duruş nedenleri, enerji tüketimi, sıcaklık/basınç sapmaları ve OEE (Toplam Ekipman Etkinliği) verileri operatör formlarıyla manuel tutulduğunda gerçek verimlilik kayıpları gizli kalır.",
    architecture:
      "Fabrika yerel ağındaki Edge Gateway cihazı Siemens/Allen-Bradley PLC'lerden OPC-UA ve Modbus TCP üzerinden milisaniyelik veri toplar; MQTT ile bulut zaman serisi veritabanına aktararak canlı OEE ve kestirimci bakım alarmları üretir.",
    traditionalVsNexa: [
      ["OEE Ölçümü", "Vardiya sonu kağıt formlardan manuel hesaplama", "PLC'den doğrudan gelen gerçek zamanlı OEE panosu"],
      ["Arıza Önleme", "Makine bozulduktan sonra plansız duruş", "Titreşim/sıcaklık anomalisiyle kestirimci bakım uyarısı"],
      ["Enerji Maliyeti", "Ay sonu genel elektrik faturası", "Makine ve iş emri bazlı anlık kWh maliyet analizi"],
      ["Duruş Analizi", "Gerçek duruş sebeplerinin bilinmemesi", "Otomatik duruş algılama ve operatör kök neden seçimi"],
    ],
    faqs: [
      ["Fabrika interneti kesilirse makine verileri kaybolur mu?", "Edge Gateway yerel tampon (store-and-forward) belleğiyle günlerce veri saklar, bağlantı gelince aktarır."],
      ["Eski tip PLC olmayan makinelerden veri alınabilir mi?", "Evet, harici akım trafosu, optik sensör ve endüstriyel I/O modülleriyle her makine dijitalleştirilebilir."],
      ["ERP üretim emirleriyle entegre olur mu?", "Üretilen adet ve fire verileri doğrudan ERP üretim fişine otomatik işlenir."],
    ],
  },
  {
    slug: "multi-tenant-b2b-saas-urunlestirme-ve-abonelik-mimarisi",
    title: "Multi-Tenant B2B SaaS Ürünleştirme ve Abonelik Mimarisi",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "Sektöründe güçlü bir iş fikrine veya kurum içi yazılıma sahip şirketler, bunu yüzlerce müşteriye satılabilir, izole, faturalandırılabilir bir SaaS ürününe dönüştürürken mimari ölçekleme duvarına çarpar.",
    architecture:
      "Tenant izolasyonu, rol tabanlı yetkilendirme (RBAC), PayTR/Stripe abonelik motoru, otomatik tenant provisioning, SSO oturum yönetimi ve kullanım kotası takibi tek bir üretim kalitesinde SaaS çekirdeğinde kurulur.",
    traditionalVsNexa: [
      ["Müşteri Kurulumu", "Her yeni müşteri için günler süren manuel sunucu kurulumu", "Ödeme anında saniyeler içinde otomatik tenant açılışı"],
      ["Veri İzolasyonu", "Müşteri verilerinin karışma riski", "Sıkı tenant izolasyonu ve denetlenen sorgu katmanı"],
      ["Gelir Modeli", "Manuel fatura ve lisans takibi", "Otomatik paket, eklenti (add-on) ve abonelik yenileme"],
      ["Fikri Mülkiyet", "Dış platformlara bağımlı kısıtlı yapı", "%100 size ait kaynak kod ve ölçeklenebilir mimari"],
    ],
    faqs: [
      ["Her müşteriye özel subdomain (firma.urun.com) verilebilir mi?", "Evet, wildcard DNS ve dinamik middleware ile her kurumsal müşteriye özel alan adı/subdomain tanımlanır."],
      ["Abonelik süresi dolunca erişim otomatik kısıtlanır mı?", "Esnek ek süre (grace period) ve otomatik yenileme hatırlatma akışlarıyla erişim yönetilir."],
      ["MVP ne kadar sürede çıkar?", "Çekirdek SaaS altyapısı hazır modüllerimizle hızlandırılarak 6-8 haftada ilk müşterilere açılır."],
    ],
  },
  {
    slug: "kurumsal-kvkk-iso-27001-ve-sso-kimlik-yonetimi",
    title: "Kurumsal SSO Kimlik Yönetimi, Denetim İzi ve KVKK Uyum Mimarisi",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "Birden fazla yazılım kullanan holding ve kurumsal yapılarda her sistemde ayrı şifre tutulması, işten ayrılan personelin erişiminin açık kalması ve kimin hangi veriyi gördüğünün izlenememesi ağır güvenlik riski yaratır.",
    architecture:
      "Merkezi JWT/OAuth2/SAML SSO katmanı ile tüm iç ve dış uygulamalara tek kimlikle giriş sağlanır. Her veri okuma ve değiştirme işlemi değiştirilemez denetim günlüğüne (audit log) kaydedilir.",
    traditionalVsNexa: [
      ["Erişim Yönetimi", "Her yazılımda ayrı şifre ve unutulan eski hesaplar", "Tek merkezden anlık erişim verme ve iptal (SSO)"],
      ["KVKK Denetimi", "Hangi veriye kimin eriştiği bilinmiyor", "Tam kapsamlı değiştirilemez audit log ve maskeleme"],
      ["Oturum Güvenliği", "Zayıf şifre ve ele geçirilmiş oturum riski", "2FA/OTP doğrulama ve kısa ömürlü imzalı tokenlar"],
      ["Uyumluluk", "Denetimlerde çıkan kritik güvenlik bulguları", "OWASP ve ISO 27001 standartlarına uygun mimari"],
    ],
    faqs: [
      ["Microsoft Entra ID (Azure AD) veya Google Workspace ile çalışır mı?", "Evet, standart OIDC ve SAML 2.0 üzerinden kurumsal kimlik sağlayıcılarınıza bağlanır."],
      ["Kişisel veriler veritabanında şifrelenebilir mi?", "Hassas alanlar (TCKN, telefon, finansal veriler) uygulama katmanında AES-256 ile şifrelenebilir."],
      ["Kullanıcı silme/anonimleştirme (unutulma hakkı) desteklenir mi?", "KVKK gereği tek tıkla ilişkisel bütünlüğü bozmadan kişisel veri anonimleştirme uygulanır."],
    ],
  },
  {
    slug: "celik-ve-agir-sanayi-icin-b2b-teklif-ve-uretim-portali",
    title: "Çelik ve Ağır Sanayi İçin B2B Teknik Teklif ve Sipariş Portalı",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "Çelik, metal işleme ve ağır sanayi ihracatçıları; profil kesiti, kalite standardı, tonaj ve güncel LME/döviz kuruna göre değişen teknik teklifleri Excel'de hazırlarken zaman ve müşteri kaybeder.",
    architecture:
      "Teknik spesifikasyon seçici, otomatik tonaj/ağırlık hesaplayıcı, çoklu para birimi fiyat motoru ve sertifika (EN 10204 3.1) arşivi tek bir kurumsal B2B portalda sunulur.",
    traditionalVsNexa: [
      ["Teklif Hazırlama", "Mühendislerin saatler süren manuel Excel hesabı", "Parametrik ağırlık/maliyet hesaplı dakikalık PDF teklif"],
      ["İhracat Erişimi", "Saat farkı nedeniyle geciken yurt dışı yanıtları", "Çok dilli 7/24 online teknik talep ve katalog"],
      ["Sertifika Yönetimi", "E-posta ile aranan malzeme test sertifikaları", "Sipariş ve lot numarasına bağlı dijital 3.1 sertifika"],
      ["Üretim Takibi", "Müşterinin sürekli 'yükleme ne zaman?' araması", "Müşteri portalında canlı üretim ve sevk aşaması"],
    ],
    faqs: [
      ["Farklı ülkeler için farklı ölçü birimleri (mm/inch, kg/lb) desteklenir mi?", "Evet, ziyaretçi lokasyonuna veya tercihine göre metrik/imperial dönüşümü otomatik yapılır."],
      ["Güncel döviz veya hammadde endeksine göre fiyat güncellenir mi?", "TCMB veya özel kur/tonaj endeksi API'siyle teklif taban fiyatları otomatik güncellenir."],
      ["Mevcut ERP ile stok ve üretim emri paylaşır mı?", "Onaylanan teklif tek tıkla ERP üretim/satış siparişine dönüştürülür."],
    ],
  },
  {
    slug: "kurumsal-egitim-ve-anaokulu-veli-iletisim-portali",
    title: "Eğitim Kurumları ve Anaokulları İçin KVKK Uyumlu Veli Portalı",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "Okul öncesi ve özel eğitim kurumlarında veli bilgilendirmelerinin kontrolsüz mesajlaşma gruplarında yürütülmesi hem KVKK fotoğraf güvenliği riski yaratır hem ön kayıt ve aidat takibini zorlaştırır.",
    architecture:
      "Sınıf bazlı kapalı veli akışı, günlük beslenme/uyku/etkinlik takibi, dijital ön kayıt başvuru havuzu ve KVKK onaylı güvenli medya paylaşımı tek modern web/mobil portalda birleşir.",
    traditionalVsNexa: [
      ["Fotoğraf & KVKK", "WhatsApp gruplarında kontrolsüz fotoğraf yayılımı", "Yalnızca yetkili velilere açık şifreli sınıf galerisi"],
      ["Ön Kayıt Süreci", "Kağıt formlar ve dağınık telefon notları", "CRM bağlantılı dijital ön kayıt ve görüşme takvimi"],
      ["Günlük Rapor", "Öğretmenin tek tek velilere mesaj atması", "Sınıf bazlı hızlı günlük beslenme/etkinlik girişi"],
      ["Duyuru Takibi", "Okunmayan veya arada kaybolan okul duyuruları", "Okundu bilgili resmi kurum duyuru ve izin formları"],
    ],
    faqs: [
      ["Veliler uygulama indirmeden tarayıcıdan girebilir mi?", "Evet, PWA desteğiyle hem web tarayıcısından hem ana ekrana eklenerek mobil uygulama gibi kullanılır."],
      ["Öğretmenler sadece kendi sınıfını mı görür?", "Sıkı sınıf bazlı yetkilendirme ile öğretmenler yalnızca kendi öğrencilerinin verilerine erişir."],
      ["Aidat ve yemek ücreti hatırlatmaları eklenebilir mi?", "Ödeme takvimi ve online PayTR tahsilat modülü entegre edilebilir."],
    ],
  },
  {
    slug: "yapay-zeka-dokuman-analizi-ve-otonom-b2b-is-akislari",
    title: "Yapay Zeka Destekli Doküman Analizi ve Otonom B2B İş Akışları",
    category: "Özel Yazılım & IoT",
    relatedProductSlug: "nexa-custom",
    relatedProductName: "Nexa Custom",
    problem:
      "Kurumlar her gün yüzlerce tedarikçi faturası, ihale şartnamesi, gümrük beyannamesi veya teknik teklif PDF'ini insan gücüyle okuyup ERP/CRM sistemlerine elle aktarmaya çalışır.",
    architecture:
      "OCR + LLM tabanlı yapılandırılmış veri çıkarma boru hattı, PDF ve taranmış belgelerdeki kalem, tutar, vade ve risk maddelerini otomatik ayrıştırır; insan onaylı (human-in-the-loop) doğrulamayla ERP'ye yazar.",
    traditionalVsNexa: [
      ["Veri Giriş Hızı", "Belge başına 10-15 dakika manuel aktarım", "Saniyeler içinde otomatik JSON veri ayrıştırma"],
      ["Hata Oranı", "Yorgunluğa bağlı tutar ve kod yazım hataları", "Çapraz toplam kontrollü %99+ doğruluk"],
      ["Şartname İnceleme", "100 sayfalık ihale dosyasını saatlerce okuma", "Kritik ceza, termin ve teknik maddelerin anlık özeti"],
      ["Ölçeklenebilirlik", "İş hacmi arttıkça yeni personel ihtiyacı", "7/24 paralel çalışan otonom belge işleme hattı"],
    ],
    faqs: [
      ["Şirket içi gizli belgeler genel yapay zeka eğitiminde kullanılır mı?", "Kesinlikle hayır. Sıfır veri saklama (zero data retention) kurumsal API veya şirket içi (on-premise) model seçenekleri kullanılır."],
      ["Karmaşık tablo içeren faturaları okuyabilir mi?", "Evet, çok sayfalı satır kalemli fatura ve irsaliye tabloları yapısal olarak ayrıştırılır."],
      ["Mevcut ERP/CRM'e otomatik kayıt atar mı?", "Onaylanan belgeler doğrudan API üzerinden mevcut ERP veya CRM sisteminize aktarılır."],
    ],
  },

  // =========================================================================
  // 6. SAHA SERVİS & RANDEVU YÖNETİMİ (7 SENARYO)
  // =========================================================================
  {
    slug: "teknik-servis-ve-saha-ekip-gps-rota-yonetimi",
    title: "Teknik Servis ve Saha Ekipleri İçin Canlı GPS Rota Yönetimi",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "Kombi, klima, beyaz eşya veya endüstriyel makine teknik servislerinde teknisyenlerin gün içi adres sırası telefonla yönetildiğinde yakıt israfı, geç kalınan randevular ve düşük günlük iş adedi oluşur.",
    architecture:
      "Tam Vaktinde OS, arıza çağrılarını teknisyen uzmanlığına ve konumuna göre otomatik atar. Teknisyen mobil uygulamasında optimize edilmiş günlük rotasını görür, parça kullanımını girer ve müşteri imzasıyla servisi kapatır.",
    traditionalVsNexa: [
      ["İş Atama", "Çağrı merkezinin tek tek teknisyen araması", "Konum ve yetkinlik bazlı akıllı iş atama"],
      ["Günlük Servis Adedi", "Verimsiz rota nedeniyle düşük günlük kapasite", "%40'a varan daha fazla günlük tamamlanan servis"],
      ["Servis Formu", "Karbon kağıtlı kaybolan servis fişleri", "Fotoğraflı, imzalı ve SMS ile iletilen dijital servis formu"],
      ["Yedek Parça", "Araç stoğundaki parçaların kaybolması", "Araç/teknisyen bazlı canlı yedek parça zimmeti"],
    ],
    faqs: [
      ["Teknisyen sahada kredi kartı tahsilatı yapabilir mi?", "Evet, mobil POS veya SMS ödeme linkiyle kapıda anında tahsilat ve e-Arşiv fatura kesilebilir."],
      ["Müşteri teknisyenin ne zaman geleceğini görebilir mi?", "Teknisyen 'Yola Çıktım' butonuna bastığında müşteriye otomatik SMS/WhatsApp bildirimi gider."],
      ["Garanti kapsamındaki cihazlar nasıl ayırt edilir?", "Cihaz seri numarası taratıldığında garanti süresi ve geçmiş arıza tarihçesi ekranda belirir."],
    ],
  },
  {
    slug: "oto-bakim-yikama-ve-detailing-randevu-otomasyonu",
    title: "Oto Bakım, Yıkama ve Detailing İşletmeleri İçin Randevu Otomasyonu",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "Oto kuaför ve detailing merkezlerinde hafta sonu randevu çakışmaları, araç teslim saati belirsizliği ve seramik kaplama/pasta cila gibi uzun işlemlerin istasyon planlaması manuel yürütülemez.",
    architecture:
      "İstasyon/peron bazlı akıllı takvim, paket süresine göre otomatik slot bloklama, plaka bazlı araç işlem geçmişi ve 'Aracınız Hazır' WhatsApp bildirimi tek panelde yönetilir.",
    traditionalVsNexa: [
      ["İstasyon Planlama", "Defterde çakışan randevular ve bekleyen araçlar", "Peron ve işlem süresine göre akıllı slot kilidi"],
      ["Müşteri Bilgilendirme", "Sürekli 'Aracım bitti mi?' aramaları", "Aşama bazlı otomatik WhatsApp durum bildirimi"],
      ["Araç Geçmişi", "Hangi araca ne zaman işlem yapıldığı belirsiz", "Plaka bazlı tam işlem, fotoğraf ve bakım geçmişi"],
      ["Tekrar Müşteri", "İlk gelişten sonra unutulan müşteriler", "6 aylık periyodik bakım/yenileme otomatik hatırlatıcı"],
    ],
    faqs: [
      ["Müşteriler web sitesinden 7/24 online randevu alabilir mi?", "Evet, hizmet paketini ve uygun saati seçerek kendi randevusunu saniyeler içinde oluşturabilir."],
      ["Ön ödeme (kapora) alınarak gelmeme engellenebilir mi?", "PayTR entegrasyonu ile online randevularda kısmi veya tam ön ödeme zorunlu tutulabilir."],
      ["Çok şubeli oto yıkama zincirleri tek ekrandan yönetilebilir mi?", "Tüm şubelerin doluluk ve günlük ciroları merkez panelde konsolide izlenir."],
    ],
  },
  {
    slug: "temizlik-ve-tesis-yonetim-firmalari-icin-saha-planlama",
    title: "Temizlik ve Tesis Yönetim Firmaları İçin Saha Ekip Planlama",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "Ev, ofis ve inşaat sonrası temizlik şirketlerinde günlük ekip dağılımı, tekrarlayan haftalık abonelikler ve personelin adrese zamanında ulaşıp ulaşmadığı telefon trafiğiyle kontrol edilemez.",
    architecture:
      "Tekrarlayan (haftalık/aylık) iş emirleri takvime otomatik işlenir. Personel adrese vardığında konum doğrulamalı giriş yapar; kontrol listesini ve iş bitim fotoğraflarını yükleyerek görevi tamamlar.",
    traditionalVsNexa: [
      ["Tekrarlayan İşler", "Her hafta Excel'den yeni liste kopyalama", "Otomatik periyodik randevu ve ekip atama"],
      ["Saha Doğrulama", "Personelin adrese kaçta gittiğinin bilinmemesi", "GPS check-in/check-out ile tam zaman kontrolü"],
      ["Kalite Standardı", "Eksik bırakılan alanlar nedeniyle müşteri şikayeti", "Hizmet türüne özel zorunlu dijital kontrol listesi"],
      ["Müşteri Memnuniyeti", "Şikayetlerin sosyal medyada ortaya çıkması", "İş bitiminde otomatik SMS memnuniyet anketi"],
    ],
    faqs: [
      ["Bölgesel talep formları doğrudan takvime düşer mi?", "Web sitesinden gelen temizlik talepleri otomatik lead ve randevu taslağı olarak panele düşer."],
      ["Personel bazlı günlük hakediş hesaplanır mı?", "Tamamlanan iş sayısına veya çalışma saatine göre otomatik personel puantajı çıkarılır."],
      ["Müşteri ek hizmet (koltuk/cam silme) talep ederse anlık eklenebilir mi?", "Saha sorumlusu mobil ekrandan ek kalemi seçip güncellenen tutarı anında onaylatabilir."],
    ],
  },
  {
    slug: "whatsapp-teyit-ile-sifir-no-show-randevu-sistemi",
    title: "Otomatik WhatsApp Teyit ile Sıfır 'No-Show' Randevu Sistemi",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "Klinikler, danışmanlık merkezleri, güzellik salonları ve servis işletmelerinde müşterilerin randevuyu unutup gelmemesi (no-show) %15-25 oranında boş kapasite ve doğrudan ciro kaybı yaratır.",
    architecture:
      "Randevudan 24 saat ve 2 saat önce otomatik WhatsApp/SMS teyit mesajı gönderilir. Müşteri iptal veya erteleme seçerse boşalan slot anında bekleme listesindeki bir sonraki müşteriye önerilir.",
    traditionalVsNexa: [
      ["No-Show Oranı", "%15-%25 arası boşa giden randevu saatleri", "Otomatik teyit ile %1'in altına inen kayıp oranı"],
      ["Sekreterya Yükü", "Günde 2-3 saat telefonla teyit araması", "%100 otonom çift yönlü WhatsApp teyit akışı"],
      ["Boş Slot Kurtarma", "Son dakika iptallerinin boş kalması", "Akıllı bekleme listesine otomatik slot bildirimi"],
      ["Müşteri Deneyimi", "Unutulan saatler ve telefon beklemeleri", "Tek dokunuşla onay, konum ve takvime ekleme"],
    ],
    faqs: [
      ["Müşteriler randevuyu WhatsApp üzerinden erteleyebilir mi?", "Evet, belirlediğiniz kurala göre (ör. 4 saat öncesine kadar) tek linkten uygun başka bir saate kaydırabilir."],
      ["Google Calendar ile iki yönlü senkronize olur mu?", "Uzmanların kişisel veya kurumsal Google Takvimleriyle anlık çift yönlü senkronizasyon çalışır."],
      ["SMS ve WhatsApp şablonları özelleştirilebilir mi?", "Marka dilinize uygun dinamik değişkenli (ad, tarih, şube, harita linki) şablonlar hazırlanır."],
    ],
  },
  {
    slug: "kapida-mobil-tahsilat-ve-anlik-efatura-otomasyonu",
    title: "Saha Ekipleri İçin Kapıda Mobil Tahsilat ve Anlık e-Fatura",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "Saha personelinin nakit tahsilat yapıp akşam ofise teslim etmesi kasa açıklarına, fatura kesiminin ise günler sonrasına kalması vergi ve müşteri memnuniyeti sorunlarına yol açar.",
    architecture:
      "İş tamamlandığında teknisyen mobil ekrandan kredi kartı ödeme linki veya mobil POS tahsilatı başlatır. Ödeme onaylandığı saniye GİB onaylı e-Arşiv/e-Fatura kesilerek müşteriye PDF olarak iletilir.",
    traditionalVsNexa: [
      ["Tahsilat Güvenliği", "Nakit paranın sahada beklemesi ve kasa açığı", "Anlık online/link veya mobil POS tahsilatı"],
      ["Fatura Teslimi", "Ofisten günler sonra kesilen ve unutulan faturalar", "İş bitiminde 5 saniyede otomatik PDF e-Fatura"],
      ["Muhasebe Mutabakatı", "Hangi ödemenin hangi işe ait olduğunun karışması", "İş emri numarasına bağlı otomatik cari kapama"],
      ["Nakit Akışı", "Geciken tahsilatlar", "Aynı gün hesapta ve canlı finans raporunda"],
    ],
    faqs: [
      ["Müşteri uzaktaysa (ör. ofis yöneticisi) ödeme linki gönderilebilir mi?", "Evet, iş bitiminde yetkili kişinin telefonuna 3D Secure PayTR ödeme linki SMS/WhatsApp ile gönderilir."],
      ["Kısmi ödeme veya cari hesaba çalışma desteklenir mi?", "Kurumsal sözleşmeli müşteriler için 'Cari Hesaba Yaz' seçeneğiyle ay sonu toplu faturalandırma yapılabilir."],
      ["İptal edilen işlemin faturası geri alınabilir mi?", "Yetkili admin ekranından tek tıkla e-Arşiv iptali ve iade süreci başlatılabilir."],
    ],
  },
  {
    slug: "b2b-in-house-randevu-ve-google-meet-otomasyonu",
    title: "B2B Satış Ekipleri İçin Kurum İçi (In-House) Google Meet Randevu Sistemi",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "3. parti randevu araçları (Calendly vb.) yüksek döviz bazlı abonelik maliyeti çıkarır, marka alan adından dışarı yönlendirir ve alınan randevuları doğrudan şirket içi CRM/satış hunisine yazmakta kısıtlı kalır.",
    architecture:
      "Kendi alan adınız (/randevu) üzerinde çalışan In-House Scheduler, Google Calendar API'den canlı boş saatleri çeker; seçim yapıldığında takvimi kapatır, otomatik Google Meet linki üretir, ICS davetiyesi gönderir ve CRM'e lead kaydeder.",
    traditionalVsNexa: [
      ["Marka Bütünlüğü", "3. parti alan adına yönlendirme ve marka kaybı", "%100 kendi alan adınızda (nxa.com.tr/randevu) tam kontrol"],
      ["Maliyet", "Kullanıcı başı aylık döviz bazlı lisans ücreti", "Ek lisans olmadan sınırsız kurumsal kullanım"],
      ["CRM Entegrasyonu", "Zapier/Make ara katmanına bağımlı veri aktarımı", "Anında doğrudan veritabanı CRM Kanban kaydı"],
      ["Toplantı Hazırlığı", "Sadece ad-soyad bilgisiyle kör görüşme", "ROI/bütçe/ürün bilgileriyle zenginleştirilmiş ön brifing"],
    ],
    faqs: [
      ["Google Takvimde çakışan başka toplantı varsa o saat gizlenir mi?", "Evet, Google Calendar FreeBusy API gerçek zamanlı sorgulanır ve dolu saatler asla gösterilmez."],
      ["Otomatik onay ve hatırlatma e-postası gönderilir mi?", "Kurumsal alan adınız üzerinden spama düşmeyen sade HTML/metin onay e-postası ve ICS eki gönderilir."],
      ["Birden fazla satış temsilcisinin takvimi bağlanabilir mi?", "Round-robin veya ürün uzmanlığına göre ilgili temsilcinin takvimine otomatik yönlendirme yapılabilir."],
    ],
  },
  {
    slug: "periyodik-bakim-sozlesmeleri-ve-sla-takip-platformu",
    title: "Asansör, Jeneratör ve HVAC İçin Periyodik Bakım & SLA Platformu",
    category: "Saha Servis & Randevu",
    relatedProductSlug: "tam-vaktinde",
    relatedProductName: "Tam Vaktinde",
    problem:
      "Yüzlerce binada aylık asansör, jeneratör, yangın sistemi veya HVAC bakım sözleşmesi yürüten firmalar; hangi cihazın bakım gününün geldiğini ve yasal kontrol raporlarını düzenli takip etmekte zorlanır.",
    architecture:
      "Her tesis ve ekipman QR kodla tanımlanır; sözleşme periyoduna göre aylık bakım iş emirleri otomatik açılır. Bakım tamamlandığında yasal uyumlu PDF rapor bina yönetimine otomatik e-posta gönderilir.",
    traditionalVsNexa: [
      ["Bakım Takvimi", "Excel listelerinde unutulan aylık bakımlar", "Sözleşme kuralına göre otomatik açılan bakım iş emirleri"],
      ["Saha Kanıtı", "Teknisyenin cihaza gerçekten gidip gitmediği belirsiz", "Cihaz QR kod okutma + GPS zorunlu bakım başlangıcı"],
      ["Müşteri Raporu", "Kağıt bakım defterlerinin kaybolması", "Her bakım sonrası otomatik PDF rapor ve dijital arşiv"],
      ["Sözleşme Yenileme", "Süresi dolan bakım kontratlarının takipsiz kalması", "Vade öncesi otomatik yenileme teklifi ve uyarı"],
    ],
    faqs: [
      ["Bina/site yöneticileri kendi cihazlarının bakım geçmişini görebilir mi?", "Evet, cihaz üzerindeki QR kodu okutarak veya müşteri portalından tüm geçmiş raporlara ulaşabilirler."],
      ["Acil arıza çağrılarında SLA müdahale süresi ölçülür mü?", "Sözleşmedeki 2 saat / 4 saat müdahale SLA'sı geri sayım olarak izlenir ve gecikmede yönetici uyarılır."],
      ["Aylık bakım faturaları toplu kesilebilir mi?", "Tamamlanan tüm dönemlik bakımlar tek tıkla toplu e-Fatura taslağına aktarılır."],
    ],
  },
];

