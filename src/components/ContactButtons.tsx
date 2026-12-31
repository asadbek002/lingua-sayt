"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Send, MessageCircle, MessagesSquare, PhoneCall, X, Loader2, ChevronRight } from "lucide-react";
import ChatWidget from "@/components/ChatWidget";
import { useLocale } from "@/i18n/LocaleContext";
import { company } from "@/data/company";
import { trackEvent } from "@/lib/analytics";
import { formatPhone } from "@/lib/utils/formatPhone";

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || company.phones[0].phone).replace(/\D/g, "");

const TEXT = {
  ru: {
    call: "Позвонить",
    callback: "Перезвоните мне",
    title: "Перезвоним за 10 минут",
    sub: "Оставьте имя и телефон — оператор свяжется с вами в рабочее время.",
    name: "Ваше имя",
    phone: "Телефон",
    send: "Жду звонка",
    done: "Спасибо! Мы скоро вам перезвоним.",
    error: "Не удалось отправить. Позвоните нам или напишите в Telegram.",
    close: "Закрыть",
    menu: "Связаться с нами",
    write: "Написать",
    order: "Заказать",
    chat: "Чат с оператором",
    bar: "Быстрая связь",
  },
  uz: {
    call: "Qo'ng'iroq",
    callback: "Menga qo'ng'iroq qiling",
    title: "10 daqiqada qo'ng'iroq qilamiz",
    sub: "Ism va telefon qoldiring — operator ish vaqtida bog'lanadi.",
    name: "Ismingiz",
    phone: "Telefon",
    send: "Qo'ng'iroq kutaman",
    done: "Rahmat! Tez orada qo'ng'iroq qilamiz.",
    error: "Yuborib bo'lmadi. Qo'ng'iroq qiling yoki Telegramga yozing.",
    close: "Yopish",
    menu: "Biz bilan bog'lanish",
    write: "Yozish",
    order: "Buyurtma",
    chat: "Operator bilan chat",
    bar: "Tezkor aloqa",
  },
  en: {
    call: "Call",
    callback: "Call me back",
    title: "We'll call you back in 10 minutes",
    sub: "Leave your name and phone — an operator will contact you during working hours.",
    name: "Your name",
    phone: "Phone",
    send: "Call me",
    done: "Thank you! We'll call you back soon.",
    error: "Could not send. Please call us or write on Telegram.",
    close: "Close",
    menu: "Contact us",
    write: "Message",
    order: "Order",
    chat: "Chat with an operator",
    bar: "Quick contact",
  },
} as const;

/** Pages that have their own bottom action bar or no use for contact chrome (admin, order, payment, tracking). */
export const CONTACT_DOCK_HIDDEN = /^\/(admin|pay|buyurtma|buyurtmam)(\/|$)/;

const row =
  "flex items-center gap-3 px-3 min-h-14 border-b border-rule text-ink hover:bg-paper-2 transition-colors focus-visible:-outline-offset-2";

