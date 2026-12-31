"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { company } from "@/data/company";
import { orderableItems, parsePrice } from "@/data/priceList";
import { useLocale } from "@/i18n/LocaleContext";
import type { Locale } from "@/i18n/config";

// The documents people order most, in the order of the price list.
const POPULAR = ["english-notarial", "diploma", "marriage-certificate", "criminal-record"];

// Google rating as given by the owner; update both numbers together when they change.
const GOOGLE_RATING = { value: 4.7, count: 20 };
// The Google Business Profile of the Namangan office (its share link in company.ts).
const GOOGLE_REVIEWS_URL = company.offices[0]?.mapUrl;

/**
 * A real photo of the office or of a staff member with finished documents. No stock images.
 * Put the file at /public/office/hero.jpg (about 1200×900, landscape) and set the path here, e.g.
 * { src: "/office/hero.jpg", width: 1200, height: 900, alt: { ru: "…", uz: "…", en: "…" } }.
 * While it is undefined the hero shows no photo.
 */
const HERO_PHOTO: { src: string; width: number; height: number; alt: Record<Locale, string> } | undefined = undefined;

const UI = {
  ru: {
    send: "Отправить фото документа",
    call: "Позвонить",
    promise: `Ответим в течение 15 минут в рабочее время (${company.workingHours})`,
    priceValue: (m: string) => `от ${m}`,
    priceLabel: "перевод документа",
    termValue: "от 2–3 часов",
    termLabel: "перевод на английский",
    ratingLabel: "в Google",
    reviews: "отзывов",
    well: "Популярные документы",
    orderFor: "Заказать за",
    all: "Все цены",
  },
  uz: {
    send: "Hujjat rasmini yuborish",
    call: "Qo'ng'iroq qilish",
    promise: `Ish vaqtida (${company.workingHours}) 15 daqiqa ichida javob beramiz`,
    priceValue: (m: string) => `${m}dan`,
    priceLabel: "hujjat tarjimasi",
    termValue: "2–3 soatdan",
    termLabel: "ingliz tiliga tarjima",
    ratingLabel: "Google'da",
    reviews: "ta sharh",
    well: "Ko'p so'raladigan hujjatlar",
    orderFor: "Buyurtma berish:",
    all: "Barcha narxlar",
  },
  en: {
    send: "Send a photo of your document",
    call: "Call",
    promise: `We reply within 15 minutes during working hours (${company.workingHours})`,
    priceValue: (m: string) => `from ${m}`,
    priceLabel: "document translation",
    termValue: "from 2–3 hours",
    termLabel: "translation into English",
    ratingLabel: "on Google",
    reviews: "reviews",
    well: "Popular documents",
    orderFor: "Order for",
    all: "All prices",
  },
} as const;

function price(p: string, l: Locale) {
  return l === "ru" ? p.replace("so'm", "сум") : l === "en" ? p.replace("so'm", "UZS") : p;
}

function money(n: number, l: Locale) {
  const digits = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return l === "ru" ? `${digits} сум` : l === "en" ? `${digits} UZS` : `${digits} so'm`;
}

// The cheapest translation in the price list (60 000 today), so the hero never disagrees with the prices.
const MIN_PRICE = Math.min(...orderableItems.map((i) => parsePrice(i.regularPrice) ?? Infinity));

export default function Hero() {
  const { t, locale } = useLocale();
  const l = locale as Locale;
  const ui = UI[l] ?? UI.ru;
  const items = POPULAR.map((id) => orderableItems.find((i) => i.id === id)).filter((i) => i !== undefined);
  const [picked, setPicked] = useState(items[0]?.id ?? "");
  const current = items.find((i) => i.id === picked) ?? items[0];
  const phone = company.offices[0]?.phone;
  const rating = l === "en" ? String(GOOGLE_RATING.value) : String(GOOGLE_RATING.value).replace(".", ",");

  const facts = [
    { value: ui.priceValue(money(MIN_PRICE, l)), label: ui.priceLabel },
    { value: ui.termValue, label: ui.termLabel },
    { value: `${rating} ${ui.ratingLabel}`, label: `${GOOGLE_RATING.count} ${ui.reviews}`, href: GOOGLE_REVIEWS_URL },
  ];

  return (
    <section id="hero" className="pt-[var(--nav-height)] lg:min-h-[100svh] flex items-center">
      <div className="container w-full py-8 sm:py-14 lg:py-12">
        <div className="grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-10 lg:gap-20 items-center">
          <div>
            <h1 className="text-ink text-display-s max-w-[18ch]">{t.hero.title}</h1>
            <p className="lead mt-4 sm:mt-6 text-ink-2">{t.hero.subtitle}</p>

            <dl className="mt-6 sm:mt-8 grid grid-cols-3 max-w-[36rem] border-y border-rule divide-x divide-rule">
              {facts.map((f) => (
                <div key={f.label} className="py-3 px-3 first:pl-0 sm:px-5">
                  <dt className="font-display text-[clamp(1rem,0.6vw+0.8rem,1.375rem)] leading-tight text-ink num">{f.value}</dt>
                  <dd className="small mt-1">
                    {f.href ? (
                      <a href={f.href} target="_blank" rel="noopener noreferrer" className="link">
                        {f.label}
                      </a>
                    ) : (
                      f.label
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
              <Link href="/buyurtma" className="btn">
                {ui.send}
              </Link>
              {phone && (
                <a href={`tel:${phone}`} className="btn--plain">
                  <Phone aria-hidden="true" className="w-4 h-4" />
                  {ui.call}
                </a>
              )}
            </div>
            <p className="small mt-3">{ui.promise}</p>
          </div>

          <div className="grid gap-6">
            {HERO_PHOTO && (
              <Image
                src={HERO_PHOTO.src}
                width={HERO_PHOTO.width}
                height={HERO_PHOTO.height}
                alt={HERO_PHOTO.alt[l]}
                sizes="(min-width: 1024px) 40vw, 100vw"
                fetchPriority="high"
                className="w-full h-auto border border-rule"
              />
            )}
            {current && (
              <div className="well outline-rule p-5 sm:p-7">
                <h2 className="!text-[clamp(1.25rem,0.8vw+1rem,1.5rem)] text-ink pb-3 border-b border-rule">{ui.well}</h2>
                <fieldset className="mt-1">
                  <legend className="visually-hidden">{ui.well}</legend>
                  {items.map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-center gap-4 py-3 border-b border-rule cursor-pointer transition-colors ${
                        item.id === current.id ? "text-ink" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      <input
                        type="radio"
                        name="hero-doc"
                        value={item.id}
                        checked={item.id === current.id}
                        onChange={() => setPicked(item.id)}
                        className="w-4 h-4 accent-[var(--color-ink)] flex-shrink-0"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium leading-snug">{item.title[l]}</span>
                        <span className="block small mt-0.5">{item.duration[l]}</span>
                      </span>
                      <span className="font-display text-lg whitespace-nowrap num">{price(item.regularPrice, l)}</span>
                    </label>
                  ))}
                </fieldset>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
                  <Link href={`/buyurtma?item=${current.id}`} className="btn--plain">
                    {ui.orderFor} {price(current.regularPrice, l)}
                  </Link>
                  <a href="#prices" className="btn--plain text-ink-2">
                    {ui.all}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
