import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import { ChevronRight, Check, Phone } from "lucide-react";
import { company } from "@/data/company";
import type { Locale } from "@/i18n/config";
import { localizedPath } from "@/i18n/routes";
import { getServiceDef, serviceLabel } from "@/data/servicePages";
import { serviceSchema, faqSchema, breadcrumbSchema } from "@/lib/seo/jsonLd";
import { notFound } from "next/navigation";
import Link from "next/link";
import { priceList, orderableItems } from "@/data/priceList";

const UI = {
  ru: { prices: "Прайс-лист", doc: "Документ", price: "Цена", term: "Срок", order: "Заказать онлайн", home: "Главная", cta: "Оставить заявку", call: "Позвонить", benefits: "Преимущества", faq: "Часто задаваемые вопросы", other: "Другие услуги" },
  uz: { prices: "Narxlar ro'yxati", doc: "Hujjat", price: "Narx", term: "Muddat", order: "Onlayn buyurtma", home: "Bosh sahifa", cta: "Ariza qoldirish", call: "Qo'ng'iroq", benefits: "Afzalliklar", faq: "Ko'p so'raladigan savollar", other: "Boshqa xizmatlar" },
  en: { prices: "Price list", doc: "Document", price: "Price", term: "Turnaround", order: "Order online", home: "Home", cta: "Send a request", call: "Call", benefits: "Benefits", faq: "Frequently asked questions", other: "Other services" },
} as const;

/** The online-order page promises ordering and paying online, so its primary button says so. */
const ORDER_AND_PAY = { ru: "Заказать и оплатить онлайн", uz: "Onlayn buyurtma va to'lov", en: "Order and pay online" } as const;
const ORDER_AND_PAY_SLUGS = ["onlayn-notarial-tarjima"];

function formatPrice(price: string, lang: Locale) {
  return lang === "ru" ? price.replace("so'm", "сум") : lang === "en" ? price.replace("so'm", "UZS") : price;
}

