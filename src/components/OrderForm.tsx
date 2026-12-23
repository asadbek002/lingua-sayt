"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, Clock, FileText, Loader2, Minus, Plus, ShieldCheck, Upload, X } from "lucide-react";
import { orderableItems, parsePrice } from "@/data/priceList";
import { useLocale } from "@/i18n/LocaleContext";
import { MAX_ORDER_QUANTITY } from "@/lib/validations/orderSchema";
import { localizedPath } from "@/i18n/routes";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.doc,.docx";
const MAX_SIZE_MB = 15;

const T = {
  ru: {
    badge: "Онлайн-заказ",
    title: "Закажите перевод и оплатите онлайн",
    subtitle: "Выберите документ, загрузите скан и оплатите через Payme или Click. Работа начинается сразу после оплаты.",
    step1: "Какой документ переводим",
    step2: "Скан или фото документа",
    step3: "Ваши данные",
    copies: "Количество документов",
    upload: "Выберите файл",
    uploadHint: `PDF, JPG, PNG или Word, до ${MAX_SIZE_MB} МБ. Если страниц несколько — соберите их в один PDF.`,
    tooLarge: `Файл больше ${MAX_SIZE_MB} МБ`,
    name: "Имя и фамилия",
    phone: "Телефон",
    office: "Где забрать перевод",
    officeNamangan: "Офис в Намангане",
    officeTashkent: "Офис в Ташкенте",
    telegram: "Telegram (необязательно)",
    telegramPh: "@username — пришлём готовый перевод",
    comment: "Комментарий (необязательно)",
    commentPh: "Например: на какой язык, как написать имя латиницей",
    summary: "Ваш заказ",
    pickDoc: "Выберите документ",
    total: "К оплате",
    sum: "сум",
    pay: "Перейти к оплате",
    paying: "Создаём заказ…",
    note: "Цена указана за стандартный документ. Если документ объёмнее обычного, мы свяжемся с вами до начала работы.",
    agree: "Нажимая кнопку, вы соглашаетесь с",
    privacy: "политикой конфиденциальности",
    errName: "Укажите имя",
    errPhone: "Укажите номер телефона",
    errFile: "Загрузите скан или фото документа",
    errConnection: "Нет соединения с сайтом. Проверьте интернет и попробуйте ещё раз.",
    other: "Нужного документа нет в списке?",
    otherLink: "Оставьте заявку — рассчитаем цену",
  },
  uz: {
    badge: "Onlayn buyurtma",
    title: "Tarjimaga buyurtma bering va onlayn to'lang",
    subtitle: "Hujjatni tanlang, skanerini yuklang va Payme yoki Click orqali to'lang. To'lovdan so'ng ish darhol boshlanadi.",
    step1: "Qaysi hujjatni tarjima qilamiz",
    step2: "Hujjatning skaneri yoki rasmi",
    step3: "Ma'lumotlaringiz",
    copies: "Hujjatlar soni",
    upload: "Faylni tanlang",
    uploadHint: `PDF, JPG, PNG yoki Word, ${MAX_SIZE_MB} MB gacha. Bir necha sahifa bo'lsa, ularni bitta PDF qiling.`,
    tooLarge: `Fayl ${MAX_SIZE_MB} MB dan katta`,
    name: "Ism va familiya",
    phone: "Telefon",
    office: "Tarjimani qayerdan olasiz",
    officeNamangan: "Namangandagi ofis",
    officeTashkent: "Toshkentdagi ofis",
    telegram: "Telegram (ixtiyoriy)",
    telegramPh: "@username — tayyor tarjimani yuboramiz",
    comment: "Izoh (ixtiyoriy)",
    commentPh: "Masalan: qaysi tilga, ism lotinchada qanday yozilsin",
    summary: "Buyurtmangiz",
    pickDoc: "Hujjatni tanlang",
    total: "To'lov summasi",
    sum: "so'm",
    pay: "To'lovga o'tish",
    paying: "Buyurtma yaratilmoqda…",
    note: "Narx standart hujjat uchun. Hujjat odatdagidan katta bo'lsa, ish boshlanishidan oldin siz bilan bog'lanamiz.",
    agree: "Tugmani bosish orqali siz rozilik bildirasiz:",
    privacy: "maxfiylik siyosati",
    errName: "Ismingizni kiriting",
    errPhone: "Telefon raqamini kiriting",
    errFile: "Hujjatning skaneri yoki rasmini yuklang",
    errConnection: "Sayt bilan aloqa yo'q. Internetni tekshirib, qayta urinib ko'ring.",
    other: "Kerakli hujjat ro'yxatda yo'qmi?",
    otherLink: "Ariza qoldiring — narxini hisoblab beramiz",
  },
  en: {
    badge: "Online order",
    title: "Order a translation and pay online",
    subtitle: "Choose the document, upload a scan and pay with Payme or Click. We start as soon as the payment arrives.",
    step1: "Which document we translate",
    step2: "Scan or photo of the document",
    step3: "Your details",
    copies: "Number of documents",
    upload: "Choose a file",
    uploadHint: `PDF, JPG, PNG or Word, up to ${MAX_SIZE_MB} MB. For several pages, put them in one PDF.`,
    tooLarge: `The file is larger than ${MAX_SIZE_MB} MB`,
    name: "Full name",
    phone: "Phone",
    office: "Where to collect the translation",
    officeNamangan: "Namangan office",
    officeTashkent: "Tashkent office",
    telegram: "Telegram (optional)",
    telegramPh: "@username — we'll send the finished translation",
    comment: "Comment (optional)",
    commentPh: "For example: target language, how to spell the name in Latin",
    summary: "Your order",
    pickDoc: "Choose a document",
    total: "Total",
    sum: "UZS",
    pay: "Continue to payment",
    paying: "Creating the order…",
    note: "The price is for a standard document. If yours is larger than usual, we'll contact you before starting.",
    agree: "By pressing the button you agree to the",
    privacy: "privacy policy",
    errName: "Enter your name",
    errPhone: "Enter your phone number",
    errFile: "Upload a scan or photo of the document",
    errConnection: "No connection to the site. Check your internet and try again.",
    other: "Your document is not on the list?",
    otherLink: "Send a request and we'll quote a price",
  },
};

