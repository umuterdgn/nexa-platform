import { getContents } from "@/lib/content-store";
import { ContentListClient, type ContentItem } from "./ContentListClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "İçerik Yönetimi (CMS) & SEO/GEO | Nexa Admin",
  description: "Blog, Vaka Analizleri, 50 Sektörel Çözüm ve 50 Bilgi Bankası içeriğini MongoDB üzerinden yönetin.",
};

export default async function AdminContentPage() {
  const dbContents = await getContents();

  const serializedContents: ContentItem[] = dbContents.map((c) => ({
    id: c.id,
    type: c.type,
    title: c.title,
    slug: c.slug,
    category: c.category || null,
    content: c.content,
    excerpt: c.excerpt,
    metaTitle: c.metaTitle,
    metaDescription: c.metaDescription,
    relatedProductSlug: c.relatedProductSlug || null,
    isPublished: c.isPublished,
    coverImage: c.coverImage,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }));

  return <ContentListClient initialContents={serializedContents} />;
}
