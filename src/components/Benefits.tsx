"use client";

import { useLocale } from "@/i18n/LocaleContext";

export default function Benefits() {
  const { t } = useLocale();
  const offices = [
    [t.benefits.nameNamangan, t.benefits.subNamangan],
    [t.benefits.nameTashkent, t.benefits.subTashkent],
    [t.benefits.nameOnline, t.benefits.subOnline],
  ];

  return (
    <>
      {/* Benefits */}
      <section id="benefits" className="py-[var(--section-gap)]">
        <div className="container grid lg:grid-cols-12 gap-x-8 gap-y-12">
          <div className="lg:col-span-5">
            <h2 className="text-ink">{t.benefits.title}</h2>
            <div className="well outline-rule mt-10 p-6 sm:p-8">
              <h3 className="text-ink pb-3 border-b border-rule">{t.benefits.officeTitle}</h3>
              <dl>
                {offices.map(([name, sub]) => (
                  <div key={name} className="py-3.5 border-b border-rule last:border-0">
                    <dt className="font-semibold text-ink">{name}</dt>
                    <dd className="small mt-0.5">{sub}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7 rule-top self-start">
            {t.benefits.items.map((text, i) => (
              <li key={i} className="flex items-baseline gap-5 py-5 border-b border-rule">
                <span aria-hidden="true" className="font-display text-2xl text-muted num w-8 flex-shrink-0">
                  {i + 1}
                </span>
                <span className="font-display text-[clamp(1.25rem,1vw+0.9rem,1.625rem)] leading-snug text-ink">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Audience */}
      <section id="audience" className="pb-[var(--section-gap-s)]">
        <div className="container">
          <h2 className="text-ink">{t.benefits.audienceTitle}</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {t.benefits.audience.map((item) => (
              <div key={item.title} className="rule-top pt-5">
                <h3 className="text-ink">{item.title}</h3>
                <p className="mt-3 text-ink-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
