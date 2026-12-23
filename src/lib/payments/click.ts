import { createHash, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { markInvoicePaid, notifyPayment, toTiyin } from "./invoices";

// Click SHOP API: https://docs.click.uz/click-api-request/
// Click posts application/x-www-form-urlencoded to the Prepare URL (action=0), then to the Complete URL (action=1);
// both point at /api/payments/click. merchant_trans_id is Invoice.number.

const ERR = {
  ok: [0, "Success"],
  sign: [-1, "SIGN CHECK FAILED!"],
  amount: [-2, "Incorrect parameter amount"],
  action: [-3, "Action not found"],
  alreadyPaid: [-4, "Already paid"],
  orderNotFound: [-5, "User does not exist"],
  txNotFound: [-6, "Transaction does not exist"],
  update: [-7, "Failed to update user"],
  request: [-8, "Error in request from click"],
  cancelled: [-9, "Transaction cancelled"],
} as const;

type Err = (typeof ERR)[keyof typeof ERR];

const md5 = (s: string) => createHash("md5").update(s).digest("hex");

function signMatches(given: string, expected: string): boolean {
  const a = Buffer.from(given.toLowerCase());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function handleClickRequest(form: URLSearchParams): Promise<Record<string, string | number>> {
  const get = (k: string) => form.get(k) ?? "";
  const clickTransId = get("click_trans_id");
  const merchantTransId = get("merchant_trans_id");
  const action = get("action");

  const reply = ([error, note]: Err, extra: Record<string, string | number> = {}) => ({
    click_trans_id: clickTransId,
    merchant_trans_id: merchantTransId,
    ...extra,
    error,
    error_note: note,
  });

  const secret = process.env.CLICK_SECRET_KEY;
  const serviceId = process.env.CLICK_SERVICE_ID;
  if (!secret || !serviceId) {
    console.error("[click] CLICK_SECRET_KEY / CLICK_SERVICE_ID are not set");
    return reply(ERR.request);
  }

  const required = ["click_trans_id", "service_id", "merchant_trans_id", "amount", "action", "sign_time", "sign_string"];
  if (action === "1") required.push("merchant_prepare_id");
  if (required.some((k) => !form.get(k))) return reply(ERR.request);
  if (action !== "0" && action !== "1") return reply(ERR.action);

  const prepareId = action === "1" ? get("merchant_prepare_id") : "";
  const expectedSign = md5(
    clickTransId + get("service_id") + secret + merchantTransId + prepareId + get("amount") + action + get("sign_time")
  );
  if (!signMatches(get("sign_string"), expectedSign)) return reply(ERR.sign);
  if (get("service_id") !== serviceId) return reply(ERR.request);

  const number = Number(merchantTransId);
  const invoice =
    Number.isInteger(number) && number > 0 && number <= 2_147_483_647
      ? await prisma.invoice.findUnique({ where: { number } })
      : null;
  if (!invoice) return reply(ERR.orderNotFound);

  const amount = Number(get("amount"));
  if (!Number.isFinite(amount) || Math.abs(amount - invoice.amount) >= 0.01) return reply(ERR.amount);

  try {
    if (action === "0") return await prepare(invoice, clickTransId, amount, reply);
    return await complete(invoice, clickTransId, Number(prepareId), Number(get("error")), reply);
  } catch (err) {
    console.error("[click] error:", err);
    return reply(ERR.update);
  }
}

type Reply = (e: Err, extra?: Record<string, string | number>) => Record<string, string | number>;
type InvoiceRow = { id: string; status: string; amount: number };

async function prepare(invoice: InvoiceRow, clickTransId: string, amount: number, reply: Reply) {
  if (invoice.status === "PAID") return reply(ERR.alreadyPaid);
  if (invoice.status !== "PENDING") return reply(ERR.cancelled);

  // Click may repeat a prepare: answer it with the transaction already stored
  const tx = await prisma.paymentTransaction.upsert({
    where: { provider_externalId: { provider: "CLICK", externalId: clickTransId } },
    update: {},
    create: {
      provider: "CLICK",
      externalId: clickTransId,
      invoiceId: invoice.id,
      amount: toTiyin(amount),
      state: 1,
      createTime: BigInt(Date.now()),
    },
  });
  if (tx.invoiceId !== invoice.id) return reply(ERR.txNotFound);
  if (tx.state === -1) return reply(ERR.cancelled);
  return reply(ERR.ok, { merchant_prepare_id: tx.seq });
}

async function complete(invoice: InvoiceRow, clickTransId: string, prepareId: number, clickError: number, reply: Reply) {
  const tx = await prisma.paymentTransaction.findUnique({
    where: { provider_externalId: { provider: "CLICK", externalId: clickTransId } },
  });
  if (!tx || tx.seq !== prepareId || tx.invoiceId !== invoice.id) return reply(ERR.txNotFound);
  if (tx.state === 2) return reply(ERR.alreadyPaid, { merchant_confirm_id: tx.seq });
  if (tx.state < 0) return reply(ERR.cancelled);

  // A negative `error` means the payment failed on Click's side
  if (clickError < 0) {
    await prisma.paymentTransaction.update({
      where: { id: tx.id },
      data: { state: -1, reason: clickError, cancelTime: BigInt(Date.now()) },
    });
    return reply(ERR.cancelled);
  }

  const done = await prisma.$transaction(async (db) => {
    if (!(await markInvoicePaid(db, invoice.id, "CLICK"))) return false;
    await db.paymentTransaction.update({ where: { id: tx.id }, data: { state: 2, performTime: BigInt(Date.now()) } });
    return true;
  });
  if (!done) {
    // Paid meanwhile through another transaction, or cancelled by the admin: Click returns this money
    await prisma.paymentTransaction.update({
      where: { id: tx.id },
      data: { state: -1, cancelTime: BigInt(Date.now()) },
    });
    const current = await prisma.invoice.findUnique({ where: { id: invoice.id }, select: { status: true } });
    return reply(current?.status === "PAID" ? ERR.alreadyPaid : ERR.cancelled);
  }
  await notifyPayment(invoice.id, "paid");
  return reply(ERR.ok, { merchant_confirm_id: tx.seq });
}
