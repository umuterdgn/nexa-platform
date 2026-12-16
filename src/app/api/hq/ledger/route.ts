import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json({ ok: false, error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const entry_type = body?.entry_type;
    const amount = Number(body?.amount);
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    const project_name = typeof body?.project_name === "string" ? body.project_name.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";

    if (
      (entry_type !== "income" && entry_type !== "expense") ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Geçerli bir kayıt türü (income/expense) ve 0'dan büyük tutar giriniz.",
        },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch("/hq/ledger", {
      method: "POST",
      body: JSON.stringify({
        entry_type,
        amount,
        category: category || (entry_type === "income" ? "Satış" : "Operasyon"),
        project_name: project_name || "Nexa Holding",
        description,
      }),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/ledger] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Finans kaydı eklenemedi." },
      { status: 502 },
    );
  }
}

