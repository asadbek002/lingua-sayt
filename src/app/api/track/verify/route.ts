import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/utils/rateLimit";
import { normalizeUzPhone } from "@/lib/utils/phone";
import { MAX_ATTEMPTS, applicationIdsByPhone, asLang, codeMatches } from "@/lib/track/orders";

const MSG = {
  ru: { wrong: "Неверный код", expired: "Код устарел. Запросите новый.", limit: "Слишком много попыток. Попробуйте позже." },
  uz: { wrong: "Kod noto'g'ri", expired: "Kod eskirgan. Yangisini so'rang.", limit: "Urinishlar juda ko'p. Keyinroq urinib ko'ring." },
  en: { wrong: "Wrong code", expired: "The code has expired. Ask for a new one.", limit: "Too many attempts. Please try later." },
};

/** Checks the SMS code and returns the client's orders with their payment links. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  const body = await req.json().catch(() => ({}));
  const m = MSG[asLang(body.lang)];

  if (!checkRateLimit(`track-verify:${ip}`, 10, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ success: false, message: m.limit }, { status: 429 });
  }
  const phone = typeof body.phone === "string" ? normalizeUzPhone(body.phone) : null;
  const code = typeof body.code === "string" ? body.code.replace(/\D/g, "") : "";
  if (!phone || code.length !== 6) return NextResponse.json({ success: false, message: m.wrong }, { status: 400 });

  const row = await prisma.phoneCode.findFirst({
    where: { phone, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!row || row.attempts >= MAX_ATTEMPTS) {
    return NextResponse.json({ success: false, message: m.expired }, { status: 400 });
  }
  if (!codeMatches(phone, code, row.codeHash)) {
    await prisma.phoneCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    return NextResponse.json({ success: false, message: m.wrong }, { status: 400 });
  }
  await prisma.phoneCode.deleteMany({ where: { phone } });

  const ids = await applicationIdsByPhone(phone);
  const applications = await prisma.application.findMany({
    where: { id: { in: ids } },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      createdAt: true,
      serviceType: true,
      status: true,
      city: true,
      invoices: {
        orderBy: { createdAt: "desc" },
        select: { number: true, amount: true, status: true, description: true, token: true },
      },
    },
  });

  return NextResponse.json({
    success: true,
    orders: applications.map((a) => ({
      createdAt: a.createdAt.toISOString(),
      service: a.serviceType,
      status: a.status,
      city: a.city,
      invoices: a.invoices
        .filter((i) => i.status !== "CANCELLED")
        .map((i) => ({
          number: i.number,
          amount: i.amount,
          status: i.status,
          description: i.description,
          payPath: `/pay/${i.token}`,
        })),
    })),
  });
}
