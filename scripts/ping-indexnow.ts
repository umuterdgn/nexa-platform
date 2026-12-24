/**
 * IndexNow Anlık İndeksleme Tetikleyici Script
 * Kullanım: npx tsx scripts/ping-indexnow.ts
 */
import { HATAY_LOCAL_SERVICES } from "../src/lib/local-seo-hatay";

const HOST = "nxa.com.tr";
const KEY = process.env.INDEXNOW_KEY || "nexa2026indexnowhatayiskenderun9f4a7c2e";

async function main() {
  const base = `https://${HOST}`;
  const urlList = [
    `${base}/`,
    `${base}/hizmetler`,
    ...HATAY_LOCAL_SERVICES.map((s) => `${base}/hizmetler/${s.slug}`),
    `${base}/urunler`,
    `${base}/cozumler`,
    `${base}/bilgi-bankasi`,
    `${base}/teklif-al`,
    `${base}/randevu`,
    `${base}/llms.txt`,
    `${base}/llms-full.txt`,
  ];

  console.log(`[IndexNow] ${urlList.length} URL bildiriliyor...`);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `${base}/${KEY}.txt`,
      urlList,
    }),
  });

  const body = await res.text().catch(() => "");
  console.log(`[IndexNow] HTTP ${res.status} — ${body || "OK"}`);
  if (!res.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("[IndexNow] Hata:", err);
  process.exit(1);
});
