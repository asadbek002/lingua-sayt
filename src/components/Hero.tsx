"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone } from "lucide-react";
import { company } from "@/data/company";
import { formatPhone } from "@/lib/utils/formatPhone";
import { orderableItems } from "@/data/priceList";
import { useLocale } from "@/i18n/LocaleContext";
import type { Locale } from "@/i18n/config";

// The documents people order most, in the order of the price list.
const POPULAR = ["english-notarial", "diploma", "marriage-certificate", "criminal-record"];

const UI = {
  ru: { well: "Популярные документы", order: "Заказать", all: "Все цены", call: "Позвонить", phones: "Телефоны офисов" },
  uz: { well: "Ko'p so'raladigan hujjatlar", order: "Buyurtma", all: "Barcha narxlar", call: "Qo'ng'iroq", phones: "Ofis telefonlari" },
  en: { well: "Popular documents", order: "Order", all: "All prices", call: "Call", phones: "Office phones" },
} as const;

function price(p: string, l: Locale) {
  return l === "ru" ? p.replace("so'm", "сум") : l === "en" ? p.replace("so'm", "UZS") : p;
}

export default function Hero() {
  const { t, locale } = useLocale();
  const l = locale as Locale;
  const ui = UI[l] ?? UI.ru;
  const items = POPULAR.map((id) => orderableItems.find((i) => i.id === id)).filter((i) => i !== undefined);
  const [picked, setPicked] = useState(items[0]?.id ?? "");
  const current = items.find((i) => i.id === picked) ?? items[0];
  const phone = company.offices[0]?.phone;

  return (
    <section id="hero" className="pt-[var(--nav-height)] lg:min-h-[100svh] flex items-center">
      <div className="container w-full py-10 sm:py-16 lg:py-12">
        <div className="grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-10 lg:gap-24 items-center">
          <div>
            <h1 className="text-ink">{t.hero.title}</h1>
            <p className="lead mt-5 sm:mt-6 text-ink-2">{t.hero.subtitle}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/buyurtma" className="btn">
                {t.nav.order}
              </Link>
              {phone && (
                <a href={`tel:${phone}`} className="btn--plain">
                  <Phone aria-hidden="true" className="w-4 h-4" />
                  {ui.call}
                </a>
              )}
              <a href="#application" className="btn--plain hidden sm:inline-flex">
                {t.hero.primaryButton}
              </a>
            </div>
          </div>

          {current && (
            <div className="well p-6 sm:p-9">
              <h2 className="!text-[clamp(1.375rem,1vw+1rem,1.75rem)] text-ink pb-4 border-b border-gold">{ui.well}</h2>
              <fieldset className="mt-2">
                <legend className="visually-hidden">{ui.well}</legend>
                {items.map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-center gap-4 py-3.5 border-b border-dotted border-gold cursor-pointer transition-colors ${
                      item.id === current.id ? "text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    <input
                      type="radio"
                      name="hero-doc"
                      value={item.id}
                      checked={item.id === current.id}
                      onChange={() => setPicked(item.id)}
                      className="w-4 h-4 accent-[var(--color-accent)] flex-shrink-0"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block font-medium leading-snug">{item.title[l]}</span>
                      <span className="block small mt-0.5">{item.duration[l]}</span>
                    </span>
                    <span className="font-display text-xl whitespace-nowrap num">{price(item.regularPrice, l)}</span>
                  </label>
                ))}
              </fieldset>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <Link href={`/buyurtma?item=${current.id}`} className="btn">
                  {ui.order}: {price(current.regularPrice, l)}
                </Link>
                <a href="#prices" className="btn--plain">
                  {ui.all}
                </a>
              </div>
              <div className="mt-6 pt-4 border-t border-rule grid grid-cols-2 gap-4">
                {company.offices.map((office) => (
                  <a key={office.city} href={`tel:${office.phone}`} className="group">
                    <span className="block small">{office.cityI18n[l] ?? office.city}</span>
                    <span className="block font-semibold num text-ink group-hover:text-accent transition-colors">{formatPhone(office.phone)}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
