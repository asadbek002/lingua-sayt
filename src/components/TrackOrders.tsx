"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, MessageSquare, Phone, ShieldCheck } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { company } from "@/data/company";
import { formatPhone } from "@/lib/utils/formatPhone";

type Lang = "ru" | "uz" | "en";

const T = {
  ru: {
    badge: "Мой заказ",
    title: "Статус заказа и оплата",
    subtitle: "Введите номер телефона, указанный в заказе. Мы пришлём SMS с кодом и покажем все ваши заказы.",
    phone: "Номер телефона",
    getCode: "Получить код",
    sending: "Отправляем…",
    codeSent: "Если на номер {phone} есть заказы, мы отправили SMS с кодом.",
    code: "Код из SMS",
    check: "Показать заказы",
    checking: "Проверяем…",
    resend: "Отправить код ещё раз",
    resendIn: "Новый код через {s} с",
    otherPhone: "Другой номер",
    none: "На этот номер заказов не найдено. Если вы оставляли заявку с другого номера, введите его.",
    yourOrders: "Ваши заказы",
    from: "от",
    invoice: "Счёт №",
    pay: "Оплатить",
    open: "Открыть",
    sum: "сум",
    pickup: "Где забрать",
    help: "Вопросы по заказу",
    errConnection: "Нет соединения с сайтом. Проверьте интернет и попробуйте ещё раз.",
    errPhone: "Введите номер телефона, например +998 90 123 45 67",
    status: {
      NEW: "Принят",
      CONTACTED: "Принят",
      IN_PROGRESS: "Переводим",
      WAITING_CLIENT: "Ждём ваших данных",
      COMPLETED: "Готов — можно забирать",
      CANCELLED: "Отменён",
    },
    invoiceStatus: { PENDING: "Ждёт оплаты", PAID: "Оплачен", REFUNDED: "Возврат" },
    office: { Наманган: "Офис в Намангане", Ташкент: "Офис в Ташкенте" },
  },
  uz: {
    badge: "Buyurtmam",
    title: "Buyurtma holati va to'lov",
    subtitle: "Buyurtmada ko'rsatilgan telefon raqamini kiriting. SMS orqali kod yuboramiz va barcha buyurtmalaringizni ko'rsatamiz.",
    phone: "Telefon raqami",
    getCode: "Kod olish",
    sending: "Yuborilmoqda…",
    codeSent: "Agar {phone} raqamida buyurtmalar bo'lsa, SMS orqali kod yubordik.",
    code: "SMS'dagi kod",
    check: "Buyurtmalarni ko'rsatish",
    checking: "Tekshirilmoqda…",
    resend: "Kodni qayta yuborish",
    resendIn: "Yangi kod {s} soniyadan keyin",
    otherPhone: "Boshqa raqam",
    none: "Bu raqamda buyurtma topilmadi. Agar ariza boshqa raqamdan qoldirilgan bo'lsa, o'sha raqamni kiriting.",
    yourOrders: "Buyurtmalaringiz",
    from: "",
    invoice: "Hisob №",
    pay: "To'lash",
    open: "Ochish",
    sum: "so'm",
    pickup: "Qayerdan olasiz",
    help: "Buyurtma bo'yicha savollar",
    errConnection: "Saytga ulanib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    errPhone: "Telefon raqamini kiriting, masalan +998 90 123 45 67",
    status: {
      NEW: "Qabul qilindi",
      CONTACTED: "Qabul qilindi",
      IN_PROGRESS: "Tarjima qilinmoqda",
      WAITING_CLIENT: "Ma'lumotingizni kutyapmiz",
      COMPLETED: "Tayyor — olib ketishingiz mumkin",
      CANCELLED: "Bekor qilingan",
    },
    invoiceStatus: { PENDING: "To'lov kutilmoqda", PAID: "To'langan", REFUNDED: "Qaytarilgan" },
    office: { Наманган: "Namangandagi ofis", Ташкент: "Toshkentdagi ofis" },
  },
  en: {
    badge: "My order",
    title: "Order status and payment",
    subtitle: "Enter the phone number you gave in the order. We will text you a code and show all your orders.",
    phone: "Phone number",
    getCode: "Get code",
    sending: "Sending…",
    codeSent: "If there are orders on {phone}, we have texted you a code.",
    code: "Code from the SMS",
    check: "Show my orders",
    checking: "Checking…",
    resend: "Send the code again",
    resendIn: "New code in {s} s",
    otherPhone: "Another number",
    none: "No orders found for this number. If you placed the order from another number, enter that one.",
    yourOrders: "Your orders",
    from: "of",
    invoice: "Invoice #",
    pay: "Pay",
    open: "Open",
    sum: "UZS",
    pickup: "Pickup",
    help: "Questions about your order",
    errConnection: "Can't reach the site. Check your connection and try again.",
    errPhone: "Enter a phone number, e.g. +998 90 123 45 67",
    status: {
      NEW: "Received",
      CONTACTED: "Received",
      IN_PROGRESS: "Translating",
      WAITING_CLIENT: "Waiting for your details",
      COMPLETED: "Ready for pickup",
      CANCELLED: "Cancelled",
    },
    invoiceStatus: { PENDING: "Awaiting payment", PAID: "Paid", REFUNDED: "Refunded" },
    office: { Наманган: "Namangan office", Ташкент: "Tashkent office" },
  },
} as const;

