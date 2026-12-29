"use client";

import { Phone, MapPin, Send } from "lucide-react";
import { company } from "@/data/company";
import { formatPhone } from "@/lib/utils/formatPhone";
import { useLocale } from "@/i18n/LocaleContext";

export default function ContactSection() {
  const { t } = useLocale();
  const officeLabels = [t.contacts.namangan, t.contacts.tashkent];

  return (
    <section id="contacts" className="py-[var(--section-gap)]">
      <div className="container">
        <div className="grid lg:grid-cols-12 gap-x-8 gap-y-5 items-end">
          <h2 className="lg:col-span-6 text-ink">{t.contacts.title}</h2>
          <p className="lg:col-span-5 lg:col-start-8 lead text-ink-2">{t.contacts.subtitle}</p>
        </div>

        <div className="mt-12 grid md:grid-cols-2 gap-x-8 gap-y-12">
          {company.offices.map((office, idx) => (
            <div key={office.city} className="rule-top pt-6">
              <h3 className="text-ink">{officeLabels[idx] ?? office.label}</h3>
              <a href={`tel:${office.phone}`} className="mt-4 block font-display text-[clamp(1.75rem,2vw+1rem,2.75rem)] leading-tight text-ink hover:text-accent transition-colors num">
                {formatPhone(office.phone)}
              </a>
              <p className="mt-2 text-ink-2">{company.workingHours}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                <a href={`tel:${office.phone}`} className="btn">
                  <Phone aria-hidden="true" className="w-4 h-4" />
                  {t.contacts.call}
                </a>
                <a href={office.mapUrl} target="_blank" rel="noopener noreferrer" className="btn--plain">
                  <MapPin aria-hidden="true" className="w-4 h-4" />
                  {t.contacts.map}
                </a>
                <a href={company.socialLinks.telegram} target="_blank" rel="noopener noreferrer" className="btn--plain !text-telegram">
                  <Send aria-hidden="true" className="w-4 h-4" />
                  Telegram
                </a>
              </div>
            </div>
          ))}
        </div>

        <dl className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 border-t border-rule">
          {[
            ["Email", <a key="e" href={`mailto:${company.email}`} className="link break-all">{company.email}</a>],
            ["Telegram", <a key="t" href={company.socialLinks.telegram} target="_blank" rel="noopener noreferrer" className="link">@linguatranslate1</a>],
            ["Instagram", <a key="i" href={company.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="link">@lingua_translation1</a>],
            [t.contacts.hours, <span key="h">{company.workingHours}</span>],
          ].map(([label, value]) => (
            <div key={String(label)} className="py-5 sm:pr-6 border-b border-rule">
              <dt className="small">{label}</dt>
              <dd className="mt-1 font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
