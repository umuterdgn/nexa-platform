import crypto from "crypto";
import { cookies } from "next/headers";

export const HQ_COOKIE_NAME = "hq_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 gün

function getSigningSecret(): string {
  const secret = process.env.HQ_API_SECRET;
  if (!secret) {
    throw new Error("HQ_API_SECRET ortam değişkeni tanımlı değil.");
  }
  return secret;
}

/**
 * Yönetici şifresini crypto.timingSafeEqual ile sabit zamanlı olarak doğrular.
 * Farklı uzunluktaki girdilerde de güvenli olması için her iki değeri SHA-256 özetine çevirir.
 */
export function verifyHqAdminPassword(inputPassword: string): boolean {
  const expectedPassword = process.env.HQ_ADMIN_PASSWORD;
  if (!expectedPassword || !inputPassword) {
    return false;
  }

  const inputDigest = crypto.createHash("sha256").update(inputPassword, "utf8").digest();
  const expectedDigest = crypto.createHash("sha256").update(expectedPassword, "utf8").digest();

  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

/**
 * HQ_API_SECRET ile HMAC-SHA256 imzalı 7 günlük oturum çerezi değeri üretir.
 */
export function createHqSessionToken(): string {
  const secret = getSigningSecret();
  const now = Date.now();
  const payload = {
    sub: "nexa-hq-admin",
    iat: now,
    exp: now + SESSION_TTL_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload, "utf8")
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

/**
 * İmzalı HQ oturum token'ını sabit zamanlı imza doğrulaması ve süre kontrolü ile doğrular.
 */
export function verifyHqSessionToken(token?: string | null): boolean {
  if (!token) return false;
  const secret = process.env.HQ_API_SECRET;
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return false;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload, "utf8")
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    if (!decoded || typeof decoded.exp !== "number") return false;
    return decoded.exp > Date.now();
  } catch {
    return false;
  }
}

/**
 * Server Components ve Route Handlers için ortak oturum doğrulama yardımcısı.
 */
export async function verifyHqSession(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(HQ_COOKIE_NAME)?.value;
    return verifyHqSessionToken(token);
  } catch {
    return false;
  }
}

export function getHqCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

/**
 * Sunucu tarafı VPS HQ API istemcisi (cache: "no-store", Bearer token korumalı).
 */
export async function hqVpsFetch<T = any>(
  endpointPath: string,
  init?: RequestInit,
): Promise<T> {
  const baseUrl = (process.env.HQ_API_URL || "").replace(/\/+$/, "");
  const secret = process.env.HQ_API_SECRET || "";

  if (!baseUrl) {
    throw new Error("HQ_API_URL ortam değişkeni tanımlı değil.");
  }
  if (!secret) {
    throw new Error("HQ_API_SECRET ortam değişkeni tanımlı değil.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55000);

  try {
    const res = await fetch(`${baseUrl}${endpointPath}`, {
      ...init,
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
        ...(init?.headers || {}),
      },
    });

    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = { raw: text };
    }

    if (!res.ok) {
      const reason = parsed?.error || parsed?.message || `HTTP ${res.status}`;
      throw new Error(`${endpointPath} hatası: ${reason}`);
    }

    return parsed as T;
  } finally {
    clearTimeout(timeout);
  }
}

