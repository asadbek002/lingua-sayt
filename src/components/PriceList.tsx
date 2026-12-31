"use client";

import { useState } from "react";
import Link from "next/link";
import { priceList, orderableItems, itemMarks } from "@/data/priceList";
import { useLocale } from "@/i18n/LocaleContext";
import type { Locale } from "@/i18n/config";

type Tab = "regular" | "partner";

function price(p: string, l: Locale) {
  return l === "ru" ? p.replace("so'm", "сум") : l === "en" ? p.replace("so'm", "UZS") : p;
}

export default function PriceList() {
  const [activeTab, setActiveTab] = useState<Tab>("regular");
  const { t, locale } = useLocale();
  const l = locale as Locale;

  const orderable = new Set(orderableItems.map((i) => i.id));
  const categories = [...new Map(priceList.map((item) => [item.category[l], item.category[l]])).keys()];

  return (
    <section id="prices" className="py-[var(--section-gap-s)] bg-paper-2 border-y border-rule">
      <div className="container">
        <div className="grid lg:grid-cols-12 gap-x-8 gap-y-6 items-end">
          <div className="lg:col-span-7">
            <h2 className="text-ink">{t.prices.title}</h2>
            <p className="lead mt-5 text-ink-2">{t.prices.subtitle}</p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <div className="inline-grid grid-cols-2 border-2 border-ink rounded-pill p-1" role="tablist">
              {(["regular", "partner"] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`min-h-11 px-5 rounded-pill text-sm font-semibold whitespace-nowrap transition-colors ${
                    activeTab === tab ? "bg-ink text-paper-2" : "text-ink-2 hover:text-ink active:bg-paper-3"
                  }`}
                >
                  {tab === "regular" ? t.prices.regularClients : t.prices.partners}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 grid lg:grid-cols-2 gap-x-16 gap-y-12">
          {categories.map((catLabel) => {
            const items = priceList.filter((item) => item.category[l] === catLabel);
            return (
              <div key={catLabel}>
                <h3 className="text-ink pb-3 border-b-2 border-ink">{catLabel}</h3>
                <table className="w-full text-left">
                  <thead className="visually-hidden">
                    <tr>
                      <th>{catLabel}</th>
                      <th>{t.prices.duration}</th>
                      <th>{t.prices.price}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => {
                      const canOrder = activeTab === "regular" && orderable.has(item.id);
                      return (
                        <tr key={item.id} className="border-b border-rule align-baseline">
                          <td className="py-4 pr-4">
                            <span className="block font-medium text-ink leading-snug">{item.title[l]}</span>
                            <span className="block text-sm text-ink-2 mt-1">
                              {item.duration[l]}
                              {activeTab === "partner" && item.partnerSecondCopyPrice && (
                                <>
                                  <br />
                                  {t.prices.secondCopy}: <span className="num">{price(item.partnerSecondCopyPrice, l)}</span>
                                </>
                              )}
                            </span>
                            {itemMarks(item, l).map((line) => (
                              <span key={line} className="block small mt-1">
                                {line}
                              </span>
                            ))}
                          </td>
                          <td className="py-4 text-right whitespace-nowrap">
                            <span className="block font-display text-xl text-ink num">
                              {price(activeTab === "regular" ? item.regularPrice : item.partnerPrice, l)}
                            </span>
                            {canOrder && (
                              <Link href={`/buyurtma?item=${item.id}`} className="link small !text-ink font-semibold">
                                {t.prices.orderBtn}
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid lg:grid-cols-12 gap-x-8 gap-y-6 items-center">
          <p className="lg:col-span-7 text-ink-2 max-w-[65ch]">
            {t.prices.note} {t.prices.exactPrice}
          </p>
          <div className="lg:col-span-5 lg:justify-self-end flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link href="/buyurtma" className="btn">
              {t.prices.orderOnline}
            </Link>
            <a href="#application" className="btn--plain">
              {t.prices.askPriceBtn}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
