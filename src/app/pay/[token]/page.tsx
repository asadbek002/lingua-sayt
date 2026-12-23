import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle, ShieldCheck, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BrandLogo } from "@/components/Header";
import { company } from "@/data/company";
import { formatPhone } from "@/lib/utils/formatPhone";
import { clickCheckoutUrl, paymeCheckoutUrl } from "@/lib/payments/invoices";

export const metadata: Metadata = {
  title: "Оплата заказа",
  robots: { index: false, follow: false },
};

type Lang = "ru" | "uz" | "en";

const T: Record<Lang, Record<string, string>> = {
  ru: {
    title: "Оплата заказа",
    invoice: "Счёт №",
    service: "Услуга",
    client: "Клиент",
    amount: "К оплате",
    choose: "Выберите способ оплаты",
    paid: "Счёт оплачен",
    paidNote: "Спасибо! Мы получили оплату и продолжаем работу над вашим заказом.",
    cancelled: "Счёт отменён",
    cancelledNote: "Этот счёт больше не действует. Свяжитесь с нами, чтобы получить новую ссылку.",
    refunded: "Платёж возвращён",
    unavailable: "Онлайн-оплата временно недоступна. Пожалуйста, свяжитесь с нами.",
    secure: "Оплата проходит на защищённой странице Payme или Click. Данные карты не передаются нам.",
    questions: "Вопросы по оплате",
    sum: "сум",
  },
  uz: {
    title: "Buyurtmani to'lash",
    invoice: "Hisob №",
    service: "Xizmat",
    client: "Mijoz",
    amount: "To'lov summasi",
    choose: "To'lov usulini tanlang",
    paid: "Hisob to'langan",
    paidNote: "Rahmat! To'lovingizni oldik va buyurtmangiz ustida ishlashni davom ettiramiz.",
    cancelled: "Hisob bekor qilingan",
    cancelledNote: "Bu hisob endi amal qilmaydi. Yangi havola olish uchun biz bilan bog'laning.",
    refunded: "To'lov qaytarilgan",
    unavailable: "Onlayn to'lov vaqtincha ishlamayapti. Iltimos, biz bilan bog'laning.",
    secure: "To'lov Payme yoki Click'ning himoyalangan sahifasida amalga oshadi. Karta ma'lumotlari bizga berilmaydi.",
    questions: "To'lov bo'yicha savollar",
    sum: "so'm",
  },
  en: {
    title: "Order payment",
    invoice: "Invoice #",
    service: "Service",
    client: "Client",
    amount: "Amount due",
    choose: "Choose a payment method",
    paid: "Invoice paid",
    paidNote: "Thank you! We have received your payment and are continuing with your order.",
    cancelled: "Invoice cancelled",
    cancelledNote: "This invoice is no longer valid. Contact us to get a new link.",
    refunded: "Payment refunded",
    unavailable: "Online payment is temporarily unavailable. Please contact us.",
    secure: "You pay on the secure Payme or Click page. Your card details are never shared with us.",
    questions: "Payment questions",
    sum: "UZS",
  },
};

const LANGS: Lang[] = ["uz", "ru", "en"];

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const [{ token }, { lang: rawLang }] = await Promise.all([params, searchParams]);
  const lang: Lang = rawLang === "uz" || rawLang === "en" ? rawLang : "ru";
  const t = T[lang];

  const invoice = token.length <= 64 ? await prisma.invoice.findUnique({ where: { token }, include: { application: true } }) : null;
  if (!invoice) notFound();

  const amount = invoice.amount.toLocaleString("ru-RU").replace(/\u00a0/g, " ");
  const payme = paymeCheckoutUrl(invoice, lang);
  const click = clickCheckoutUrl(invoice);
  const phone = company.phones[0]?.phone;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-8 sm:py-14">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" aria-label="Lingua Translation">
            <BrandLogo compact />
          </Link>
          <nav className="flex gap-1 text-xs font-semibold" aria-label="Language">
            {LANGS.map((l) => (
              <Link
                key={l}
                href={`/pay/${token}?lang=${l}`}
                className={`px-2 py-1 rounded-md uppercase ${l === lang ? "bg-[#1a1a2e] text-white" : "text-gray-500 hover:bg-gray-200"}`}
              >
                {l}
              </Link>
            ))}
          </nav>
        </div>

        <main className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {t.invoice}
            {invoice.number}
          </p>
          <h1 className="text-xl font-bold text-[#1a1a2e] mt-1 mb-5">{t.title}</h1>

          <dl className="space-y-3 text-sm border-y border-gray-100 py-4 mb-5">
            <div className="flex justify-between gap-4">
              <dt className="text-gray-400">{t.service}</dt>
              <dd className="font-medium text-gray-800 text-right">{invoice.description || invoice.application.serviceType}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-gray-400">{t.client}</dt>
              <dd className="font-medium text-gray-800 text-right">{invoice.application.fullName}</dd>
            </div>
          </dl>

          <div className="flex items-baseline justify-between mb-6">
            <span className="text-sm text-gray-500">{t.amount}</span>
            <span className="text-3xl font-extrabold text-[#1a1a2e] tabular-nums">
              {amount} <span className="text-base font-semibold text-gray-400">{t.sum}</span>
            </span>
          </div>

          {invoice.status === "PENDING" &&
            (payme || click ? (
              <>
                <p className="text-sm font-semibold text-gray-700 mb-3">{t.choose}</p>
                <div className="grid gap-3">
                  {payme && (
                    <a
                      href={payme}
                      className="flex items-center justify-center h-14 rounded-xl bg-[#00b4b4] hover:bg-[#009c9c] text-white text-lg font-bold transition-colors"
                    >
                      Payme
                    </a>
                  )}
                  {click && (
                    <a
                      href={click}
                      className="flex items-center justify-center h-14 rounded-xl bg-[#0073ff] hover:bg-[#005fd6] text-white text-lg font-bold transition-colors"
                    >
                      Click
                    </a>
                  )}
                </div>
                <p className="flex gap-2 text-xs text-gray-400 mt-4">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                  {t.secure}
                </p>
              </>
            ) : (
              <p className="text-sm text-orange-700 bg-orange-50 rounded-xl p-4">{t.unavailable}</p>
            ))}

          {invoice.status === "PAID" && (
            <div className="flex gap-3 rounded-xl bg-green-50 text-green-800 p-4">
              <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
              <div>
                <p className="font-bold">{t.paid}</p>
                <p className="text-sm mt-1">{t.paidNote}</p>
              </div>
            </div>
          )}

          {(invoice.status === "CANCELLED" || invoice.status === "REFUNDED") && (
            <div className="flex gap-3 rounded-xl bg-red-50 text-red-700 p-4">
              <XCircle className="w-6 h-6 flex-shrink-0" />
              <div>
                <p className="font-bold">{invoice.status === "CANCELLED" ? t.cancelled : t.refunded}</p>
                <p className="text-sm mt-1">{t.cancelledNote}</p>
              </div>
            </div>
          )}
        </main>

        {phone && (
          <p className="flex items-center justify-center gap-2 text-sm text-gray-500 mt-5">
            <Phone className="w-4 h-4" />
            {t.questions}:{" "}
            <a href={`tel:${phone}`} className="font-semibold text-[#1a1a2e] hover:text-[#c41e3a]">
              {formatPhone(phone)}
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
