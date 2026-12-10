/**
 * Idempotent MongoDB SEO & GEO İçerik Seed Scripti (50 Çözüm + 50 Bilgi Bankası = 100 Özgün Sayfa)
 * Çalıştırma: npx tsx scripts/seed-seo-geo.ts
 *
 * - 50 özgün sektörel çözüm (/cozumler/[slug]) -> CmsContent (type: "SOLUTION")
 * - 50 özgün teknik sözlük / SSS (/bilgi-bankasi/[slug]) -> CmsContent (type: "GLOSSARY")
 * - Tüm kayıtlar slug üzerinden `upsert` edilir; mevcut gerçek kullanıcı/teklif/blog verilerine DOKUNULMAZ.
 */

import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { FIFTY_SOLUTIONS } from "./data/seo-solutions";
import { FIFTY_GLOSSARY_TERMS } from "./data/seo-glossary";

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

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("HATA: .env içinde MONGODB_URI bulunamadı!");
    process.exit(1);
  }

  console.log(`Toplam ${FIFTY_SOLUTIONS.length} Sektörel Çözüm ve ${FIFTY_GLOSSARY_TERMS.length} Bilgi Bankası terimi hazırlanıyor...`);
  await mongoose.connect(uri, { bufferCommands: false });
  const db = mongoose.connection.db!;
  const col = db.collection("cmscontents");

  let solutionCount = 0;
  for (const sol of FIFTY_SOLUTIONS) {
    const markdownBody = [
      `## Operasyonel Problem Tanımı\n\n${sol.problem}`,
      `## Nexa Teknik Çözüm Mimarisi\n\n${sol.architecture}`,
      `## Geleneksel Yöntem vs ${sol.relatedProductName}\n\n| Kriter | Geleneksel Yöntem | ${sol.relatedProductName} |\n| --- | --- | --- |\n${sol.traditionalVsNexa
        .map(([k, g, n]) => `| ${k} | ${g} | ${n} |`)
        .join("\n")}`,
    ].join("\n\n");

    await col.updateOne(
      { slug: sol.slug },
      {
        $set: {
          type: "SOLUTION",
          title: sol.title,
          slug: sol.slug,
          category: sol.category,
          content: markdownBody,
          excerpt: sol.problem,
          metaTitle: `${sol.title} | ${sol.relatedProductName} — Nexa`,
          metaDescription: `${sol.problem.slice(0, 152)}...`,
          relatedProductSlug: sol.relatedProductSlug,
          relatedProductName: sol.relatedProductName,
          structuredData: {
            problemStatement: sol.problem,
            architectureSummary: sol.architecture,
            comparisonTable: sol.traditionalVsNexa.map(([criterion, traditional, nexa]) => ({
              criterion,
              traditional,
              nexa,
            })),
            faqs: sol.faqs.map(([question, answer]) => ({ question, answer })),
            ctaTitle: `${sol.relatedProductName} ile Bu Süreci Otonom Hale Getirin`,
            ctaDescription: `${sol.category} operasyonlarınız için 30 dakikalık canlı teknik demo ve mimari planlama seansı alın.`,
          },
          isPublished: true,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
    solutionCount++;
  }
  console.log(`✓ ${solutionCount} adet Sektörel Çözüm (/cozumler/[slug]) upsert edildi.`);

  let glossaryCount = 0;
  for (const term of FIFTY_GLOSSARY_TERMS) {
    const markdownBody = term.paragraphs.join("\n\n");

    await col.updateOne(
      { slug: term.slug },
      {
        $set: {
          type: "GLOSSARY",
          title: term.title,
          slug: term.slug,
          category: term.category,
          content: markdownBody,
          excerpt: term.excerpt,
          metaTitle: `${term.title} Nedir? Teknik Rehber | Nexa Bilgi Bankası`,
          metaDescription: term.excerpt.slice(0, 160),
          relatedProductSlug: term.relatedProductSlug,
          relatedProductName: term.relatedProductName,
          structuredData: {
            termCategory: term.category,
            keyTakeaways: term.keyTakeaways,
            faqs: [
              {
                question: `${term.title} nedir?`,
                answer: term.excerpt,
              },
              {
                question: `${term.title} kurumsal işletmelere hangi avantajları sağlar?`,
                answer: term.keyTakeaways.join(" "),
              },
            ],
          },
          isPublished: true,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
    glossaryCount++;
  }
  console.log(`✓ ${glossaryCount} adet Teknik Bilgi Bankası terimi (/bilgi-bankasi/[slug]) upsert edildi.`);

  const totalPublished = await col.countDocuments({ isPublished: true });
  console.log(`\n=== SEED ÖZETİ ===\nToplam Yayındaki CMS/SEO/GEO Kaydı: ${totalPublished}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("seed-seo-geo hatası:", err);
  process.exit(1);
});

