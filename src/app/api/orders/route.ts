import { NextRequest, NextResponse, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderSchema } from "@/lib/validations/orderSchema";
import { orderableItems, parsePrice } from "@/data/priceList";
import { sendAllNotifications } from "@/lib/services/notificationService";
import { storeUploadedFile } from "@/lib/utils/uploadedFile";
import { checkRateLimit } from "@/lib/utils/rateLimit";
import { sanitizeText } from "@/lib/utils/sanitize";
import { formatSum, newInvoiceToken } from "@/lib/payments/invoices";

const MSG = {
  ru: { rate: "Слишком много запросов. Попробуйте позже.", invalid: "Проверьте заполнение полей", file: "Загрузите скан или фото документа", error: "Произошла ошибка. Попробуйте ещё раз." },
  uz: { rate: "So'rovlar juda ko'p. Birozdan keyin urinib ko'ring.", invalid: "Maydonlarni tekshiring", file: "Hujjatning skaneri yoki rasmini yuklang", error: "Xatolik yuz berdi. Qayta urinib ko'ring." },
  en: { rate: "Too many requests. Please try again later.", invalid: "Please check the form fields", file: "Upload a scan or photo of the document", error: "Something went wrong. Please try again." },
};

/** Creates an application with its invoice at the price-list price; the client is sent on to /pay/<token>. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  let lang: keyof typeof MSG = "ru";

  try {
    const formData = await req.formData();
    const rawLang = formData.get("lang");
    if (rawLang === "uz" || rawLang === "en") lang = rawLang;

    if (!checkRateLimit(`order:${ip}`).allowed) {
      return NextResponse.json({ success: false, message: MSG[lang].rate }, { status: 429 });
    }

    const field = (k: string) => {
      const v = formData.get(k);
      return typeof v === "string" && v.trim() ? v : undefined;
    };
    const parsed = orderSchema.safeParse({
      itemId: field("itemId"),
      quantity: field("quantity"),
      fullName: field("fullName"),
      phone: field("phone"),
      city: field("city"),
      telegram: field("telegram"),
      comment: field("comment"),
      lang,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: MSG[lang].invalid, fields: Object.keys(parsed.error.flatten().fieldErrors) },
        { status: 400 }
      );
    }
    const data = parsed.data;

    // The price always comes from the server's price list, never from the client
    const item = orderableItems.find((i) => i.id === data.itemId)!;
    const amount = parsePrice(item.regularPrice)! * data.quantity;

    const stored = await storeUploadedFile(formData);
    if (!stored) return NextResponse.json({ success: false, message: MSG[lang].file, fields: ["file"] }, { status: 400 });
    if ("error" in stored) return NextResponse.json({ success: false, message: stored.error, fields: ["file"] }, { status: 400 });

    const telegram = data.telegram ? sanitizeText(data.telegram) : null;
    const userComment = data.comment ? sanitizeText(data.comment) : "";

    const { application, invoice } = await prisma.$transaction(async (db) => {
      const invoice = await db.invoice.create({
        data: {
          amount,
          description: `${item.title[lang]}${data.quantity > 1 ? ` × ${data.quantity}` : ""}`,
          token: newInvoiceToken(),
          application: {
            create: {
              fullName: sanitizeText(data.fullName),
              phone: sanitizeText(data.phone),
              city: data.city,
              preferredMessenger: telegram ? "Telegram" : "Звонок",
              messengerContact: telegram,
              serviceType: item.title.ru,
              urgency: "Не срочно",
              comment: "",
              fileUrl: stored.fileUrl,
              fileName: stored.fileName,
              fileType: stored.fileType,
              fileSize: stored.fileSize,
              source: "ONLINE_ORDER",
            },
          },
        },
        include: { application: true },
      });
      const comment =
        `🛒 Онлайн-заказ: ${item.title.ru} × ${data.quantity}, к оплате ${formatSum(amount)} (счёт №${invoice.number}, ждёт оплаты)` +
        (userComment ? `\n${userComment}` : "");
      const application = await db.application.update({ where: { id: invoice.applicationId }, data: { comment } });
      return { application, invoice };
    });

    after(() =>
      sendAllNotifications(application, stored.buffer).catch((err) => {
        console.error("[API/orders] Notification error:", err);
      })
    );

    return NextResponse.json({ success: true, payPath: `/pay/${invoice.token}?lang=${lang}` });
  } catch (err) {
    console.error("[API/orders] Error:", err);
    return NextResponse.json({ success: false, message: MSG[lang].error }, { status: 500 });
  }
}
