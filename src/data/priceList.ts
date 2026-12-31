export type PriceItem = {
  /** Stable key used by the online order form (/buyurtma). */
  id: string;
  category: { ru: string; uz: string; en: string };
  title: { ru: string; uz: string; en: string };
  regularPrice: string;
  partnerPrice: string;
  partnerSecondCopyPrice: string | null;
  duration: { ru: string; uz: string; en: string };
  /** What the price covers, shown as a small line under the item. */
  includes?: L;
  /** True where a notary may need the original (or a notarized copy); a photo is enough to start. */
  originalNeeded?: boolean;
  /** "separate": apostille is not in the price; "included": it is. Left out where apostille does not apply. */
  apostille?: "separate" | "included";
  /** A short clarification for this item. */
  note?: L;
};

type L = { ru: string; uz: string; en: string };

/** Shared wording for the small lines under each price item. */
export const PRICE_MARKS = {
  original: {
    ru: "для заверения — оригинал или нотариальная копия",
    uz: "tasdiq uchun — asl nusxa yoki notarial nusxa",
    en: "the notary needs the original or a notarized copy",
  },
  apostilleSeparate: { ru: "апостиль оплачивается отдельно", uz: "apostil alohida to'lanadi", en: "apostille paid separately" },
  apostilleIncluded: { ru: "апостиль включён", uz: "apostil narxga kiritilgan", en: "apostille included" },
} as const;

const INC = {
  notarized: { ru: "Перевод и нотариальное заверение", uz: "Tarjima va notarial tasdiq", en: "Translation and notary certification" },
  plain: {
    ru: "Только перевод, без нотариального заверения",
    uz: "Faqat tarjima, notarial tasdiqsiz",
    en: "Translation only, no notary certification",
  },
};

const DUR = {
  h2_3: { ru: "За 2–3 часа", uz: "2–3 soat ichida", en: "Within 2–3 hours" },
  d1_2: { ru: "1–2 рабочих дня", uz: "1–2 ish kunida", en: "1–2 business days" },
  d2_3: { ru: "2–3 рабочих дня", uz: "2–3 ish kunida", en: "2–3 business days" },
  d2_4: { ru: "2–4 рабочих дня", uz: "2–4 ish kunida", en: "2–4 business days" },
  d3_4: { ru: "3–4 рабочих дня", uz: "3–4 ish kunida", en: "3–4 business days" },
  d3_5: { ru: "3–5 рабочих дней", uz: "3–5 ish kunida", en: "3–5 business days" },
  afterCheck: {
    ru: "2–4 рабочих дня после проверки документа",
    uz: "Hujjat tekshirilgandan so'ng 2–4 ish kuni",
    en: "2–4 business days after the document check",
  },
};

const CAT = {
  tarjima: { ru: "Перевод", uz: "Tarjima", en: "Translation" },
  extra: { ru: "Дополнительные услуги", uz: "Qo'shimcha xizmatlar", en: "Additional Services" },
};

