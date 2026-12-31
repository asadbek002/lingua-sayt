"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Send, ChevronDown, Check, Phone } from "lucide-react";
import { CONTACT_DOCK_HIDDEN } from "@/components/ContactButtons";
import { company } from "@/data/company";
import { useLocale } from "@/i18n/LocaleContext";
import { locales, localeLabels, localeLongLabels, type Locale } from "@/i18n/config";
import { isLocalizedPage, localizedPath, splitLocalePath } from "@/i18n/routes";

export function BrandLogo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 sm:gap-3">
      <span className={`relative flex-shrink-0 ${compact ? "w-9 h-9" : "w-9 h-9 sm:w-11 sm:h-11"}`}>
        <Image src="/images/logo-mark.png" alt="" fill sizes="44px" className="object-contain" priority={!dark} />
      </span>
      <span className="leading-none">
        <span className={`block text-xl font-extrabold tracking-tight ${dark ? "text-paper" : "text-ink"}`}>
          LINGUA
        </span>
        <span className={`block mt-1 text-[11px] font-semibold tracking-[0.22em] uppercase ${dark ? "text-gold-2" : "text-accent"}`}>
          Translation
        </span>
      </span>
    </span>
  );
}

const SHORT_ORDER: Record<string, string> = { ru: "Заказать", uz: "Buyurtma", en: "Order" };

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { t, locale, setLocale } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const langRef = useRef<HTMLDivElement>(null);

  // Close the language menu on any click outside it or on Escape.
  useEffect(() => {
    if (!langOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!langRef.current?.contains(e.target as Node)) setLangOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLangOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  // Section anchors live on the home page; from any other page link back to them.
  const { path } = splitLocalePath(pathname);
  const home = localizedPath("/", locale);
  const anchor = (id: string) => (path === "/" ? `#${id}` : `${home}#${id}`);

  const navLinks = [
    { label: t.nav.services, href: anchor("services") },
    { label: t.nav.prices, href: anchor("prices") },
    { label: t.nav.languages, href: anchor("languages") },
    { label: t.nav.process, href: anchor("process") },
    { label: t.nav.benefits, href: anchor("benefits") },
    { label: t.nav.blog, href: "/blog" },
    { label: t.nav.contacts, href: anchor("contacts") },
  ];

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLocale = (l: Locale) => {
    setLocale(l);
    setLangOpen(false);
    // Home and service pages have a URL per language; everything else switches in place.
    if (isLocalizedPage(path) && l !== locale) router.push(localizedPath(path, l));
  };

  const LangSwitch = (
    <div className="relative" ref={langRef}>
      <button
        onClick={() => setLangOpen(!langOpen)}
        aria-haspopup="listbox"
        aria-expanded={langOpen}
        className="flex items-center gap-1 h-11 px-3 text-sm font-semibold text-ink border border-rule rounded-pill hover:border-ink-2 active:bg-paper-3 transition-colors"
      >
        {localeLabels[locale]}
        <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 text-muted transition-transform ${langOpen ? "rotate-180" : ""}`} />
      </button>
      {langOpen && (
        <div className="absolute right-0 top-full mt-2 bg-paper-2 border-2 border-ink shadow-card p-1 z-50 min-w-[170px]" role="listbox">
          {locales.map((l) => (
            <button
              key={l}
              role="option"
              aria-selected={l === locale}
              onClick={() => handleLocale(l)}
              className={`w-full text-left px-3 py-2.5 text-sm hover:bg-paper-3 active:bg-paper transition-colors flex items-center gap-2.5 ${
                l === locale ? "text-accent font-semibold" : "text-ink-2"
              }`}
            >
              <span className="w-6 text-xs font-bold text-muted">{localeLabels[l]}</span>
              <span className="flex-1">{localeLongLabels[l]}</span>
              {l === locale && <Check aria-hidden="true" className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // Below lg the bottom contact bar carries "Call"; where that bar is hidden (order and payment pages) the header keeps a phone link.
  const phone = CONTACT_DOCK_HIDDEN.test(pathname) ? company.phones[0]?.phone : undefined;

  return (
    // Solid paper with a hairline: page text must never show through the logo and menu while scrolling.
    <header className="fixed top-0 left-0 right-0 z-50 bg-paper border-b border-rule">
      <div className="container">
        <div className="flex items-center justify-between gap-4 h-[var(--nav-height)]">
          <Link href={home} className="flex-shrink-0" aria-label="Lingua Translation" onClick={() => setMenuOpen(false)}>
            <BrandLogo />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-5" aria-label="Main">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="py-2 text-[15px] font-medium text-ink-2 hover:text-accent underline-offset-8 hover:underline decoration-2 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">{LangSwitch}</span>
            <Link
              href="/buyurtmam"
              className="hidden lg:inline-flex items-center h-11 px-2 text-[15px] font-medium text-ink-2 hover:text-accent transition-colors whitespace-nowrap"
            >
              {t.nav.track}
            </Link>
            {phone && (
              <a
                href={`tel:${phone}`}
                aria-label={t.contacts.call}
                className="lg:hidden flex w-11 h-11 items-center justify-center text-ink border border-rule rounded-pill active:bg-paper-3"
              >
                <Phone aria-hidden="true" className="w-[18px] h-[18px]" />
              </a>
            )}
            <Link href="/buyurtma" className={`btn !min-h-11 !px-4 sm:!px-5 text-[15px] ${phone ? "" : "!hidden lg:!inline-flex"}`}>
              <span className="sm:hidden">{SHORT_ORDER[locale] ?? SHORT_ORDER.ru}</span>
              <span className="hidden sm:inline">{t.nav.order}</span>
            </Link>
            <button
              className="xl:hidden flex w-11 h-11 items-center justify-center text-ink"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X aria-hidden="true" className="w-6 h-6" /> : <Menu aria-hidden="true" className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / tablet menu */}
      {menuOpen && (
        <div className="xl:hidden absolute inset-x-0 top-full h-[calc(100dvh-var(--nav-height))] bg-paper border-t-2 border-ink overflow-y-auto overscroll-contain">
          <nav className="container py-4" aria-label="Mobile">
            <div className="sm:hidden pb-3">{LangSwitch}</div>
            {[{ label: t.nav.home, href: path === "/" ? "#hero" : home }, ...navLinks].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="flex items-center py-3.5 font-display text-2xl text-ink border-b border-rule"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-6 grid gap-3">
              <Link href="/buyurtma" className="btn w-full" onClick={() => setMenuOpen(false)}>
                {t.nav.order}
              </Link>
              <Link href="/buyurtmam" className="btn btn--ink w-full" onClick={() => setMenuOpen(false)}>
                {t.nav.track}
              </Link>
              <a href={anchor("application")} className="btn--plain justify-center" onClick={() => setMenuOpen(false)}>
                {t.nav.apply}
              </a>
              <a
                href={company.socialLinks.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn--plain justify-center !text-telegram"
              >
                <Send aria-hidden="true" className="w-4 h-4" />
                {t.nav.telegram}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
