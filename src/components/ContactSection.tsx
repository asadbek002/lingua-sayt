"use client";

import { Phone, MapPin, Send, Navigation } from "lucide-react";
import { company, directionsUrl } from "@/data/company";
import { formatPhone } from "@/lib/utils/formatPhone";
import { useLocale } from "@/i18n/LocaleContext";

export default function ContactSection() {
  const { t, locale } = useLocale();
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
              <address className="mt-4 not-italic">
                <span className="block small">{t.contacts.address}</span>
                <span className="mt-1 block text-lg font-medium text-ink">{office.address[locale] ?? office.address.ru}</span>
                {office.landmark && (
                  <span className="mt-2 block text-ink-2">
                    <span className="text-muted">{t.contacts.landmark}: </span>
                    {office.landmark[locale] ?? office.landmark.ru}
                  </span>
                )}
              </address>
              <a href={`tel:${office.phone}`} className="mt-5 block font-display text-[clamp(1.75rem,2vw+1rem,2.75rem)] leading-tight text-ink hover:text-accent transition-colors num">
                {formatPhone(office.phone)}
              </a>
              <p className="mt-2 text-ink-2">{company.workingHours}</p>
              {office.entrancePhoto && (
                <figure className="mt-6">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a plain photo from /public, no sizing pipeline needed */}
                  <img
                    src={office.entrancePhoto}
                    alt={`${t.contacts.entrance}: ${officeLabels[idx] ?? office.label}, ${office.address[locale] ?? office.address.ru}`}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover border border-rule"
                  />
                  <figcaption className="mt-2 small">{t.contacts.entrance}</figcaption>
                </figure>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                <a href={`tel:${office.phone}`} className="btn btn--ink">
                  <Phone aria-hidden="true" className="w-4 h-4" />
                  {t.contacts.call}
                </a>
                <a href={directionsUrl(office)} target="_blank" rel="noopener noreferrer" className="btn--plain">
                  <Navigation aria-hidden="true" className="w-4 h-4" />
                  {t.contacts.route}
                </a>
                <a href={company.socialLinks.telegram} target="_blank" rel="noopener noreferrer" className="btn--plain !text-telegram">
                  <Send aria-hidden="true" className="w-4 h-4" />
                  Telegram
                </a>
              </div>
              <a href={office.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 min-h-11 small link">
                <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
                {t.contacts.map}
              </a>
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
