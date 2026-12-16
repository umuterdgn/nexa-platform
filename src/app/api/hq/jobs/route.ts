import { NextResponse } from "next/server";
import { verifyHqSession, hqVpsFetch } from "@/lib/hq-auth";
import type { HqJobType } from "@/types/hq";

export const dynamic = "force-dynamic";

const ALLOWED_JOB_TYPES: HqJobType[] = [
  "sync_github",
  "scan_repo",
  "audit_repo",
  "develop",
];

export async function POST(req: Request) {
  const isAuthenticated = await verifyHqSession();
  if (!isAuthenticated) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz erişim." },
      { status: 401 },
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const job_type = body?.job_type as HqJobType;

    if (!ALLOWED_JOB_TYPES.includes(job_type)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Geçersiz iş türü. İzin verilenler: sync_github, scan_repo, audit_repo, develop.",
        },
        { status: 400 },
      );
    }

    const payload: Record<string, string> = { job_type };
    if (typeof body?.repo_full_name === "string" && body.repo_full_name.trim()) {
      payload.repo_full_name = body.repo_full_name.trim();
    }
    if (typeof body?.title === "string" && body.title.trim()) {
      payload.title = body.title.trim();
    }
    if (typeof body?.instructions === "string" && body.instructions.trim()) {
      payload.instructions = body.instructions.trim();
    }

    if ((job_type === "scan_repo" || job_type === "audit_repo" || job_type === "develop") && !payload.repo_full_name) {
      return NextResponse.json(
        { ok: false, error: "Bu iş türü için hedef repo (repo_full_name) zorunludur." },
        { status: 400 },
      );
    }

    if (job_type === "develop" && !payload.title && !payload.instructions) {
      return NextResponse.json(
        { ok: false, error: "Otonom geliştirme işi için başlık veya talimat girilmelidir." },
        { status: 400 },
      );
    }

    const data = await hqVpsFetch("/hq/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error("[POST /api/hq/jobs] Hata:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "İş kuyruğa eklenemedi." },
      { status: 502 },
    );
  }
}

