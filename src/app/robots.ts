import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

/**
 * Dinamik Next.js Robots.txt Üreticisi (SEO & GEO AI Search Standartları)
 * URL: https://nxa.com.tr/robots.txt
 * Googlebot, Bingbot ile birlikte GPTBot, OAI-SearchBot, ChatGPT-User,
 * ClaudeBot, PerplexityBot ve Google-Extended botlarına açık izin verir;
 * /admin ve /api dizinlerini kapatır.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://nxa.com.tr";

  const disallowedPaths = [
    "/admin",
    "/admin/*",
    "/hq",
    "/hq/*",
    "/api",
    "/api/*",
    "/checkout/*",
    "/profil/*",
    "/auth/*",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowedPaths,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: [
          "/",
          "/hizmetler",
          "/hizmetler/*",
          "/urunler",
          "/urunler/*",
          "/cozumler",
          "/cozumler/*",
          "/bilgi-bankasi",
          "/bilgi-bankasi/*",
          "/blog",
          "/blog/*",
          "/basari-hikayeleri",
          "/randevu",
          "/teklif-al",
          "/hakkimizda",
          "/manifesto",
          "/kaynaklar",
          "/llms.txt",
          "/llms-full.txt",
        ],
        disallow: disallowedPaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
