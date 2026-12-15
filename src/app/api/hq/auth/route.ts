import { NextResponse } from "next/server";
import {
  HQ_COOKIE_NAME,
  verifyHqAdminPassword,
  createHqSessionToken,
  getHqCookieOptions,
} from "@/lib/hq-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const password = typeof body?.password === "string" ? body.password : "";

    if (!process.env.HQ_ADMIN_PASSWORD || !process.env.HQ_API_SECRET) {
      return NextResponse.json(
        {
          ok: false,
          error: "Sunucu HQ güvenlik değişkenleri (HQ_ADMIN_PASSWORD / HQ_API_SECRET) yapılandırılmamış.",
        },
        { status: 500 },
      );
    }

    if (!verifyHqAdminPassword(password)) {
      return NextResponse.json(
        { ok: false, error: "Yönetici şifresi hatalı." },
        { status: 401 },
      );
    }

    const token = createHqSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(HQ_COOKIE_NAME, token, getHqCookieOptions());
    return res;
  } catch (err: any) {
    console.error("[POST /api/hq/auth] Hata:", err);
    return NextResponse.json(
      { ok: false, error: "Giriş işlemi sırasında sunucu hatası oluştu." },
      { status: 500 },
    );
  }
}

