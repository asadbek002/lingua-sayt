import { createHash, timingSafeEqual } from "crypto";
import { Prisma, type PaymentTransaction } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { markInvoicePaid, notifyPayment, toTiyin } from "./invoices";

// Payme Merchant API (JSON-RPC 2.0): https://developer.help.paycom.uz/metody-merchant-api/
// Payme calls POST /api/payments/payme with `Authorization: Basic base64("Paycom:<key>")`.
// The cashbox's account field must be named `order_id`; its value is Invoice.number.

const TIMEOUT_MS = 12 * 60 * 60 * 1000; // a created transaction not performed within 12 h is cancelled
const REASON_TIMEOUT = 4;

type Msg = { ru: string; uz: string; en: string };

class PaymeError extends Error {
  constructor(public code: number, public msg: Msg, public data?: string) {
    super(msg.en);
  }
}

const E = {
  auth: () => new PaymeError(-32504, { ru: "Недостаточно привилегий", uz: "Ruxsat yo'q", en: "Insufficient privileges" }),
  parse: () => new PaymeError(-32700, { ru: "Ошибка разбора JSON", uz: "JSON xatosi", en: "Parse error" }),
  method: (m: string) => new PaymeError(-32601, { ru: "Метод не найден", uz: "Metod topilmadi", en: "Method not found" }, m),
  request: () => new PaymeError(-32600, { ru: "Неверный запрос", uz: "Noto'g'ri so'rov", en: "Invalid request" }),
  amount: () => new PaymeError(-31001, { ru: "Неверная сумма", uz: "Noto'g'ri summa", en: "Incorrect amount" }),
  orderNotFound: () =>
    new PaymeError(-31050, { ru: "Счёт не найден", uz: "Hisob topilmadi", en: "Order not found" }, "order_id"),
  orderUnavailable: () =>
    new PaymeError(-31051, { ru: "Счёт уже оплачен или отменён", uz: "Hisob to'langan yoki bekor qilingan", en: "Order is already paid or cancelled" }, "order_id"),
  // An order held by another open Payme transaction ("payment in progress" in the sandbox): -31050…-31099
  orderBusy: () =>
    new PaymeError(-31052, { ru: "Счёт ожидает оплаты другой транзакцией", uz: "Hisob boshqa tranzaksiya bilan to'lanmoqda", en: "Order is awaiting another transaction" }, "order_id"),
  orderCompleted: () =>
    new PaymeError(-31007, { ru: "Заказ выполнен, отмена невозможна", uz: "Buyurtma bajarilgan, bekor qilib bo'lmaydi", en: "Order is completed and cannot be cancelled" }),
  txNotFound: () => new PaymeError(-31003, { ru: "Транзакция не найдена", uz: "Tranzaksiya topilmadi", en: "Transaction not found" }),
  cannotPerform: () =>
    new PaymeError(-31008, { ru: "Невозможно выполнить операцию", uz: "Amalni bajarib bo'lmaydi", en: "Unable to perform operation" }),
  system: () => new PaymeError(-32400, { ru: "Системная ошибка", uz: "Tizim xatosi", en: "System error" }),
};

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/**
 * The cashbox key: the one Payme set through ChangePassword, as long as .env still holds the key it replaced;
 * otherwise PAYME_KEY from .env (so putting a new key in .env always takes effect).
 */
async function currentKey(): Promise<string | null> {
  const envKey = process.env.PAYME_KEY;
  if (!envKey) return null;
  const stored = await prisma.paymentKey.findUnique({ where: { provider: "PAYME" } });
  return stored && stored.basedOn === sha256(envKey) ? stored.value : envKey;
}

