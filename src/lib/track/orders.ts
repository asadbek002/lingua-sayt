import { createHash, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

export const CODE_TTL_MS = 5 * 60 * 1000;
export const RESEND_AFTER_MS = 60 * 1000;
export const MAX_CODES_PER_HOUR = 5;
export const MAX_ATTEMPTS = 5;

export type Lang = "ru" | "uz" | "en";
export const asLang = (v: unknown): Lang => (v === "uz" || v === "en" ? v : "ru");

export const hashCode = (phone: string, code: string) => createHash("sha256").update(`${phone}:${code}`).digest("hex");

export function codeMatches(phone: string, code: string, hash: string): boolean {
  const a = Buffer.from(hashCode(phone, code));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Applications whose phone, however it was typed, ends with the same 9 digits as `phone` (998XXXXXXXXX). */
export async function applicationIdsByPhone(phone: string): Promise<string[]> {
  const local = phone.slice(-9);
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Application" WHERE right(regexp_replace(phone, '[^0-9]', '', 'g'), 9) = ${local}`;
  return rows.map((r) => r.id);
}

/** The SMS text; ESKIZ_CODE_TEXT must match the template approved in the Eskiz cabinet ({code} is the code). */
export function codeSmsText(code: string): string {
  const template =
    process.env.ESKIZ_CODE_TEXT || "Lingua Translation: buyurtmalaringizni ko'rish uchun kod: {code}. Kodni hech kimga bermang.";
  return template.replace("{code}", code);
}
