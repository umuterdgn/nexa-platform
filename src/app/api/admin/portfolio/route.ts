import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectMongoDB } from "@/lib/mongodb";
import { Portfolio } from "@/models/Portfolio";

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

function revalidatePortfolioPaths() {
  revalidatePath("/");
  revalidatePath("/basari-hikayeleri");
  revalidatePath("/admin/portfoy");
  revalidatePath("/sitemap.xml");
}

export async function GET() {
  try {
    await connectMongoDB();
    const docs = await Portfolio.find({}).sort({ sortOrder: 1, createdAt: -1 }).lean();
    const items = (docs as any[]).map((d) => ({
      ...d,
      id: String(d._id),
      _id: String(d._id),
    }));
    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Portföy yüklenemedi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 403 });
    }

    const body = await req.json();
    if (!body.company || !body.title || !body.summary) {
      return NextResponse.json(
        { error: "Şirket adı, başlık ve özet alanları zorunludur." },
        { status: 400 },
      );
    }

    await connectMongoDB();
    const slug = body.slug ? slugify(body.slug) : slugify(body.company);
    const created: any = await Portfolio.findOneAndUpdate(
      { slug },
      {
        $set: {
          slug,
          company: String(body.company).trim(),
          title: String(body.title).trim(),
          industry: String(body.industry || "Kurumsal Teknoloji").trim(),
          summary: String(body.summary).trim(),
          challenge: String(body.challenge || "").trim(),
          solution: String(body.solution || "").trim(),
          architectureStack: Array.isArray(body.architectureStack)
            ? body.architectureStack
            : String(body.architectureStack || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
          relatedProductSlug: body.relatedProductSlug || undefined,
          metrics: Array.isArray(body.metrics) ? body.metrics : [],
          quote: body.quote || undefined,
          author: body.author || undefined,
          websiteUrl: body.websiteUrl || undefined,
          isPublished: body.isPublished !== false,
          sortOrder: Number(body.sortOrder ?? 0),
        },
      },
      { new: true, upsert: true },
    ).lean();

    revalidatePortfolioPaths();

    return NextResponse.json({
      success: true,
      item: { ...created, id: String(created._id), _id: String(created._id) },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Kayıt başarısız." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 403 });
    }

    const body = await req.json();
    const id = body.id || body._id;
    if (!id) {
      return NextResponse.json({ error: "ID zorunludur." }, { status: 400 });
    }

    await connectMongoDB();
    const updated: any = await Portfolio.findByIdAndUpdate(
      id,
      {
        $set: {
          company: String(body.company).trim(),
          title: String(body.title).trim(),
          industry: String(body.industry || "Kurumsal Teknoloji").trim(),
          summary: String(body.summary).trim(),
          challenge: String(body.challenge || "").trim(),
          solution: String(body.solution || "").trim(),
          architectureStack: Array.isArray(body.architectureStack)
            ? body.architectureStack
            : String(body.architectureStack || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
          relatedProductSlug: body.relatedProductSlug || undefined,
          metrics: Array.isArray(body.metrics) ? body.metrics : [],
          quote: body.quote || undefined,
          author: body.author || undefined,
          websiteUrl: body.websiteUrl || undefined,
          isPublished: body.isPublished !== false,
          sortOrder: Number(body.sortOrder ?? 0),
        },
      },
      { new: true },
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Portföy kaydı bulunamadı." }, { status: 404 });
    }

    revalidatePortfolioPaths();

    return NextResponse.json({
      success: true,
      item: { ...updated, id: String(updated._id), _id: String(updated._id) },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Güncelleme başarısız." }, { status: 500 });
  }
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
    await Portfolio.findByIdAndDelete(id);
    revalidatePortfolioPaths();

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Silme başarısız." }, { status: 500 });
  }
}

