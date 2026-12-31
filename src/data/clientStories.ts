import type { Locale } from "@/i18n/config";

type Localized = Record<Locale, string>;

export interface ClientStory {
  /** The document that was translated, e.g. { ru: "Диплом бакалавра", uz: "Bakalavr diplomi", en: "Bachelor's diploma" } */
  document: Localized;
  /** Where the document was used, e.g. { ru: "Южная Корея", uz: "Janubiy Koreya", en: "South Korea" } */
  country: Localized;
  /** Working days from receiving the documents to handing over the finished package */
  days: number;
  /** The office that did the work */
  city: "namangan" | "tashkent";
  /** The client's own words, only as they wrote or approved them */
  quote?: Localized;
  /** First name or initials, only with the client's permission */
  name?: string;
  /** true only when the client agreed in writing (e.g. in Telegram) that the story may be published */
  consent: boolean;
}

/**
 * Real client stories for the "Client stories" block under the reviews.
 * Empty on purpose: the block renders nothing until a real, approved story is added — never invent one.
 *
 * To add a story: take a finished order, ask the client for permission to publish it, then add an entry, e.g.
 *   {
 *     document: { ru: "…", uz: "…", en: "…" },
 *     country: { ru: "…", uz: "…", en: "…" },
 *     days: 3,
 *     city: "namangan",
 *     consent: true,
 *   },
 * Entries with consent: false are kept for the record but not shown. Three to five stories work best.
 */
export const clientStories: ClientStory[] = [];
