"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/LocaleContext";
import { localizedPath } from "@/i18n/routes";

const slugs = [
  "/notarial-tarjima",
  "/apostil",
  "/diplom-tarjimasi",
  "/metrka-tarjimasi",
  "/tibbiy-hujjatlar-tarjimasi",
  "/notarial-tarjima",
];

export default function Services() {
  const { t, locale } = useLocale();

  return (
    <section id="services" className="py-[var(--section-gap-s)]">
      <div className="container grid lg:grid-cols-12 gap-x-8 gap-y-10">
        <div className="lg:col-span-4">
          <h2 className="text-ink">{t.services.title}</h2>
          <p className="lead mt-5 text-ink-2">{t.services.subtitle}</p>
        </div>
        <ul className="lg:col-span-8 rule-top">
          {t.services.items.map((service, i) => (
            <li key={service.title} className="border-b border-rule">
              <Link
                href={localizedPath(slugs[i] ?? "/notarial-tarjima", locale)}
                className="group grid sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-8 gap-y-2 py-6 sm:py-7"
              >
                <h3 className="text-ink group-hover:text-accent transition-colors">{service.title}</h3>
                <p className="text-ink-2 leading-relaxed">
                  {service.description} <span className="link font-semibold text-ink whitespace-nowrap">{t.services.learnMore}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
