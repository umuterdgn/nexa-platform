import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getContents, createContent } from "@/lib/content-store";
import { slugify } from "@/lib/slugify";
import type { CmsContentType } from "@/models/CmsContent";

export const dynamic = "force-dynamic";

function revalidateCmsPaths(slug?: string, type?: string) {
  revalidatePath("/admin/content");
  revalidatePath("/blog");
  revalidatePath("/cozumler");
  revalidatePath("/bilgi-bankasi");
  revalidatePath("/sitemap.xml");
  if (slug) {
    if (type === "SOLUTION") revalidatePath(`/cozumler/${slug}`);
    else if (type === "GLOSSARY") revalidatePath(`/bilgi-bankasi/${slug}`);
    else revalidatePath(`/blog/${slug}`);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get("type");
    const categoryParam = searchParams.get("category") || undefined;

    let typeFilter: CmsContentType | undefined;
    if (
      typeParam &&
      ["BLOG", "CASE_STUDY", "GLOSSARY", "SOLUTION"].includes(
        typeParam.toUpperCase(),
      )
    ) {
      typeFilter = typeParam.toUpperCase() as CmsContentType;
    }

    const contents = await getContents({
      type: typeFilter,
      category: categoryParam,
    });
    return NextResponse.json({ success: true, contents });
  } catch (error: any) {
    console.error("GET /api/admin/content error:", error);
    return NextResponse.json(
      { success: false, error: "İçerikler yüklenirken hata oluştu." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
      }
    }

    const body = await request.json();
    const {
      title,
      slug,
      type,
      category,
      content,
      excerpt,
      metaTitle,
      metaDescription,
      relatedProductSlug,
      relatedProductName,
      structuredData,
      isPublished,
      coverImage,
    } = body;

    if (!title || !content || !type) {
      return NextResponse.json(
        { error: "Başlık, içerik ve içerik türü zorunludur." },
        { status: 400 },
      );
    }

    const finalSlug = slug?.trim() ? slugify(slug) : slugify(title);

    const newContent = await createContent({
      title,
      slug: finalSlug,
      type: type as CmsContentType,
      category: category || null,
      content,
      excerpt: excerpt || null,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt || null,
      relatedProductSlug: relatedProductSlug || null,
      relatedProductName: relatedProductName || null,
      structuredData: structuredData || null,
      isPublished: Boolean(isPublished),
      coverImage: coverImage || null,
    });

    revalidateCmsPaths(finalSlug, type);

    return NextResponse.json({ success: true, content: newContent }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/admin/content error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "İçerik kaydedilemedi." },
      { status: 500 },
    );
  }
}
