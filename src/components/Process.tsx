"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/LocaleContext";

export default function Process() {
  const { t } = useLocale();

  return (
    <section id="process" className="band-ink py-[var(--section-gap-s)]">
      <div className="container">
        <div className="grid lg:grid-cols-12 gap-x-8 gap-y-5 items-end">
          <h2 className="lg:col-span-6 text-paper-2">{t.process.title}</h2>
          <p className="lg:col-span-5 lg:col-start-8 lead text-paper-3">{t.process.subtitle}</p>
        </div>
        <ol className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {t.process.steps.map((step, idx) => (
            <li key={idx} className="border-t border-muted pt-6">
              <span aria-hidden="true" className="block font-display text-[3.5rem] leading-none text-paper-3 num">
                {idx + 1}
              </span>
              <h3 className="mt-5 text-paper-2">{step.title}</h3>
              <p className="mt-3 text-paper-3 leading-relaxed">{step.description}</p>
            </li>
          ))}
        </ol>
        <Link href="/buyurtma" className="btn mt-14">
          {t.process.startNow}
        </Link>
      </div>
    </section>
  );
}
