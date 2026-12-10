import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongoDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Subscription } from "@/models/Subscription";
import { buildPricingFromLegacy } from "@/lib/product-pricing";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

function revalidateProductPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/urunler");
  revalidatePath("/admin");
  revalidatePath("/admin/urunler");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/urunler/${slug}`);
  }
}

/**
 * GET /api/admin/products
 * MongoDB `products` koleksiyonundan ürünleri ve gerçek abonelik/satış sayılarını getirir.
 */
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz Erişim." }, { status: 403 });
    }

    await connectMongoDB();
    const { searchParams } = new URL(req.url);
    const categoryParam = searchParams.get("category");
    const includeInactive = searchParams.get("includeInactive") === "true";

    const filter: Record<string, unknown> = {};
    if (!includeInactive) {
      filter.isActive = { $ne: false };
    }
    if (categoryParam && categoryParam !== "all" && categoryParam !== "Tümü") {
      filter.category = categoryParam;
    }

    const [docs, salesAgg] = await Promise.all([
      Product.find(filter).sort({ sortOrder: 1, createdAt: -1 }).lean(),
      Subscription.aggregate([
        { $match: { status: "active" } },
        { $group: { _id: "$productId", count: { $sum: 1 } } },
      ]),
    ]);

    const salesMap = new Map<string, number>();
    for (const row of salesAgg) {
      if (row._id) salesMap.set(String(row._id), Number(row.count || 0));
    }

    const products = (docs as any[]).map((p) => ({
      ...p,
      id: String(p._id),
      _id: String(p._id),
      salesCount: salesMap.get(String(p._id)) ?? 0,
    }));

    return NextResponse.json({ success: true, products });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Ürünler getirilemedi." },
      { status: 500 },
    );
  }
}

async function handleUpsertProduct(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json(
        { error: "Yetkisiz Erişim. Sadece adminler ürün yönetebilir." },
        { status: 403 },
      );
    }

    const body = await req.json();
    if (!body.title || !body.description) {
      return NextResponse.json(
        { error: "Ürün adı ve açıklaması zorunludur." },
        { status: 400 },
      );
    }

    await connectMongoDB();

    const cleanSlug = body.slug
      ? String(body.slug).trim().toLowerCase()
      : slugify(String(body.title));

    const ssoUrl = String(body.ssoUrl || body.panelUrl || "").trim();
    const category = String(body.category || "İnşaat & ERP");
    const pricingType =
      (body.pricingType as "SUBSCRIPTION" | "ONE_TIME" | "QUOTE_BASED") ||
      "SUBSCRIPTION";
    const isQuoteBased = pricingType === "QUOTE_BASED";

    const monthlyPrice = isQuoteBased ? 0 : Number(body.price ?? body.monthlyPrice ?? 0);
    const yearlyPrice = isQuoteBased
      ? 0
      : Number(body.discountPrice ?? body.yearlyPrice ?? monthlyPrice);
    const badge =
      body.badge ||
      (isQuoteBased
        ? "Özel Teklif"
        : pricingType === "ONE_TIME"
          ? "Tek Seferlik"
          : "Abonelik");
    const tagline = body.tagline || `${body.title} - Nexa Kurumsal B2B Çözümü`;
    const seoTitle = body.seoTitle ? String(body.seoTitle).trim() : undefined;
    const seoDescription = body.seoDescription
      ? String(body.seoDescription).trim()
      : undefined;

    const features: string[] = Array.isArray(body.features)
      ? body.features.map((f: any) => (typeof f === "string" ? f : f?.title || "")).filter(Boolean)
      : String(body.features || "")
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean);

    const pricing = buildPricingFromLegacy({
      price: monthlyPrice,
      discountPrice: yearlyPrice < monthlyPrice ? yearlyPrice : 0,
      type: pricingType === "QUOTE_BASED" ? "service" : "saas",
    });

    const updateData: Record<string, unknown> = {
      title: String(body.title).trim(),
      slug: cleanSlug,
      tagline,
      description: String(body.description).trim(),
      badge,
      category,
      pricingType,
      seoTitle,
      seoDescription,
      type: pricingType === "QUOTE_BASED" ? "service" : "saas",
      ssoUrl: ssoUrl || undefined,
      panelUrl: ssoUrl || undefined,
      webhookSyncUrl: body.webhookSyncUrl ? String(body.webhookSyncUrl).trim() : undefined,
      webhookSecret: body.webhookSecret ? String(body.webhookSecret).trim() : undefined,
      features,
      pricing,
      price: monthlyPrice,
      discountPrice: yearlyPrice,
      durationDays: Number(body.durationDays ?? 30),
      isActive: body.isActive !== false,
    };

    if (Array.isArray(body.plans) && body.plans.length > 0) {
      updateData.plans = body.plans;
    } else if (!body.id && !body._id) {
      updateData.plans = [
        {
          id: `plan-${cleanSlug}-basic`,
          tier: "BASIC",
          name: isQuoteBased ? "Kurumsal Teklif" : "Standart Paket",
          description: tagline,
          monthlyPrice,
          yearlyPrice,
          currency: "TRY",
          isPopular: true,
          features,
          maxUsers: 10,
          storageGb: 50,
        },
      ];
    }

    const existingId = body.id || body._id;
    let saved: any;
    if (existingId) {
      saved = await Product.findByIdAndUpdate(
        existingId,
        { $set: updateData },
        { new: true },
      ).lean();
    } else {
      saved = await Product.findOneAndUpdate(
        { slug: cleanSlug },
        { $set: updateData },
        { new: true, upsert: true },
      ).lean();
    }

    revalidateProductPaths(cleanSlug);

    return NextResponse.json({
      success: true,
      product: {
        ...saved,
        id: String(saved._id),
        _id: String(saved._id),
      },
    });
  } catch (err: any) {
    console.error("[Admin Product API] Upsert hatası:", err);
    return NextResponse.json(
      { error: err.message || "Ürün kaydedilemedi." },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  return handleUpsertProduct(req);
}

export async function PUT(req: Request) {
  return handleUpsertProduct(req);
}

/**
 * DELETE /api/admin/products?id=...&hard=true
 * Varsayılan olarak ürünü arşivler (isActive: false); hard=true ile kalıcı siler.
 */
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz Erişim." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const hard = searchParams.get("hard") === "true";

    if (!id) {
      return NextResponse.json({ error: "Ürün ID zorunludur." }, { status: 400 });
    }

    await connectMongoDB();
    const existing: any = await Product.findById(id).lean();
    if (!existing) {
      return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });
    }

    if (hard) {
      await Product.findByIdAndDelete(id);
    } else {
      await Product.findByIdAndUpdate(id, { $set: { isActive: false } });
    }

    revalidateProductPaths(existing.slug);

    return NextResponse.json({ success: true, archived: !hard });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Ürün silinemedi." },
      { status: 500 },
    );
  }
}
