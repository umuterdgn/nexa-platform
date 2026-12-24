import crypto from "crypto";

export function createPaytrToken(
  hashStr: string,
  merchantKey: string,
  merchantSalt: string,
): string {
  return crypto
    .createHmac("sha256", merchantKey)
    .update(hashStr + merchantSalt)
    .digest("base64");
}

export function buildUserBasket(title: string, priceTl: number): string {
  const basket = [[title, priceTl.toFixed(2), 1]];
  return Buffer.from(JSON.stringify(basket)).toString("base64");
}

/**
 * PayTR merchant_oid strictly requires alphanumeric characters only ([a-zA-Z0-9]+).
 * Hyphens or underscores cause PayTR /get-token rejection.
 */
export function makePaytrMerchantOid(prefix = "NXA"): string {
  const year = new Date().getFullYear();
  const rnd = Math.floor(100000 + Math.random() * 900000);
  const ts = String(Date.now()).slice(-6);
  return `${prefix}${year}${ts}${rnd}`;
}

/**
 * PayTR rejects IPv6 (::1) or whitespace in user_ip. Always return a clean IPv4 address.
 */
export function sanitizePaytrIp(headers: Headers): string {
  const raw =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "";
  const cleaned = raw.replace(/^::ffff:/i, "");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(cleaned) && cleaned !== "0.0.0.0") {
    return cleaned;
  }
  return "85.105.0.1";
}

export function getPaytrConfig() {
  const merchantId = (process.env.PAYTR_MERCHANT_ID || "").trim();
  const merchantKey = (process.env.PAYTR_MERCHANT_KEY || "").trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT || "").trim();
  const testMode = (process.env.PAYTR_TEST_MODE ?? "0").trim() === "1" ? "1" : "0";

  const isConfigured =
    Boolean(merchantId && merchantKey && merchantSalt) &&
    merchantId !== "TEST_MERCHANT_ID" &&
    merchantKey !== "TEST_MERCHANT_KEY" &&
    merchantSalt !== "TEST_MERCHANT_SALT";

  return {
    merchantId,
    merchantKey,
    merchantSalt,
    testMode,
    isConfigured,
  };
}
