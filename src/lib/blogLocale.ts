import type { Locale } from "@/i18n/config";

// The Russian version lives in the BlogPost row itself; uz/en are translations.
export const BLOG_LOCALES = ["ru", "uz", "en"] as const;
export const TRANSLATED_LOCALES = ["uz", "en"] as const;
export type TranslatedLocale = (typeof TRANSLATED_LOCALES)[number];

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogContent {
  title: string;
  description: string;
  content: string;
  faq: BlogFaq[] | null;
}

/** Plain, serializable post data handed from server components to the client views. */
export interface PublicPost {
  slug: string;
  publishedAt: string | null;
  updatedAt: string;
  base: BlogContent; // Russian
  translations: Partial<Record<TranslatedLocale, BlogContent>>;
}

export function parseFaq(value: unknown): BlogFaq[] | null {
  if (!Array.isArray(value)) return null;
  const items = value
    .filter((f): f is BlogFaq => !!f && typeof f.question === "string" && typeof f.answer === "string")
    .map((f) => ({ question: f.question, answer: f.answer }));
  return items.length ? items : null;
}

/** Picks the version for the visitor's language, falling back to Russian when it is not translated yet. */
export function pickContent(post: Pick<PublicPost, "base" | "translations">, locale: Locale): BlogContent {
  if (locale === "ru") return post.base;
  const tr = post.translations[locale as TranslatedLocale];
  return tr && tr.title && tr.content ? tr : post.base;
}

export function hasTranslation(post: Pick<PublicPost, "translations">, locale: Locale): boolean {
  if (locale === "ru") return true;
  const tr = post.translations[locale as TranslatedLocale];
  return !!(tr && tr.title && tr.content);
}

/**
 * Languages whose post lists show only posts actually written in that language — no Russian fallback.
 * English visitors cannot read Russian, so an untranslated card would look broken; with no English posts
 * the home-page blog block is hidden and the blog index shows its "coming soon" note.
 * Uzbek keeps the Russian fallback (most Uzbek readers also read Russian); add "uz" here to make it strict too.
 */
export const STRICT_LIST_LOCALES: readonly Locale[] = ["en"];

/** The posts to list for a language: all of them, or for a strict language only the translated ones. */
export function postsForLocale<T extends Pick<PublicPost, "translations">>(posts: T[], locale: Locale): T[] {
  return STRICT_LIST_LOCALES.includes(locale) ? posts.filter((p) => hasTranslation(p, locale)) : posts;
}
