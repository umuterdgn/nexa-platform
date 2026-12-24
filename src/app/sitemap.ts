import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/services/product-service";
import { getContents } from "@/lib/content-store";
import { HATAY_LOCAL_SERVICES } from "@/lib/local-seo-hatay";

export const dynamic = "force-dynamic";

/**
 * Dinamik Next.js Sitemap Üreticisi (MongoDB + Hatay/İskenderun Local SEO + GEO)
 * URL: https://nxa.com.tr/sitemap.xml
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://nxa.com.tr";
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/hizmetler`, lastModified: now, changeFrequency: "daily", priority: 0.96 },
    { url: `${baseUrl}/urunler`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/cozumler`, lastModified: now, changeFrequency: "daily", priority: 0.92 },
    { url: `${baseUrl}/bilgi-bankasi`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/basari-hikayeleri`, lastModified: now, changeFrequency: "weekly", priority: 0.88 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${baseUrl}/randevu`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/teklif-al`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/hakkimizda`, lastModified: now, changeFrequency: "monthly", priority: 0.75 },
    { url: `${baseUrl}/manifesto`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/kaynaklar`, lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: `${baseUrl}/llms.txt`, lastModified: now, changeFrequency: "weekly", priority: 0.65 },
    { url: `${baseUrl}/llms-full.txt`, lastModified: now, changeFrequency: "weekly", priority: 0.65 },
  ];

  const localSeoEntries: MetadataRoute.Sitemap = HATAY_LOCAL_SERVICES.map((srv) => ({
    url: `${baseUrl}/hizmetler/${srv.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.95,
  }));

  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const products = await getAllProducts();
    productEntries = products
      .filter((p) => p.isActive)
      .map((p) => ({
        url: `${baseUrl}/urunler/${p.slug}`,
        lastModified: now,
        changeFrequency: "daily" as const,
        priority: 0.92,
      }));
  } catch (error) {
    console.warn("[Sitemap] Ürün listesi çekilemedi:", error);
  }

  let contentEntries: MetadataRoute.Sitemap = [];
  try {
    const contents = await getContents({ publishedOnly: true });
    contentEntries = contents.map((c) => {
      const pathPrefix =
        c.type === "SOLUTION"
          ? "cozumler"
          : c.type === "GLOSSARY"
            ? "bilgi-bankasi"
            : "blog";
      return {
        url: `${baseUrl}/${pathPrefix}/${c.slug}`,
        lastModified: new Date(c.updatedAt || c.createdAt || now),
        changeFrequency: "weekly" as const,
        priority: c.type === "SOLUTION" ? 0.85 : c.type === "GLOSSARY" ? 0.8 : 0.75,
      };
    });
  } catch (error) {
    console.warn("[Sitemap] CMS içerikleri çekilemedi:", error);
  }

  return [...staticPages, ...localSeoEntries, ...productEntries, ...contentEntries];
}