export default function ContactButtons() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const t = TEXT[locale] ?? TEXT.ru;

  const [open, setOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatAvailable, setChatAvailable] = useState(true);
  const [unread, setUnread] = useState(0);
  const [form, setForm] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const dockRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the panel on Escape (focus returns to its button) or on any click outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!dockRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const closeChat = useCallback(() => {
    setChatOpen(false);
    toggleRef.current?.focus();
  }, []);
  const addUnread = useCallback((n: number) => setUnread((u) => u + n), []);
  const chatUnavailable = useCallback(() => setChatAvailable(false), []);

  if (CONTACT_DOCK_HIDDEN.test(pathname)) return null;

  const firstPhone = company.phones[0]?.phone;

  const openChat = () => {
    setOpen(false);
    setChatOpen(true);
    setUnread(0);
    trackEvent("open_chat");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, page: window.location.pathname }),
      });
      if (!res.ok) throw new Error();
      trackEvent("callback_request", { page: window.location.pathname });
      setState("done");
      setName("");
      setPhone("");
    } catch {
      setState("error");
    }
  };

  return (
    <>
      {/* Reserves the bar's height at the end of the page, so the footer is never hidden behind it. */}
      <div aria-hidden="true" className="lg:hidden h-[calc(3.5rem+env(safe-area-inset-bottom))]" />

      {/* Below lg: one fixed bar with three equal actions; only "Order" is red. */}
      <nav
        aria-label={t.bar}
        className="lg:hidden fixed inset-x-0 bottom-0 z-[var(--z-sticky)] bg-paper border-t border-rule pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-14">
          {firstPhone && (
            <a
              href={`tel:${firstPhone}`}
              onClick={() => trackEvent("click_phone", { office: company.phones[0].city, source: "bar" })}
              className="flex items-center justify-center gap-2 border-r border-rule text-[15px] font-semibold text-ink active:bg-paper-3 focus-visible:-outline-offset-4"
            >
              <Phone aria-hidden="true" className="w-4 h-4" />
              {t.call}
            </a>
          )}
          <a
            href={company.socialLinks.telegram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("click_telegram", { source: "bar" })}
            className="flex items-center justify-center gap-2 border-r border-rule text-[15px] font-semibold text-telegram active:bg-paper-3 focus-visible:-outline-offset-4"
          >
            <Send aria-hidden="true" className="w-4 h-4" />
            Telegram
          </a>
          <Link
            href="/buyurtma"
            onClick={() => trackEvent("click_order", { source: "bar" })}
            className="flex items-center justify-center bg-accent text-accent-ink text-[15px] font-semibold hover:bg-accent-hover active:bg-accent-hover transition-colors focus-visible:outline-ink focus-visible:-outline-offset-4"
          >
            {t.order}
          </Link>
        </div>
      </nav>

      {/* From lg: a single compact button in the corner gutter (it fits inside the 64px page gutter). */}
      <div ref={dockRef} className="hidden lg:block fixed right-3 bottom-4 z-[var(--z-sticky)]">
        {open && (
          <div id="contact-menu" className="absolute right-0 bottom-full mb-3 w-80 bg-paper border-2 border-ink shadow-card">
            <p className="px-3 pt-3 pb-2 text-sm font-semibold text-ink border-b border-rule">{t.menu}</p>
            {company.phones.map((p) => (
              <a
                key={p.phone}
                href={`tel:${p.phone}`}
                onClick={() => trackEvent("click_phone", { office: p.city, source: "panel" })}
                className={row}
              >
                <Phone aria-hidden="true" className="w-[18px] h-[18px] flex-shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{p.cityI18n[locale] ?? p.city}</span>
                  <span className="block text-sm text-muted num">{formatPhone(p.phone)}</span>
                </span>
              </a>
            ))}
            <a
              href={company.socialLinks.telegram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_telegram", { source: "panel" })}
              className={row}
            >
              <Send aria-hidden="true" className="w-[18px] h-[18px] flex-shrink-0 text-telegram" />
              <span className="flex-1 text-sm font-semibold">Telegram</span>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted" />
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("click_whatsapp")}
              className={row}
            >
              <MessageCircle aria-hidden="true" className="w-[18px] h-[18px] flex-shrink-0 text-whatsapp" />
              <span className="flex-1 text-sm font-semibold">WhatsApp</span>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted" />
            </a>
            {chatAvailable && (
              <button type="button" onClick={openChat} className={`${row} w-full text-left`}>
                <MessagesSquare aria-hidden="true" className="w-[18px] h-[18px] flex-shrink-0" />
                <span className="flex-1 text-sm font-semibold">{t.chat}</span>
                {unread > 0 && (
                  <span className="min-w-6 h-6 px-1.5 flex items-center justify-center bg-ink text-paper text-xs font-semibold num">{unread}</span>
                )}
              </button>
            )}
            <div className="p-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setForm(true);
                  setState("idle");
                  trackEvent("open_callback_form");
                }}
                className="btn btn--ink w-full !min-h-11 text-sm"
              >
                <PhoneCall aria-hidden="true" className="w-4 h-4" />
                {t.callback}
              </button>
            </div>
          </div>
        )}

        <button
          ref={toggleRef}
          type="button"
          onClick={() => {
            setChatOpen(false);
            setOpen((v) => !v);
          }}
          aria-label={open ? t.close : t.menu}
          aria-expanded={open}
          aria-controls="contact-menu"
          className="relative flex w-12 h-12 items-center justify-center rounded-pill bg-ink text-paper hover:bg-ink-2 transition-colors"
        >
          {open ? <X aria-hidden="true" className="w-5 h-5" /> : <Phone aria-hidden="true" className="w-5 h-5" />}
          {!open && unread > 0 && (
            <span className="absolute -top-1 -left-1 min-w-5 h-5 px-1 rounded-pill bg-paper text-ink border border-ink text-xs font-semibold flex items-center justify-center num">
              {unread}
            </span>
          )}
        </button>
      </div>

      <ChatWidget open={chatOpen} onClose={closeChat} onUnread={addUnread} onUnavailable={chatUnavailable} />

      {form && (
        <div className="fixed inset-0 z-[var(--z-modal)] bg-ink/50 flex items-center justify-center p-4" onClick={() => setForm(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="callback-title"
            className="bg-paper border-2 border-ink p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-1">
              <h3 id="callback-title" className="text-ink">{t.title}</h3>
              <button
                type="button"
                onClick={() => setForm(false)}
                aria-label={t.close}
                className="w-10 h-10 -mr-2 -mt-2 flex flex-shrink-0 items-center justify-center text-muted hover:text-ink transition-colors"
              >
                <X aria-hidden="true" className="w-5 h-5" />
              </button>
            </div>
            <p className="small mb-4">{t.sub}</p>

            {state === "done" ? (
              <p role="status" className="text-sm text-success bg-success-wash px-4 py-3">{t.done}</p>
            ) : (
              <form onSubmit={submit} className="space-y-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.name}
                  aria-label={t.name}
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  autoFocus
                  className="field text-sm"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.phone}
                  aria-label={t.phone}
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={25}
                  className="field text-sm"
                />
                {state === "error" && <p role="alert" className="text-xs text-error">{t.error}</p>}
                <button type="submit" disabled={state === "sending"} className="btn w-full">
                  {state === "sending" && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
                  {t.send}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