async function authorized(header: string | null): Promise<boolean> {
  const key = await currentKey();
  if (!key || !header?.startsWith("Basic ")) return false;
  const expected = Buffer.from(`Paycom:${key}`);
  const given = Buffer.from(Buffer.from(header.slice(6), "base64").toString());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

type Params = {
  id?: string;
  time?: number;
  amount?: number;
  reason?: number;
  from?: number;
  to?: number;
  password?: string;
  account?: { order_id?: string | number };
};

async function findInvoice(params: Params) {
  const raw = params.account?.order_id;
  const number = Number(raw);
  if (raw === undefined || raw === "" || !Number.isInteger(number) || number <= 0 || number > 2_147_483_647) {
    throw E.orderNotFound();
  }
  const invoice = await prisma.invoice.findUnique({ where: { number } });
  if (!invoice) throw E.orderNotFound();
  return invoice;
}

/** Shared checks of CheckPerformTransaction and CreateTransaction. */
async function checkPerform(params: Params) {
  const invoice = await findInvoice(params);
  if (invoice.status !== "PENDING") throw E.orderUnavailable();
  if (typeof params.amount !== "number" || params.amount !== toTiyin(invoice.amount)) throw E.amount();
  return invoice;
}

/** Receipt lines for Payme's fiscalization; returned only when the IKPU code and package code are configured. */
function fiscalDetail(invoice: { amount: number; description: string | null; number: number }) {
  const code = process.env.PAYME_IKPU_CODE;
  const packageCode = process.env.PAYME_PACKAGE_CODE;
  if (!code || !packageCode) return undefined;
  return {
    receipt_type: 0,
    items: [
      {
        title: (invoice.description || `Услуги перевода, счёт №${invoice.number}`).slice(0, 128),
        price: toTiyin(invoice.amount),
        count: 1,
        code,
        package_code: packageCode,
        vat_percent: Number(process.env.PAYME_VAT_PERCENT || 0),
      },
    ],
  };
}

const n = (v: bigint | null | undefined) => (v == null ? 0 : Number(v));

async function cancelForTimeout(tx: PaymentTransaction): Promise<PaymentTransaction> {
  return prisma.paymentTransaction.update({
    where: { id: tx.id },
    data: { state: -1, reason: REASON_TIMEOUT, cancelTime: BigInt(Date.now()) },
  });
}

async function findTx(id: unknown): Promise<PaymentTransaction> {
  if (typeof id !== "string" || !id) throw E.txNotFound();
  const tx = await prisma.paymentTransaction.findUnique({
    where: { provider_externalId: { provider: "PAYME", externalId: id } },
  });
  if (!tx) throw E.txNotFound();
  return tx;
}

const isExpired = (tx: PaymentTransaction) => Date.now() - Number(tx.createTime) > TIMEOUT_MS;

async function checkPerformTransaction(params: Params) {
  const invoice = await checkPerform(params);
  const active = await prisma.paymentTransaction.findFirst({
    where: { invoiceId: invoice.id, provider: "PAYME", state: 1 },
  });
  if (active) {
    if (!isExpired(active)) throw E.orderBusy();
    await cancelForTimeout(active);
  }
  const detail = fiscalDetail(invoice);
  return { allow: true, ...(detail ? { detail } : {}) };
}

async function createTransaction(params: Params) {
  if (typeof params.id !== "string" || !params.id || typeof params.time !== "number") throw E.request();

  const existing = await prisma.paymentTransaction.findUnique({
    where: { provider_externalId: { provider: "PAYME", externalId: params.id } },
  });
  if (existing) {
    if (existing.state !== 1) throw E.cannotPerform();
    if (isExpired(existing)) {
      await cancelForTimeout(existing);
      throw E.cannotPerform();
    }
    return { create_time: n(existing.createTime), transaction: existing.id, state: existing.state };
  }

  const invoice = await checkPerform(params);
  const created = await prisma.$transaction(
    async (db) => {
      // Payme allows one open transaction per order. An unfinished Click prepare does not lock the invoice:
      // whichever payment completes first wins, and the other is refused because the invoice is no longer pending.
      const active = await db.paymentTransaction.findFirst({
        where: { invoiceId: invoice.id, provider: "PAYME", state: 1 },
      });
      if (active) {
        if (isExpired(active)) {
          await db.paymentTransaction.update({
            where: { id: active.id },
            data: { state: -1, reason: REASON_TIMEOUT, cancelTime: BigInt(Date.now()) },
          });
        } else {
          throw E.orderBusy();
        }
      }
      return db.paymentTransaction.create({
        data: {
          provider: "PAYME",
          externalId: params.id!,
          invoiceId: invoice.id,
          amount: params.amount!,
          state: 1,
          providerTime: BigInt(params.time!),
          createTime: BigInt(Date.now()),
        },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
  return { create_time: n(created.createTime), transaction: created.id, state: created.state };
}

async function performTransaction(params: Params) {
  const tx = await findTx(params.id);
  if (tx.state === 2) return { transaction: tx.id, perform_time: n(tx.performTime), state: 2 };
  if (tx.state !== 1) throw E.cannotPerform();
  if (isExpired(tx)) {
    await cancelForTimeout(tx);
    throw E.cannotPerform();
  }

  const performed = await prisma.$transaction(async (db) => {
    const paid = await markInvoicePaid(db, tx.invoiceId, "PAYME");
    if (!paid) throw E.cannotPerform();
    return db.paymentTransaction.update({
      where: { id: tx.id },
      data: { state: 2, performTime: BigInt(Date.now()) },
    });
  });
  notifyPayment(tx.invoiceId, "paid");
  return { transaction: performed.id, perform_time: n(performed.performTime), state: 2 };
}

async function cancelTransaction(params: Params) {
  const tx = await findTx(params.id);
  const reason = typeof params.reason === "number" ? params.reason : null;

  if (tx.state === 1) {
    const cancelled = await prisma.paymentTransaction.update({
      where: { id: tx.id },
      data: { state: -1, reason, cancelTime: BigInt(Date.now()) },
    });
    return { transaction: cancelled.id, cancel_time: n(cancelled.cancelTime), state: -1 };
  }
  if (tx.state === 2) {
    // A translation already handed over to the client cannot be refunded through Payme
    const invoice = await prisma.invoice.findUnique({
      where: { id: tx.invoiceId },
      select: { application: { select: { status: true } } },
    });
    if (invoice?.application.status === "COMPLETED") throw E.orderCompleted();

    // Payme returned the money to the client: the invoice is no longer paid
    const cancelled = await prisma.$transaction(async (db) => {
      await db.invoice.update({ where: { id: tx.invoiceId }, data: { status: "REFUNDED" } });
      return db.paymentTransaction.update({
        where: { id: tx.id },
        data: { state: -2, reason, cancelTime: BigInt(Date.now()) },
      });
    });
    notifyPayment(tx.invoiceId, "refunded");
    return { transaction: cancelled.id, cancel_time: n(cancelled.cancelTime), state: -2 };
  }
  return { transaction: tx.id, cancel_time: n(tx.cancelTime), state: tx.state };
}

async function checkTransaction(params: Params) {
  const tx = await findTx(params.id);
  return {
    create_time: n(tx.createTime),
    perform_time: n(tx.performTime),
    cancel_time: n(tx.cancelTime),
    transaction: tx.id,
    state: tx.state,
    reason: tx.reason,
  };
}

async function getStatement(params: Params) {
  if (typeof params.from !== "number" || typeof params.to !== "number") throw E.request();
  const txs = await prisma.paymentTransaction.findMany({
    where: { provider: "PAYME", providerTime: { gte: BigInt(params.from), lte: BigInt(params.to) } },
    include: { invoice: { select: { number: true } } },
    orderBy: { providerTime: "asc" },
  });
  return {
    transactions: txs.map((tx) => ({
      id: tx.externalId,
      time: n(tx.providerTime),
      amount: tx.amount,
      account: { order_id: String(tx.invoice.number) },
      create_time: n(tx.createTime),
      perform_time: n(tx.performTime),
      cancel_time: n(tx.cancelTime),
      transaction: tx.id,
      state: tx.state,
      reason: tx.reason,
    })),
  };
}

/** Payme replaces the cashbox key; requests signed with the old key are refused from now on. */
async function changePassword(params: Params) {
  const password = params.password;
  if (typeof password !== "string" || !password || password.length > 256) throw E.request();
  const basedOn = sha256(process.env.PAYME_KEY!);
  await prisma.paymentKey.upsert({
    where: { provider: "PAYME" },
    update: { value: password, basedOn },
    create: { provider: "PAYME", value: password, basedOn },
  });
  return { success: true };
}

const METHODS: Record<string, (p: Params) => Promise<unknown>> = {
  CheckPerformTransaction: checkPerformTransaction,
  CreateTransaction: createTransaction,
  PerformTransaction: performTransaction,
  CancelTransaction: cancelTransaction,
  CheckTransaction: checkTransaction,
  GetStatement: getStatement,
  ChangePassword: changePassword,
};

/** Handles one Merchant API call; always answers with a JSON-RPC body (Payme expects HTTP 200). */
export async function handlePaymeRequest(authHeader: string | null, rawBody: string): Promise<object> {
  let id: unknown = null;
  try {
    let body: { id?: unknown; method?: unknown; params?: unknown };
    try {
      body = JSON.parse(rawBody);
    } catch {
      throw E.parse();
    }
    id = body?.id ?? null;
    if (!(await authorized(authHeader))) throw E.auth();
    if (typeof body.method !== "string") throw E.request();
    const method = METHODS[body.method];
    if (!method) throw E.method(body.method);
    const params = (body.params && typeof body.params === "object" ? body.params : {}) as Params;
    return { jsonrpc: "2.0", id, result: await method(params) };
  } catch (err) {
    const e = err instanceof PaymeError ? err : E.system();
    if (!(err instanceof PaymeError)) console.error("[payme] error:", err);
    return {
      jsonrpc: "2.0",
      id,
      error: { code: e.code, message: e.msg, ...(e.data ? { data: e.data } : {}) },
    };
  }
}
