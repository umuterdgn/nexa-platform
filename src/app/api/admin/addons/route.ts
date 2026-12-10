import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongoDB } from "@/lib/mongodb";
import { Addon } from "@/models/Addon";
import { getAllAddons, serializeAddon } from "@/lib/services/entitlement-service";

export const dynamic = "force-dynamic";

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

function revalidateAddonPaths(productSlugs: string[] = []) {
  revalidatePath("/admin/ek-ozellikler");
  revalidatePath("/urunler");
  revalidatePath("/odeme");
  for (const s of productSlugs) {
    if (s && s !== "*") revalidatePath(`/urunler/${s}`);
  }
}

export async function GET() {
  try {
    const addons = await getAllAddons();
    return NextResponse.json({ success: true, addons });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Ek özellikler yüklenemedi." },
      { status: 500 },
    );
  }
}

async function handleUpsert(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 403 });
    }

    const body = await req.json();
    if (!body.name || !body.featureKey) {
      return NextResponse.json(
        { error: "Özellik adı ve featureKey zorunludur." },
        { status: 400 },
      );
    }

    await connectMongoDB();
    const slug = body.slug ? slugify(body.slug) : slugify(body.name);
    const productSlugs: string[] =
      Array.isArray(body.productSlugs) && body.productSlugs.length > 0
        ? body.productSlugs.map((s: string) => String(s).trim()).filter(Boolean)
        : ["*"];
    const includedInPlanIds: string[] = Array.isArray(body.includedInPlanIds)
      ? body.includedInPlanIds.map((s: string) => String(s).trim()).filter(Boolean)
      : [];

    const payload = {
      name: String(body.name).trim(),
      slug,
      description: String(body.description || "").trim(),
      featureKey: String(body.featureKey).trim(),
      type: body.type || "MODULE",
      billingCycle: body.billingCycle || "RECURRING",
      monthlyPrice: Number(body.monthlyPrice ?? 0),
      annualMonthlyPrice: Number(body.annualMonthlyPrice ?? body.monthlyPrice ?? 0),
      oneTimePrice: Number(body.oneTimePrice ?? 0),
      unitLabel: String(body.unitLabel || "Modül").trim(),
      quotaDelta: Number(body.quotaDelta ?? 0),
      productSlugs,
      includedInPlanIds,
      isActive: body.isActive !== false,
      order: Number(body.order ?? 0),
    };

    const existingId = body.id || body._id;
    let saved: any;
    if (existingId) {
      saved = await Addon.findByIdAndUpdate(
        existingId,
        { $set: payload },
        { new: true },
      ).lean();
    } else {
      saved = await Addon.findOneAndUpdate(
        { slug },
        { $set: payload },
        { new: true, upsert: true },
      ).lean();
    }

    revalidateAddonPaths(productSlugs);

    return NextResponse.json({
      success: true,
      addon: serializeAddon(saved),
    });
  } catch (err: any) {
    console.error("[Admin Addons API] Upsert hatası:", err);
    return NextResponse.json(
      { error: err?.message || "Ek özellik kaydedilemedi." },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  return handleUpsert(req);
}

export async function PUT(req: Request) {
  return handleUpsert(req);
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID zorunludur." }, { status: 400 });
    }

    await connectMongoDB();
    const deleted: any = await Addon.findByIdAndDelete(id).lean();
    revalidateAddonPaths(deleted?.productSlugs || []);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Silme başarısız." },
      { status: 500 },
    );
  }
}