export const priceList: PriceItem[] = [
  {
    id: "english",
    category: CAT.tarjima,
    title: { ru: "Перевод на английский язык", uz: "Ingliz tiliga tarjima qilish", en: "Translation into English" },
    regularPrice: "60 000 so'm",
    partnerPrice: "35 000 so'm",
    partnerSecondCopyPrice: "50 000 so'm",
    duration: DUR.h2_3,
    includes: INC.plain,
    apostille: "separate",
    note: {
      ru: "Если нужно нотариальное заверение — нотариальный перевод, 100 000 сум",
      uz: "Notarial tasdiq kerak bo'lsa — notarial tarjimani tanlang (100 000 so'm)",
      en: "Need notary certification? Choose the notarized translation (100,000 UZS)",
    },
  },
  {
    id: "english-notarial",
    category: CAT.tarjima,
    title: { ru: "Нотариальный перевод на английский язык", uz: "Ingliz tiliga notarial tarjima qilish", en: "Notarized translation into English" },
    regularPrice: "100 000 so'm",
    partnerPrice: "70 000 so'm",
    partnerSecondCopyPrice: "120 000 so'm",
    duration: DUR.d1_2,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "school-certificate-qr",
    category: CAT.tarjima,
    title: { ru: "Школьный аттестат с QR-кодом", uz: "Maktab attestati QR kodli", en: "School certificate with QR code" },
    regularPrice: "220 000 so'm",
    partnerPrice: "150 000 so'm",
    partnerSecondCopyPrice: "180 000 so'm",
    duration: DUR.d2_3,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "school-certificate",
    category: CAT.tarjima,
    title: { ru: "Школьный аттестат", uz: "Maktab attestati", en: "School certificate" },
    regularPrice: "250 000 so'm",
    partnerPrice: "180 000 so'm",
    partnerSecondCopyPrice: "220 000 so'm",
    duration: DUR.afterCheck,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
    note: {
      ru: "Без QR-кода подлинность нельзя проверить по коду, поэтому документ проходит дополнительную проверку — отсюда цена выше",
      uz: "QR kodsiz attestat haqiqiyligini kod orqali tekshirib bo'lmaydi, shuning uchun qo'shimcha tekshiruvdan o'tadi — narx shu sababli yuqoriroq",
      en: "Without a QR code the certificate cannot be verified by code, so it needs an extra check — hence the higher price",
    },
  },
  {
    id: "diploma",
    category: CAT.tarjima,
    title: { ru: "Диплом колледжа / бакалавра", uz: "Kollej / Bakalavr diplomi", en: "College / Bachelor's diploma" },
    regularPrice: "270 000 so'm",
    partnerPrice: "190 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.afterCheck,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "marriage-certificate",
    category: CAT.tarjima,
    title: { ru: "Свидетельство о браке", uz: "Nikoh guvohnomasi", en: "Marriage certificate" },
    regularPrice: "250 000 so'm",
    partnerPrice: "190 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.d2_4,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "criminal-record",
    category: CAT.tarjima,
    title: { ru: "Справка о несудимости", uz: "Sudlanmaganlik guvohnomasi", en: "Criminal record certificate" },
    regularPrice: "250 000 so'm",
    partnerPrice: "180 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.d3_5,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "single-status",
    category: CAT.tarjima,
    title: { ru: "Справка о незамужестве / неженатости", uz: "Turmush qurmaganlik guvohnomasi", en: "Single status certificate" },
    regularPrice: "250 000 so'm",
    partnerPrice: "180 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.afterCheck,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "birth-certificate",
    category: CAT.tarjima,
    title: { ru: "Свидетельство о рождении", uz: "Tug'ilganlik haqidagi guvohnoma", en: "Birth certificate" },
    regularPrice: "250 000 so'm",
    partnerPrice: "180 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.d3_5,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "driver-license",
    category: CAT.tarjima,
    title: { ru: "Водительское удостоверение", uz: "Prava / Haydovchilik guvohnomasi", en: "Driver's license" },
    regularPrice: "250 000 so'm",
    partnerPrice: "200 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.d3_4,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "cadastre",
    category: CAT.tarjima,
    title: { ru: "Кадастровые документы на недвижимость", uz: "Uy-joy kadastr hujjatlari", en: "Real estate cadastral documents" },
    regularPrice: "250 000 so'm",
    partnerPrice: "200 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.d3_4,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "employment-book",
    category: CAT.tarjima,
    title: { ru: "Трудовая книжка", uz: "Mehnat daftarchasi", en: "Employment record book" },
    regularPrice: "250 000 so'm",
    partnerPrice: "200 000 so'm",
    partnerSecondCopyPrice: "230 000 so'm",
    duration: DUR.d3_4,
    includes: INC.notarized,
    originalNeeded: true,
    apostille: "separate",
  },
  {
    id: "scanning",
    category: CAT.extra,
    title: { ru: "Сканирование документов", uz: "Hujjatlarni skaner qilish", en: "Document scanning" },
    regularPrice: "15 000 so'm",
    partnerPrice: "Уточняется / Aniqlanadi",
    partnerSecondCopyPrice: null,
    duration: DUR.afterCheck,
  },
];

/** The small lines shown under a price item: one line of what is included, the original and apostille, then the item's note. */
export function itemMarks(item: PriceItem, l: keyof L): string[] {
  const head = [
    item.includes?.[l],
    item.originalNeeded ? PRICE_MARKS.original[l] : "",
    item.apostille ? PRICE_MARKS[item.apostille === "included" ? "apostilleIncluded" : "apostilleSeparate"][l] : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return [head, item.note?.[l] ?? ""].filter((x): x is string => Boolean(x));
}

/** "250 000 so'm" -> 250000; null when the price is not a plain number ("Уточняется"). */
export function parsePrice(price: string): number | null {
  const digits = price.replace(/\D/g, "");
  return /^\d[\d\s]*so'm$/.test(price.trim()) && digits ? Number(digits) : null;
}

/** Documents a client can order and pay for online at the regular price; anything else goes through the application form. */
export const orderableItems = priceList.filter(
  (item) => item.category.en === "Translation" && parsePrice(item.regularPrice) !== null
);
