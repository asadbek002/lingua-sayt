import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/utils/rateLimit";
import { maskPhone, normalizeUzPhone } from "@/lib/utils/phone";
import { isEskizConfigured, sendSms } from "@/lib/services/eskizService";
import {
  CODE_TTL_MS,
  MAX_CODES_PER_HOUR,
  RESEND_AFTER_MS,
  applicationIdsByPhone,
  asLang,
  codeSmsText,
  hashCode,
} from "@/lib/track/orders";

const MSG = {
  ru: {
    phone: "Введите номер телефона, указанный в заказе",
    wait: "Код уже отправлен. Новый можно запросить через минуту.",
    limit: "Слишком много попыток. Попробуйте через час.",
    off: "Проверка по SMS временно недоступна. Позвоните нам.",
    failed: "Не удалось отправить SMS. Попробуйте позже или позвоните нам.",
  },
  uz: {
    phone: "Buyurtmada ko'rsatilgan telefon raqamini kiriting",
    wait: "Kod yuborildi. Yangisini bir daqiqadan keyin so'rash mumkin.",
    limit: "Urinishlar juda ko'p. Bir soatdan keyin urinib ko'ring.",
    off: "SMS orqali tekshirish vaqtincha ishlamayapti. Bizga qo'ng'iroq qiling.",
    failed: "SMS yuborib bo'lmadi. Keyinroq urinib ko'ring yoki bizga qo'ng'iroq qiling.",
  },
  en: {
    phone: "Enter the phone number you gave in the order",
    wait: "A code has been sent. You can ask for a new one in a minute.",
    limit: "Too many attempts. Please try again in an hour.",
    off: "SMS check is temporarily unavailable. Please call us.",
    failed: "Could not send the SMS. Please try later or call us.",
  },
};

/** Sends a one-time code to the phone, if any order was placed with it. The answer never tells whether one was. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  const body = await req.json().catch(() => ({}));
  const m = MSG[asLang(body.lang)];

  if (!isEskizConfigured()) return NextResponse.json({ success: false, message: m.off }, { status: 503 });
  if (!checkRateLimit(`track-code:${ip}`, 5, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ success: false, message: m.limit }, { status: 429 });
  }
  const phone = typeof body.phone === "string" ? normalizeUzPhone(body.phone) : null;
  if (!phone) return NextResponse.json({ success: false, message: m.phone, field: "phone" }, { status: 400 });

  const now = Date.now();
  const recent = await prisma.phoneCode.findMany({
    where: { phone, createdAt: { gt: new Date(now - 60 * 60 * 1000) } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (recent[0] && now - recent[0].createdAt.getTime() < RESEND_AFTER_MS) {
    return NextResponse.json({ success: false, message: m.wait }, { status: 429 });
  }
  if (recent.length >= MAX_CODES_PER_HOUR) return NextResponse.json({ success: false, message: m.limit }, { status: 429 });

  const ok = NextResponse.json({ success: true, phone: maskPhone(phone), resendAfter: RESEND_AFTER_MS / 1000 });
  // No orders on this number: answer the same way, but send nothing (no SMS spent, nothing revealed)
  if ((await applicationIdsByPhone(phone)).length === 0) return ok;

  const code = String(randomInt(100000, 1000000));
  const row = await prisma.phoneCode.create({
    data: { phone, codeHash: hashCode(phone, code), expiresAt: new Date(now + CODE_TTL_MS) },
  });
  try {
    await sendSms(phone, codeSmsText(code));
  } catch (err) {
    console.error("[API/track/code] SMS error:", err);
    await prisma.phoneCode.delete({ where: { id: row.id } }).catch(() => {});
    return NextResponse.json({ success: false, message: m.failed }, { status: 502 });
  }
  return ok;
}
