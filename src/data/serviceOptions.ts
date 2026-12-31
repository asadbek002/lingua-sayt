import { priceList } from "@/data/priceList";

type I18n = { ru: string; uz: string; en: string };

export type ServiceOption = {
  /** Value sent by the request form and accepted in `?service=<id>`; equals the price list id for priced documents. */
  id: string;
  title: I18n;
  /** What is saved in Application.serviceType and shown in the admin panel and notifications. */
  stored: string;
};

/**
 * Services that have no single price in the price list. Their stored values are the ones the form used before,
 * so old applications and new ones read the same in the admin panel.
 */
const generalServices: ServiceOption[] = [
  {
    id: "notarial",
    title: { ru: "Нотариальный перевод (другой документ)", uz: "Notarial tarjima (boshqa hujjat)", en: "Notarized translation (other document)" },
    stored: "Notarial tarjima",
  },
  {
    id: "passport",
    title: { ru: "Паспорт", uz: "Pasport", en: "Passport" },
    stored: "Паспорт",
  },
  {
    id: "apostille",
    title: { ru: "Апостиль", uz: "Apostil", en: "Apostille" },
    stored: "Apostil",
  },
  {
    id: "medical",
    title: { ru: "Медицинские документы", uz: "Tibbiy hujjatlar", en: "Medical documents" },
    stored: "Tibbiy hujjatlar tarjimasi",
  },
];

const otherService: ServiceOption = {
  id: "other",
  title: { ru: "Другой документ", uz: "Boshqa hujjat", en: "Other document" },
  stored: "Boshqa hujjat",
};

/**
 * Options of the request form's "document" select: every price list item (stored under its Russian title,
 * exactly like orders from /buyurtma), then the unpriced general services, then "other".
 */
export const serviceOptions: ServiceOption[] = [
  ...priceList.map((item) => ({ id: item.id, title: item.title, stored: item.title.ru })),
  ...generalServices,
  otherService,
];

/** Values older versions of the form sent; still accepted (e.g. from a page cached before the update). */
const legacyValues: Record<string, string> = {
  "Diplom tarjimasi": "diploma",
  "Metrka tarjimasi": "birth-certificate",
  "Nikoh guvohnomasi tarjimasi": "marriage-certificate",
};

/** Finds the option for a form value: an option id, a stored value or a legacy value. */
export function findServiceOption(value: string | null | undefined): ServiceOption | undefined {
  if (!value) return undefined;
  const id = legacyValues[value] ?? value;
  return serviceOptions.find((o) => o.id === id) ?? serviceOptions.find((o) => o.stored === value);
}

export function isServiceOptionId(value: string | null | undefined): value is string {
  return !!value && serviceOptions.some((o) => o.id === value);
}
