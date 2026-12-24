// SMS to the client about their order, through Eskiz. Each text must match a template approved
// in the Eskiz cabinet; the defaults below can be replaced from .env to match the approved wording.
// Placeholders: {number} invoice number, {amount} sum in so'm, {link} payment/status page, {office}, {phone},
// {review} the office's short review link (/baho/namangan or /baho/toshkent).

import { company } from "@/data/company";
import { isEskizConfigured, sendSms } from "@/lib/services/eskizService";
import { normalizeUzPhone } from "@/lib/utils/phone";
import { SITE_URL } from "@/i18n/routes";

export type ClientSmsKind = "invoice" | "paid" | "ready";
export type ClientSmsResult = "sent" | "skipped" | "failed";

const DEFAULTS: Record<ClientSmsKind, { env: string; text: string }> = {
  invoice: {
    env: "ESKIZ_INVOICE_TEXT",
    text: "Lingua Translation: tarjima uchun {amount} so'm to'lov (hisob {number}). Onlayn to'lash: {link}",
  },
  paid: {
    env: "ESKIZ_PAID_TEXT",
    text: "Lingua Translation: to'lovingiz qabul qilindi, {amount} so'm (hisob {number}). Buyurtma holati: {link}",
  },
  ready: {
    env: "ESKIZ_READY_TEXT",
    text: "Lingua Translation: tarjimangiz tayyor. {office} olib ketishingiz mumkin. Tel: {phone}",
  },
};

const REVIEW_SLUG: Record<string, string> = { Наманган: "namangan", Ташкент: "toshkent" };

const OFFICE_TEXT: Record<string, string> = {
  Наманган: "Namangandagi ofisimizdan",
  Ташкент: "Toshkentdagi ofisimizdan",
};

const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/\s/g, " ");

export interface ClientSmsVars {
  number?: number;
  amount?: number;
  link?: string;
  /** Application.city: picks the office name and phone in the "ready" text. */
  city?: string;
}

export function clientSmsText(kind: ClientSmsKind, vars: ClientSmsVars): string {
  const { env, text } = DEFAULTS[kind];
  // An online application (city "Онлайн") has no office of its own: say "our office", give the main number
  const office = company.offices.find((o) => o.city === vars.city);
  const values: Record<string, string> = {
    number: vars.number != null ? String(vars.number) : "",
    amount: vars.amount != null ? fmt(vars.amount) : "",
    link: vars.link ?? "",
    office: (office && OFFICE_TEXT[office.city]) || "Ofisimizdan",
    phone: office?.phone ?? company.offices[0].phone,
    review: `${SITE_URL}/baho/${REVIEW_SLUG[office?.city ?? "Наманган"]}`,
  };
  return (process.env[env] || text).replace(/\{(\w+)\}/g, (m, key: string) => values[key] ?? m);
}

/** Sends the SMS to the application's phone. Never throws: an SMS must not break a payment or an admin action. */
export async function sendClientSms(phone: string, kind: ClientSmsKind, vars: ClientSmsVars): Promise<ClientSmsResult> {
  const to = normalizeUzPhone(phone);
  if (!isEskizConfigured() || !to) return "skipped";
  try {
    await sendSms(to, clientSmsText(kind, vars));
    return "sent";
  } catch (err) {
    console.error(`[clientSms] ${kind} SMS error:`, err);
    return "failed";
  }
}