const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/\u00a0/g, " ");

type Errors = Partial<Record<"fullName" | "phone" | "file" | "itemId", string>>;

export default function OrderForm({ initialItem }: { initialItem?: string }) {
  const { locale } = useLocale();
  const t = T[locale];

  const [itemId, setItemId] = useState(orderableItems.some((i) => i.id === initialItem) ? initialItem! : "");
  const [quantity, setQuantity] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [city, setCity] = useState<"Наманган" | "Ташкент">("Наманган");
  const [telegram, setTelegram] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const item = orderableItems.find((i) => i.id === itemId);
  const unitPrice = item ? parsePrice(item.regularPrice)! : 0;
  const total = unitPrice * quantity;

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setErrors((er) => ({ ...er, file: t.tooLarge }));
      e.target.value = "";
      return;
    }
    setFile(f);
    setErrors((er) => ({ ...er, file: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!item) next.itemId = t.pickDoc;
    if (fullName.trim().length < 2) next.fullName = t.errName;
    if (phone.replace(/\D/g, "").length < 9) next.phone = t.errPhone;
    if (!file) next.file = t.errFile;
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length) {
      document.getElementById(`order-${Object.keys(next)[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const body = new FormData();
    body.append("itemId", itemId);
    body.append("quantity", String(quantity));
    body.append("fullName", fullName);
    body.append("phone", phone);
    body.append("city", city);
    if (telegram.trim()) body.append("telegram", telegram);
    if (comment.trim()) body.append("comment", comment);
    body.append("lang", locale);
    body.append("file", file!);

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        window.location.href = data.payPath;
        return;
      }
      setServerError(data.message || t.errConnection);
    } catch {
      setServerError(t.errConnection);
    }
    setSubmitting(false);
  };

  const input = (bad?: string) =>
    `w-full px-4 py-3 rounded-xl border text-base sm:text-sm text-[#1a1a2e] placeholder:text-gray-400 outline-none transition-colors focus:ring-4 ${
      bad ? "border-red-300 bg-red-50 focus:ring-red-100" : "border-gray-200 hover:border-gray-300 focus:border-[#c41e3a] focus:ring-red-50"
    }`;

  return (
    <section className="pt-24 lg:pt-32 pb-32 lg:pb-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 lg:mb-10">
          <span className="text-[#c41e3a] text-sm font-semibold uppercase tracking-wider">{t.badge}</span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#1a1a2e] leading-tight">{t.title}</h1>
          <p className="mt-3 text-gray-500">{t.subtitle}</p>
        </div>

        <form onSubmit={submit} noValidate className="grid lg:grid-cols-[1fr_340px] gap-6 lg:gap-8 items-start">
          <div className="space-y-6">
            {/* 1. Document */}
            <div id="order-itemId" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <Step n={1} title={t.step1} />
              <div role="radiogroup" aria-label={t.step1} className="grid sm:grid-cols-2 gap-2.5">
                {orderableItems.map((it) => {
                  const active = it.id === itemId;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setItemId(it.id);
                        setErrors((er) => ({ ...er, itemId: undefined }));
                      }}
                      className={`relative text-left rounded-xl border-2 p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-100 ${
                        active ? "border-[#c41e3a] bg-red-50/40" : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      {active && (
                        <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#c41e3a] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <span className="block pr-7 text-sm font-semibold text-[#1a1a2e] leading-snug">{it.title[locale]}</span>
                      <span className="mt-2 flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1 text-gray-500">
                          <Clock className="w-3.5 h-3.5" />
                          {it.duration[locale]}
                        </span>
                        <span className="font-bold text-[#c41e3a] tabular-nums whitespace-nowrap">
                          {fmt(parsePrice(it.regularPrice)!)} {t.sum}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.itemId && <p className="mt-3 text-sm text-red-600">{errors.itemId}</p>}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-gray-100">
                <span className="text-sm font-medium text-gray-700">{t.copies}</span>
                <div className="flex items-center rounded-xl border border-gray-200">
                  <button
                    type="button"
                    aria-label="−"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => q - 1)}
                    className="w-11 h-11 flex items-center justify-center text-gray-600 disabled:text-gray-300"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-[#1a1a2e] tabular-nums" aria-live="polite">{quantity}</span>
                  <button
                    type="button"
                    aria-label="+"
                    disabled={quantity >= MAX_ORDER_QUANTITY}
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-11 h-11 flex items-center justify-center text-gray-600 disabled:text-gray-300"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm text-gray-500">
                {t.other}{" "}
                <Link href={`${localizedPath("/", locale)}#application`} className="font-semibold text-[#c41e3a] hover:underline">
                  {t.otherLink}
                </Link>
              </p>
            </div>

            {/* 2. File */}
            <div id="order-file" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <Step n={2} title={t.step2} />
              {file ? (
                <div className="flex items-center gap-3 rounded-xl bg-gray-50 border border-gray-100 p-3.5">
                  <FileText className="w-5 h-5 text-[#c41e3a] flex-shrink-0" />
                  <span className="flex-1 min-w-0 truncate text-sm font-medium text-gray-800">{file.name}</span>
                  <button
                    type="button"
                    aria-label="Remove file"
                    onClick={() => {
                      setFile(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-8 px-4 text-center cursor-pointer transition-colors focus-within:ring-4 focus-within:ring-red-50 ${
                    errors.file ? "border-red-300 bg-red-50" : "border-gray-200 hover:border-[#c41e3a] hover:bg-red-50/30"
                  }`}
                >
                  <Upload className="w-6 h-6 text-[#c41e3a]" />
                  <span className="text-sm font-semibold text-[#1a1a2e]">{t.upload}</span>
                  <input ref={fileRef} type="file" accept={ACCEPT} onChange={pickFile} className="sr-only" />
                </label>
              )}
              <p className="mt-3 text-xs text-gray-500">{t.uploadHint}</p>
              {errors.file && <p className="mt-2 text-sm text-red-600">{errors.file}</p>}
            </div>

            {/* 3. Details */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <Step n={3} title={t.step3} />
              <div className="grid sm:grid-cols-2 gap-4">
                <label id="order-fullName" className="block">
                  <span className="block text-sm font-medium text-gray-700 mb-1.5">{t.name}</span>
                  <input value={fullName} onChange={(e) => { setFullName(e.target.value); setErrors((er) => ({ ...er, fullName: undefined })); }} autoComplete="name" maxLength={100} className={input(errors.fullName)} />
                  {errors.fullName && <span className="mt-1 block text-sm text-red-600">{errors.fullName}</span>}
                </label>
                <label id="order-phone" className="block">
                  <span className="block text-sm font-medium text-gray-700 mb-1.5">{t.phone}</span>
                  <input value={phone} onChange={(e) => { setPhone(e.target.value); setErrors((er) => ({ ...er, phone: undefined })); }} type="tel" autoComplete="tel" maxLength={20} className={input(errors.phone)} />
                  {errors.phone && <span className="mt-1 block text-sm text-red-600">{errors.phone}</span>}
                </label>
              </div>

              <fieldset className="mt-4">
                <legend className="text-sm font-medium text-gray-700 mb-1.5">{t.office}</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["Наманган", "Ташкент"] as const).map((c) => (
                    <label
                      key={c}
                      className={`flex items-center justify-center h-12 rounded-xl border-2 text-sm font-semibold cursor-pointer transition-colors focus-within:ring-4 focus-within:ring-red-100 ${
                        city === c ? "border-[#c41e3a] text-[#c41e3a] bg-red-50/40" : "border-gray-100 text-gray-600 hover:border-gray-200"
                      }`}
                    >
                      <input type="radio" name="city" checked={city === c} onChange={() => setCity(c)} className="sr-only" />
                      {c === "Наманган" ? t.officeNamangan : t.officeTashkent}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <label className="block">
                  <span className="block text-sm font-medium text-gray-700 mb-1.5">{t.telegram}</span>
                  <input value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder={t.telegramPh} maxLength={64} className={input()} />
                </label>
                <label className="block">
                  <span className="block text-sm font-medium text-gray-700 mb-1.5">{t.comment}</span>
                  <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t.commentPh} maxLength={1000} className={input()} />
                </label>
              </div>
            </div>
          </div>

          {/* Order slip: sticky on desktop, a bottom bar on mobile */}
          <aside className="lg:sticky lg:top-28">
            <div className="hidden lg:block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-[#1a1a2e] text-white px-6 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/60">{t.summary}</p>
                <p className="mt-1 font-semibold leading-snug">{item ? item.title[locale] : t.pickDoc}</p>
              </div>
              <div className="px-6 py-5 space-y-2 text-sm border-b border-dashed border-gray-200">
                <div className="flex justify-between text-gray-500">
                  <span>{item ? `${fmt(unitPrice)} × ${quantity}` : "—"}</span>
                  <span className="tabular-nums">{item ? `${fmt(total)} ${t.sum}` : ""}</span>
                </div>
                {item && (
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <Clock className="w-3.5 h-3.5" />
                    {item.duration[locale]}
                  </div>
                )}
              </div>
              <div className="px-6 py-5">
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-sm text-gray-500">{t.total}</span>
                  <span className="text-3xl font-extrabold text-[#1a1a2e] tabular-nums">
                    {fmt(total)} <span className="text-sm font-semibold text-gray-400">{t.sum}</span>
                  </span>
                </div>
                <PayButton submitting={submitting} label={submitting ? t.paying : t.pay} />
                {serverError && <p role="alert" className="mt-3 text-sm text-red-600">{serverError}</p>}
                <p className="mt-4 flex gap-2 text-xs text-gray-500">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                  {t.note}
                </p>
                <p className="mt-3 text-xs text-gray-400">
                  {t.agree}{" "}
                  <Link href="/privacy" className="underline hover:text-gray-600">
                    {t.privacy}
                  </Link>
                </p>
              </div>
            </div>

            <div className="lg:hidden space-y-3 text-xs text-gray-500">
              <p className="flex gap-2">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                {t.note}
              </p>
              <p className="text-gray-400">
                {t.agree}{" "}
                <Link href="/privacy" className="underline">
                  {t.privacy}
                </Link>
              </p>
            </div>

            <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(26,26,46,0.08)]">
              {serverError && <p role="alert" className="mb-2 text-sm text-red-600">{serverError}</p>}
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500 truncate">{item ? `${item.title[locale]} × ${quantity}` : t.pickDoc}</p>
                  <p className="text-xl font-extrabold text-[#1a1a2e] tabular-nums">
                    {fmt(total)} <span className="text-xs font-semibold text-gray-400">{t.sum}</span>
                  </p>
                </div>
                <div className="w-44">
                  <PayButton submitting={submitting} label={submitting ? t.paying : t.pay} />
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 text-lg font-bold text-[#1a1a2e] mb-4">
      <span className="w-7 h-7 rounded-full bg-[#1a1a2e] text-white text-sm flex items-center justify-center">{n}</span>
      {title}
    </h2>
  );
}

function PayButton({ submitting, label }: { submitting: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#c41e3a] text-white font-semibold hover:bg-[#a01830] disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200"
    >
      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
      {label}
    </button>
  );
}