export default function ServicePage({ slug, lang }: { slug: string; lang: Locale }) {
  const def = getServiceDef(slug);
  if (!def) notFound();
  const copy = def.copy[lang];
  const ui = UI[lang];

  const breadcrumbs = [
    { name: ui.home, url: localizedPath("/", lang) },
    { name: copy.label, url: localizedPath(`/${slug}`, lang) },
  ];
  const jsonLd = [
    serviceSchema(copy.serviceName, copy.intro, lang),
    faqSchema(copy.faqs),
    breadcrumbSchema(breadcrumbs),
  ];

  const phone = company.offices[0]?.phone;
  const priceItem = orderableItems.some((i) => i.id === def.priceItem) ? def.priceItem : undefined;
  const orderHref = priceItem ? `/buyurtma?item=${priceItem}` : "/buyurtma";
  const orderLabel = ORDER_AND_PAY_SLUGS.includes(slug) ? ORDER_AND_PAY[lang] : ui.order;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main className="pt-[var(--nav-height)]">
        {/* Hero */}
        <section className="py-10 sm:py-16 lg:py-20">
          <div className="container">
            <nav className="flex flex-wrap items-center gap-1 small mb-8" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb.url} className="flex items-center gap-1">
                  {idx > 0 && <ChevronRight aria-hidden="true" className="w-3 h-3" />}
                  {idx === breadcrumbs.length - 1 ? (
                    <span className="text-ink-2">{crumb.name}</span>
                  ) : (
                    <a href={crumb.url} className="link">
                      {crumb.name}
                    </a>
                  )}
                </span>
              ))}
            </nav>

            <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 lg:gap-20 items-start">
              <div>
                <h1 className="text-ink !text-[clamp(2.25rem,3.6vw+1rem,4.25rem)]">{copy.h1}</h1>
                <p className="lead mt-6 text-ink-2">{copy.intro}</p>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
                  <Link href={orderHref} className="btn">
                    {orderLabel}
                  </Link>
                  <a href="#application" className="btn--plain">
                    {ui.cta}
                  </a>
                  {phone && (
                    <a href={`tel:${phone}`} className="btn--plain">
                      <Phone aria-hidden="true" className="w-4 h-4" />
                      {ui.call}
                    </a>
                  )}
                </div>
              </div>
              <div className="well p-6 sm:p-8">
                <h2 className="!text-[clamp(1.375rem,1vw+1rem,1.75rem)] text-ink pb-4 border-b border-gold">{ui.benefits}</h2>
                <ul>
                  {copy.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 py-3.5 border-b border-dotted border-gold last:border-0">
                      <Check aria-hidden="true" className="w-4 h-4 mt-1 text-accent flex-shrink-0" />
                      <span className="text-ink">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Article */}
        <section className="py-[var(--section-gap-s)] bg-paper-2 border-y border-rule">
          <div className="container">
            {copy.sections.map((section) => (
              <div key={section.heading} className="grid lg:grid-cols-12 gap-x-8 gap-y-4 py-10 first:pt-0 last:pb-0 border-b border-rule last:border-0">
                <h2 className="lg:col-span-5 text-ink !text-[clamp(1.75rem,1.6vw+1rem,2.75rem)]">{section.heading}</h2>
                <div className="lg:col-span-6 lg:col-start-7 space-y-4">
                  {section.paragraphs.map((p, i) => (
                    <p key={i} className="text-ink-2 leading-relaxed max-w-[65ch]">{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {def.priceTable && (
          <section className="py-[var(--section-gap-s)]" id="price-table">
            <div className="container">
              <h2 className="text-ink">{ui.prices}</h2>
              <table className="mt-10 w-full text-left border-t-2 border-ink">
                <thead>
                  <tr className="border-b border-rule">
                    <th className="py-3 pr-4 small font-semibold">{ui.doc}</th>
                    <th className="py-3 pr-4 small font-semibold hidden sm:table-cell">{ui.term}</th>
                    <th className="py-3 small font-semibold text-right whitespace-nowrap">{ui.price}</th>
                  </tr>
                </thead>
                <tbody>
                  {priceList.map((item) => (
                    <tr key={item.id} className="border-b border-dotted border-gold align-baseline">
                      <td className="py-4 pr-4 text-ink font-medium">
                        {item.title[lang]}
                        <span className="block sm:hidden small mt-1">{item.duration[lang]}</span>
                      </td>
                      <td className="py-4 pr-4 text-ink-2 hidden sm:table-cell">{item.duration[lang]}</td>
                      <td className="py-4 text-right font-display text-xl text-ink whitespace-nowrap num">{formatPrice(item.regularPrice, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Link href={orderHref} className="btn mt-10">
                {orderLabel}
              </Link>
            </div>
          </section>
        )}

        <ContactForm defaultService={def.formService ?? def.priceItem} />

        {/* FAQ */}
        <section className="py-[var(--section-gap-s)]">
          <div className="container grid lg:grid-cols-12 gap-x-8 gap-y-10">
            <h2 className="lg:col-span-4 text-ink">{ui.faq}</h2>
            <div className="lg:col-span-8 rule-top">
              {copy.faqs.map((faq) => (
                <details key={faq.question} className="group border-b border-rule">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-6 py-6 font-display text-[clamp(1.125rem,0.6vw+1rem,1.5rem)] leading-snug text-ink hover:text-accent transition-colors">
                    {faq.question}
                    <ChevronRight aria-hidden="true" className="w-5 h-5 text-muted group-open:rotate-90 transition-transform flex-shrink-0" />
                  </summary>
                  <p className="pb-6 text-ink-2 leading-relaxed max-w-[65ch]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Related Services */}
        <section className="pb-[var(--section-gap-s)]">
          <div className="container">
            <h2 className="text-ink !text-[clamp(1.5rem,1vw+1rem,2.25rem)]">{ui.other}</h2>
            <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-rule">
              {def.related.map((rel) => (
                <li key={rel} className="border-b border-rule">
                  <a href={localizedPath(`/${rel}`, lang)} className="block py-4 font-medium text-ink hover:text-accent transition-colors">
                    {serviceLabel(rel, lang)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
