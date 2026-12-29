"use client";

import { useLocale } from "@/i18n/LocaleContext";

export default function Languages() {
  const { t } = useLocale();

  return (
    <section id="languages" className="py-[var(--section-gap-s)] bg-paper-2 border-y border-rule">
      <div className="container grid lg:grid-cols-12 gap-x-8 gap-y-10">
        <div className="lg:col-span-4">
          <h2 className="text-ink">{t.languages.title}</h2>
          <p className="lead mt-5 text-ink-2">{t.languages.subtitle}</p>
        </div>
        <ul className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 border-l border-t border-gold">
          {t.languages.items.map((lang) => (
            <li
              key={lang.code}
              className="border-r border-b border-gold px-5 py-6 sm:py-8 font-display text-[clamp(1.5rem,1.4vw+1rem,2.25rem)] leading-tight text-ink"
            >
              {lang.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
