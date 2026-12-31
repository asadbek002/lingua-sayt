"use client";

import Link from "next/link";
import { Send } from "lucide-react";
import InstagramIcon from "@/components/icons/InstagramIcon";
import { company } from "@/data/company";
import { useLocale } from "@/i18n/LocaleContext";
import { BrandLogo } from "@/components/Header";
import { formatPhone } from "@/lib/utils/formatPhone";
import { localizedPath } from "@/i18n/routes";
import { serviceLabel } from "@/data/servicePages";

// Extra internal links (cities and languages) so every service page is reachable from every page
const EXTRA_LINKS = ["tarjima-narxlari", "koreya-uchun-hujjatlar", "onlayn-notarial-tarjima", "notarial-tarjima-toshkent", "notarial-tarjima-namangan", "pasport-tarjimasi", "sudlanmaganlik-malumotnomasi-tarjimasi", "haydovchilik-guvohnomasi-tarjimasi", "apostil-namangan", "apostil-tashkent", "apostil-diplom", "tarjima-namangan", "tarjima-tashkent", "ingliz-tiliga-tarjima", "koreys-tiliga-tarjima", "rus-tiliga-tarjima", "uzbek-tiliga-tarjima"];

export default function Footer() {
  const { t, locale } = useLocale();
  const officeLabels = [t.contacts.namangan, t.contacts.tashkent];

  const links = [
    ...t.footer.serviceLinks.map((link) => ({ label: link.label, href: link.href })),
    ...EXTRA_LINKS.map((slug) => ({ label: serviceLabel(slug, locale), href: `/${slug}` })),
  ];

  return (
    <footer className="band-ink">
      <div className="container pt-16 pb-10">
        <div className="grid lg:grid-cols-12 gap-x-8 gap-y-10 pb-12 border-b border-gold/40">
          <div className="lg:col-span-5">
            <Link href={localizedPath("/", locale)} className="inline-block" aria-label="Lingua Translation">
              <BrandLogo dark />
            </Link>
            <p className="mt-6 font-display text-[clamp(1.5rem,1.2vw+1rem,2rem)] leading-snug text-paper-2 max-w-[24ch]">
              {t.footer.description}
            </p>
            <Link href={`${localizedPath("/", locale)}#application`} className="btn mt-8">
              {t.footer.apply}
            </Link>
          </div>

          <div className="lg:col-span-3 lg:col-start-7">
            <h2 className="!text-base !font-body font-semibold text-gold-2">{t.footer.officesHeading}</h2>
            {company.offices.map((office, idx) => (
              <div key={office.city} className="mt-4">
                <p className="font-semibold text-paper-2">{officeLabels[idx] ?? office.label}</p>
                <a href={`tel:${office.phone}`} className="block mt-1 text-paper-3 hover:text-paper-2 num transition-colors">
                  {formatPhone(office.phone)}
                </a>
                <a href={office.mapUrl} target="_blank" rel="noopener noreferrer" className="small !text-paper-3 underline underline-offset-4 decoration-gold/50 hover:!text-paper-2 transition-colors">
                  {t.footer.openMap}
                </a>
              </div>
            ))}
          </div>

          <div className="lg:col-span-3">
            <h2 className="!text-base !font-body font-semibold text-gold-2">{t.footer.contactsHeading}</h2>
            <a href={`mailto:${company.email}`} className="block mt-4 text-paper-3 hover:text-paper-2 break-all transition-colors">
              {company.email}
            </a>
            <p className="mt-2 text-paper-3">{company.workingHours}</p>
            <div className="mt-4 flex flex-col gap-2">
              <a href={company.socialLinks.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-paper-3 hover:text-paper-2 transition-colors">
                <Send aria-hidden="true" className="w-4 h-4" />
                Telegram
              </a>
              <a href={company.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-paper-3 hover:text-paper-2 transition-colors">
                <InstagramIcon aria-hidden="true" className="w-4 h-4" />
                Instagram
              </a>
            </div>
          </div>
        </div>

        <nav aria-label={t.footer.servicesHeading} className="py-10 border-b border-gold/40">
          <h2 className="!text-base !font-body font-semibold text-gold-2">{t.footer.servicesHeading}</h2>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-2.5">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={localizedPath(link.href, locale)} className="text-sm text-paper-3 hover:text-paper-2 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className="text-sm text-paper-3 hover:text-paper-2 transition-colors">
                {t.nav.blog}
              </Link>
            </li>
            <li>
              <Link href="/buyurtmam" className="text-sm text-paper-3 hover:text-paper-2 transition-colors">
                {t.nav.track}
              </Link>
            </li>
          </ul>
        </nav>

        <p className="pt-8 text-sm text-paper-3">
          © {new Date().getFullYear()} Lingua Translation. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