type Invoice = { number: number; amount: number; status: "PENDING" | "PAID" | "REFUNDED"; description: string | null; payPath: string };
type Order = { createdAt: string; service: string; status: keyof (typeof T)["ru"]["status"]; city: string; invoices: Invoice[] };

const STATUS_COLOR: Record<string, string> = {
  COMPLETED: "bg-green-50 text-green-700",
  IN_PROGRESS: "bg-purple-50 text-purple-700",
  WAITING_CLIENT: "bg-amber-50 text-amber-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};

const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/\u00a0/g, " ");

export default function TrackOrders() {
  const { locale } = useLocale();
  const lang: Lang = locale === "uz" || locale === "en" ? locale : "ru";
  const t = T[lang];

  const [step, setStep] = useState<"phone" | "code" | "orders">("phone");
  const [phone, setPhone] = useState("+998 ");
  const [masked, setMasked] = useState("");
  const [code, setCode] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  const call = async (url: string, body: object) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.message || t.errConnection);
        return null;
      }
      return data;
    } catch {
      setError(t.errConnection);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const requestCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (phone.replace(/\D/g, "").length < 9) {
      setError(t.errPhone);
      return;
    }
    const data = await call("/api/track/code", { phone });
    if (!data) return;
    setMasked(data.phone);
    setResendIn(data.resendAfter ?? 60);
    setCode("");
    setStep("code");
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await call("/api/track/verify", { phone, code });
    if (!data) return;
    setOrders(data.orders);
    setStep("orders");
  };

  const input =
    "w-full px-4 py-3 rounded-xl border border-gray-200 hover:border-gray-300 text-base text-[#1a1a2e] placeholder:text-gray-400 outline-none transition-colors focus:border-[#c41e3a] focus:ring-4 focus:ring-red-50";
  const button =
    "w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-[#c41e3a] text-white font-semibold hover:bg-[#a01830] disabled:opacity-60 transition-colors";

  return (
    <section className="pt-24 lg:pt-32 pb-20 bg-gray-50 min-h-[80vh]">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <span className="text-[#c41e3a] text-sm font-semibold uppercase tracking-wider">{t.badge}</span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#1a1a2e] leading-tight">{t.title}</h1>
        {step !== "orders" && <p className="mt-3 text-gray-500">{t.subtitle}</p>}

        <div className="mt-8 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
          {step === "phone" && (
            <form onSubmit={requestCode} className="space-y-4" noValidate>
              <label className="block">
                <span className="block mb-1.5 text-sm font-medium text-gray-700">{t.phone}</span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError("");
                  }}
                  className={input}
                />
              </label>
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={busy} className={button}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                {busy ? t.sending : t.getCode}
              </button>
            </form>
          )}

          {step === "code" && (
            <form onSubmit={verify} className="space-y-4" noValidate>
              <p className="text-sm text-gray-600">{t.codeSent.replace("{phone}", masked)}</p>
              <label className="block">
                <span className="block mb-1.5 text-sm font-medium text-gray-700">{t.code}</span>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setError("");
                  }}
                  placeholder="••••••"
                  className={`${input} tracking-[0.5em] text-center text-xl font-semibold`}
                  autoFocus
                />
              </label>
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={busy || code.length !== 6} className={button}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {busy ? t.checking : t.check}
              </button>
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep("phone");
                    setError("");
                  }}
                  className="text-gray-500 hover:text-gray-800"
                >
                  {t.otherPhone}
                </button>
                {resendIn > 0 ? (
                  <span className="text-gray-400 tabular-nums">{t.resendIn.replace("{s}", String(resendIn))}</span>
                ) : (
                  <button type="button" onClick={() => requestCode()} disabled={busy} className="font-medium text-[#c41e3a] hover:underline">
                    {t.resend}
                  </button>
                )}
              </div>
            </form>
          )}

          {step === "orders" && (
            <div>
              <h2 className="text-lg font-bold text-[#1a1a2e]">{t.yourOrders}</h2>
              {orders.length === 0 ? (
                <p className="mt-3 text-sm text-gray-600">{t.none}</p>
              ) : (
                <ul className="mt-4 divide-y divide-gray-100">
                  {orders.map((o) => (
                    <li key={o.createdAt} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1a1a2e]">{o.invoices[0]?.description || o.service}</p>
                          <p className="mt-0.5 text-xs text-gray-400">
                            {t.from} {new Date(o.createdAt).toLocaleDateString(lang === "en" ? "en-GB" : "ru-RU")}
                            {t.office[o.city as keyof typeof t.office] && <> · {t.pickup}: {t.office[o.city as keyof typeof t.office]}</>}
                          </p>
                        </div>
                        <span className={`flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[o.status] ?? "bg-blue-50 text-blue-700"}`}>
                          {t.status[o.status] ?? o.status}
                        </span>
                      </div>
                      {o.invoices.map((inv) => (
                        <div key={inv.number} className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-gray-50 px-4 py-3">
                          <div className="text-sm">
                            <span className="text-gray-500">{t.invoice}{inv.number}</span>{" "}
                            <span className="font-semibold text-[#1a1a2e] tabular-nums">
                              {fmt(inv.amount)} {t.sum}
                            </span>
                            <span
                              className={`ml-2 inline-flex items-center gap-1 text-xs font-medium ${
                                inv.status === "PAID" ? "text-green-700" : inv.status === "PENDING" ? "text-amber-700" : "text-gray-500"
                              }`}
                            >
                              {inv.status === "PAID" && <CheckCircle2 className="w-3.5 h-3.5" />}
                              {t.invoiceStatus[inv.status]}
                            </span>
                          </div>
                          <Link
                            href={`${inv.payPath}?lang=${lang}`}
                            className={`flex-shrink-0 inline-flex items-center gap-1 text-sm font-semibold ${
                              inv.status === "PENDING"
                                ? "px-3 py-1.5 rounded-lg bg-[#c41e3a] text-white hover:bg-[#a01830]"
                                : "text-[#c41e3a] hover:underline"
                            }`}
                          >
                            {inv.status === "PENDING" ? t.pay : t.open}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      ))}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
          <Phone className="w-4 h-4" />
          {t.help}:{" "}
          <a href={`tel:${company.phones[0].phone}`} className="font-semibold text-gray-800 hover:text-[#c41e3a]">
            {formatPhone(company.phones[0].phone)}
          </a>
        </p>
      </div>
    </section>
  );
}
