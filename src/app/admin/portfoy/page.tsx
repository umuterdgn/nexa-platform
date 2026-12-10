import { connectMongoDB } from "@/lib/mongodb";
import { Portfolio } from "@/models/Portfolio";
import { PortfolioClient, type PortfolioItem } from "./PortfolioClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Müşteri Portföyü & Vaka Çalışmaları | Nexa Admin",
  description: "Gerçek kurumsal müşteri projelerini ve teknik vaka çalışmalarını MongoDB üzerinden yönetin.",
};

export default async function AdminPortfoyPage() {
  let items: PortfolioItem[] = [];

  try {
    await connectMongoDB();
    const docs: any[] = await Portfolio.find({})
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    items = docs.map((d) => ({
      id: String(d._id),
      slug: String(d.slug),
      company: String(d.company),
      title: String(d.title),
      industry: String(d.industry || ""),
      summary: String(d.summary || ""),
      challenge: String(d.challenge || ""),
      solution: String(d.solution || ""),
      architectureStack: Array.isArray(d.architectureStack) ? d.architectureStack : [],
      relatedProductSlug: d.relatedProductSlug || "",
      metrics: Array.isArray(d.metrics) ? d.metrics : [],
      quote: d.quote || "",
      author: d.author || "",
      websiteUrl: d.websiteUrl || "",
      isPublished: d.isPublished !== false,
      sortOrder: Number(d.sortOrder ?? 0),
    }));
  } catch (err) {
    console.error("[AdminPortfoyPage] MongoDB portföy sorgusu başarısız:", err);
  }

  return <PortfolioClient initialItems={items} />;
}

