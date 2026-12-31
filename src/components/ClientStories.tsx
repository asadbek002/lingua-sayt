"use client";

import { useLocale } from "@/i18n/LocaleContext";
import { clientStories } from "@/data/clientStories";

const TEXT = {
  ru: {
    title: "Истории клиентов",
    days: (n: number) => `${n} ${plural(n, ["рабочий день", "рабочих дня", "рабочих дней"])}`,
    office: { namangan: "Наманган", tashkent: "Ташкент" },
  },
  uz: {
    title: "Mijozlar hikoyalari",
    days: (n: number) => `${n} ish kuni`,
    office: { namangan: "Namangan", tashkent: "Toshkent" },
  },
  en: {
    title: "Client stories",
    days: (n: number) => `${n} working ${n === 1 ? "day" : "days"}`,
    office: { namangan: "Namangan", tashkent: "Tashkent" },
  },
} as const;

function plural(n: number, forms: [string, string, string]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

// Concrete, client-approved stories (document, country, days). Renders nothing until src/data/clientStories.ts has one.
export default function ClientStories() {
  const { locale } = useLocale();
  const stories = clientStories.filter((s) => s.consent);
  if (stories.length === 0) return null;
  const t = TEXT[locale] ?? TEXT.ru;

  return (
    <div className="mt-16">
      <h3 className="text-ink">{t.title}</h3>
      <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
        {stories.map((s, i) => (
          <li key={i} className="border-t border-rule py-6">
            <p className="font-display text-[clamp(1.25rem,0.6vw+1rem,1.5rem)] leading-snug text-ink">
              {s.document[locale]} → {s.country[locale]}
            </p>
            <p className="mt-2 small num">
              {t.days(s.days)} · {t.office[s.city]}
            </p>
            {s.quote && <blockquote className="mt-4 text-ink-2 leading-relaxed">{locale === "en" ? `“${s.quote[locale]}”` : `«${s.quote[locale]}»`}</blockquote>}
            {s.name && <p className="mt-3 small">{s.name}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
