"use client";

import { useLocale } from "@/i18n/LocaleContext";
import { company } from "@/data/company";

const TEXT = {
  ru: [
    { title: "Бесплатная правка", text: "Если вы нашли ошибку в переводе, мы исправим её бесплатно." },
    { title: "Ответ за 15 минут", text: `Отвечаем на заявки и сообщения в течение 15 минут в рабочее время (${company.workingHours}).` },
    { title: "Конфиденциальность", text: "Ваши документы не передаются третьим лицам." },
  ],
  uz: [
    { title: "Bepul tuzatish", text: "Tarjimada xato topsangiz, uni bepul tuzatamiz." },
    { title: "15 daqiqada javob", text: `Ish vaqtida (${company.workingHours}) ariza va xabarlarga 15 daqiqa ichida javob beramiz.` },
    { title: "Maxfiylik", text: "Hujjatlaringiz uchinchi shaxslarga berilmaydi." },
  ],
  en: [
    { title: "Free corrections", text: "If you find a mistake in the translation, we will fix it for free." },
    { title: "Reply within 15 minutes", text: `We answer requests and messages within 15 minutes during working hours (${company.workingHours}).` },
    { title: "Confidentiality", text: "Your documents are never shared with third parties." },
  ],
} as const;

export default function Guarantees() {
  const { locale } = useLocale();
  const items = TEXT[locale] ?? TEXT.ru;

  return (
    <section id="guarantees" className="py-[var(--section-gap-s)]">
      <div className="container">
        <div className="grid md:grid-cols-3 border-y-2 border-ink md:divide-x divide-rule">
          {items.map((item) => (
            <div key={item.title} className="py-8 md:px-8 first:md:pl-0 border-b border-rule md:border-b-0 last:border-b-0">
              <h3 className="text-ink">{item.title}</h3>
              <p className="mt-3 text-ink-2 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
