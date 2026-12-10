/**
 * Idempotent MongoDB Ek Özellikler (Add-ons) Seed Scripti
 * Çalıştırma: npx tsx scripts/seed-addons.ts
 *
 * Nexa ekosistemi için 7 temel ek özelliği (3D BIM, BLE İSG, SAP OData,
 * +5 Kullanıcı, +100 GB NVMe, Ek 5 AI Görsel Jetonu, Yerinde Kurulum & Eğitim)
 * ilgili ürünlere ve üst plan dahil kurallarına bağlı şekilde `addons` koleksiyonuna upsert eder.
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

const SEED_ADDONS = [
  {
    name: "3D BIM Modülü",
    slug: "3d-bim-modulu",
    description:
      "IFC/Revit 3D yapı modellerini tarayıcıda görüntüleme, 5D metraj eşleştirme ve hatalı imalatta otomatik hakediş blokesi.",
    featureKey: "module:3d_bim",
    type: "MODULE",
    billingCycle: "RECURRING",
    monthlyPrice: 2490,
    annualMonthlyPrice: 1990,
    oneTimePrice: 0,
    unitLabel: "Modül",
    quotaDelta: 0,
    productSlugs: ["nexa-erp", "nexa-franchise"],
    includedInPlanIds: [
      "plan-erp-pro",
      "plan-erp-enterprise",
      "plan-fr-pro",
      "plan-fr-enterprise",
    ],
    isActive: true,
    order: 1,
  },
  {
    name: "BLE Beacon İSG Takibi",
    slug: "ble-beacon-isg-takibi",
    description:
      "Yüksek iskele ve vinç altı bölgeler için BLE Beacon geofencing, sertifika ihlal alarmı ve acil tahliye sayımı.",
    featureKey: "module:ble_isg",
    type: "MODULE",
    billingCycle: "RECURRING",
    monthlyPrice: 1850,
    annualMonthlyPrice: 1480,
    oneTimePrice: 0,
    unitLabel: "Modül",
    quotaDelta: 0,
    productSlugs: ["nexa-erp"],
    includedInPlanIds: ["plan-erp-pro", "plan-erp-enterprise"],
    isActive: true,
    order: 2,
  },
  {
    name: "SAP OData Konnektörü",
    slug: "sap-odata-konnektoru",
    description:
      "SAP S/4HANA, ECC ve Logo ERP sistemleriyle çift yönlü canlı cari, stok, fatura ve hakediş senkronizasyonu.",
    featureKey: "module:sap_odata",
    type: "MODULE",
    billingCycle: "RECURRING",
    monthlyPrice: 3200,
    annualMonthlyPrice: 2560,
    oneTimePrice: 0,
    unitLabel: "Entegrasyon",
    quotaDelta: 0,
    productSlugs: ["nexa-erp", "nexa-franchise", "nexa-commerce", "nexa-custom"],
    includedInPlanIds: [
      "plan-erp-enterprise",
      "plan-fr-enterprise",
      "plan-custom-turnkey",
      "plan-custom-dedicated",
    ],
    isActive: true,
    order: 3,
  },
  {
    name: "+5 Ek Kullanıcı",
    slug: "ek-5-kullanici",
    description:
      "Mevcut planınıza 5 adet ek kurumsal kullanıcı / saha personeli koltuğu tanımlar (adetli artırılabilir).",
    featureKey: "quota:users",
    type: "QUOTA",
    billingCycle: "RECURRING",
    monthlyPrice: 490,
    annualMonthlyPrice: 390,
    oneTimePrice: 0,
    unitLabel: "+5 Kullanıcı",
    quotaDelta: 5,
    productSlugs: ["*"],
    includedInPlanIds: [],
    isActive: true,
    order: 4,
  },
  {
    name: "+100 GB NVMe Depolama",
    slug: "ek-100-gb-nvme-depolama",
    description:
      "BIM modelleri, şantiye fotoğrafları, pafta revizyonları ve ruhsat arşivi için yüksek hızlı 100 GB NVMe bulut alanı.",
    featureKey: "quota:storage_gb",
    type: "QUOTA",
    billingCycle: "RECURRING",
    monthlyPrice: 350,
    annualMonthlyPrice: 280,
    oneTimePrice: 0,
    unitLabel: "+100 GB NVMe",
    quotaDelta: 100,
    productSlugs: ["*"],
    includedInPlanIds: [],
    isActive: true,
    order: 5,
  },
  {
    name: "Ek 5 AI Görsel Jetonu",
    slug: "ek-5-ai-gorsel-jetonu",
    description:
      "Süresiz geçerli 5 adet 4K yapay zeka render, katalog görsel iyileştirme ve mimari görselleştirme kredisi.",
    featureKey: "credit:ai_render",
    type: "CREDIT",
    billingCycle: "ONE_TIME",
    monthlyPrice: 0,
    annualMonthlyPrice: 0,
    oneTimePrice: 490,
    unitLabel: "5 AI Jetonu",
    quotaDelta: 5,
    productSlugs: ["*"],
    includedInPlanIds: [],
    isActive: true,
    order: 6,
  },
  {
    name: "Yerinde Kurulum & Eğitim",
    slug: "yerinde-kurulum-ve-egitim",
    description:
      "Nexa mühendislik ekibi tarafından şirketinizde veya şantiyenizde 1 günlük canlı kurulum, veri aktarımı ve ekip eğitimi.",
    featureKey: "service:onsite_setup",
    type: "ONE_TIME_SERVICE",
    billingCycle: "ONE_TIME",
    monthlyPrice: 0,
    annualMonthlyPrice: 0,
    oneTimePrice: 12500,
    unitLabel: "Tek Seferlik Hizmet",
    quotaDelta: 0,
    productSlugs: ["*"],
    includedInPlanIds: [
      "plan-erp-enterprise",
      "plan-fr-enterprise",
      "plan-custom-dedicated",
    ],
    isActive: true,
    order: 7,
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
  const col = db.collection("addons");

  for (const item of SEED_ADDONS) {
    await col.updateOne(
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
    console.log(`  ✓ Add-on Upsert: ${item.name} (${item.featureKey})`);
  }

  const total = await col.countDocuments({ isActive: true });
  console.log(`\n=== ADD-ON SEED TAMAMLANDI ===\nAktif Ek Özellik Sayısı: ${total}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("seed-addons hatası:", err);
  process.exit(1);
});

