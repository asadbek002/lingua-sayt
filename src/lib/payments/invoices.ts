import { randomBytes } from "crypto";
import { after } from "next/server";
import type { Invoice, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendTelegramText } from "@/lib/services/telegramService";
import { sendClientSms } from "@/lib/services/clientSms";
import { SITE_URL } from "@/i18n/routes";

export type PaymentProvider = "PAYME" | "CLICK";

/** Payme and Click amounts: Payme counts tiyin (1 so'm = 100 tiyin), Click counts so'm. */
export const toTiyin = (sum: number) => Math.round(sum * 100);

export function newInvoiceToken(): string {
  return randomBytes(18).toString("base64url");
}

export function invoicePayUrl(invoice: Pick<Invoice, "token">): string {
  return `${SITE_URL}/pay/${invoice.token}`;
}

export function paymeCheckoutUrl(invoice: Pick<Invoice, "number" | "amount" | "token">, lang = "ru"): string | null {
  const merchantId = process.env.PAYME_MERCHANT_ID;
  if (!merchantId) return null;
  const base = process.env.PAYME_CHECKOUT_URL || "https://checkout.paycom.uz";
  const params = [
    `m=${merchantId}`,
    `ac.order_id=${invoice.number}`,
    `a=${toTiyin(invoice.amount)}`,
    `l=${lang === "en" ? "en" : lang === "uz" ? "uz" : "ru"}`,
    `c=${invoicePayUrl(invoice)}`,
  ].join(";");
  return `${base}/${Buffer.from(params).toString("base64")}`;
}

export function clickCheckoutUrl(invoice: Pick<Invoice, "number" | "amount" | "token">): string | null {
  const serviceId = process.env.CLICK_SERVICE_ID;
  const merchantId = process.env.CLICK_MERCHANT_ID;
  if (!serviceId || !merchantId) return null;
  const params = new URLSearchParams({
    service_id: serviceId,
    merchant_id: merchantId,
    amount: invoice.amount.toFixed(2),
    transaction_param: String(invoice.number),
    return_url: invoicePayUrl(invoice),
  });
  return `https://my.click.uz/services/pay?${params}`;
}

export function formatSum(amount: number): string {
  return `${amount.toLocaleString("ru-RU").replace(/\u00a0/g, " ")} сум`;
}

/** Marks the invoice paid inside a payment transaction's DB transaction. Returns false if it was not pending. */
export async function markInvoicePaid(
  tx: Prisma.TransactionClient,
  invoiceId: string,
  provider: PaymentProvider
): Promise<boolean> {
  const { count } = await tx.invoice.updateMany({
    where: { id: invoiceId, status: "PENDING" },
    data: { status: "PAID", paidVia: provider, paidAt: new Date() },
  });
  return count === 1;
}

/**
 * Tells the admin chats about a payment event once the response has been sent, so a slow Telegram
 * never delays Payme's or Click's answer; never throws.
 */
export function notifyPayment(invoiceId: string, event: "paid" | "refunded"): void {
  after(() => sendPaymentNotice(invoiceId, event));
}

async function sendPaymentNotice(invoiceId: string, event: "paid" | "refunded"): Promise<void> {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { application: true },
    });
    if (!invoice) return;
    const app = invoice.application;
    const title = event === "paid" ? "💳 Оплата получена" : "↩️ Платёж отменён (возврат)";
    await sendTelegramText(
      `${title}\n\n` +
        `🧾 Счёт №${invoice.number}: ${formatSum(invoice.amount)}\n` +
        `🏦 Через: ${invoice.paidVia ?? "—"}\n` +
        `👤 ${app.fullName}, ${app.phone}\n` +
        `📄 ${app.serviceType}\n` +
        `🆔 Заявка: ${app.id}`
    );
    if (event === "paid") {
      await sendClientSms(app.phone, "paid", {
        number: invoice.number,
        amount: invoice.amount,
        link: invoicePayUrl(invoice),
      });
    }
  } catch (err) {
    console.error("[payments] notify error:", err);
  }
}
