import type { Locale } from "@/i18n/config";

export interface ServiceCopy {
  /** Short name: breadcrumbs and "other services" links */
  label: string;
  /** <title> without the brand (the root layout template appends it) */
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  serviceName: string;
  benefits: string[];
  sections: { heading: string; paragraphs: string[] }[];
  faqs: { question: string; answer: string }[];
}

export interface ServiceDef {
  /** URL segment, identical in every language: /apostil, /uz/apostil, /en/apostil */
  slug: string;
  /** slugs of related services */
  related: string[];
  /** Show the full price list (regular prices) as a table after the article */
  priceTable?: boolean;
  /** Price list id (data/priceList.ts) of the document this page is about: "Order online" opens /buyurtma?item=<id>
   *  and the request form preselects it. Only for orderable price list items. */
  priceItem?: string;
  /** Request form option id (data/serviceOptions.ts) to preselect when the page has no price list item
   *  (passport, apostille, ...). Defaults to priceItem. */
  formService?: string;
  copy: Record<Locale, ServiceCopy>;
}
