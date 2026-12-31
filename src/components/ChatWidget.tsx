"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { company } from "@/data/company";
import { trackEvent } from "@/lib/analytics";

interface Msg {
  id: number;
  direction: "incoming" | "outgoing";
  text: string;
}

const STORAGE_KEY = "lingua-chat-session";
const PHONE_KEY = "lingua-chat-phone";
const OPEN_POLL_MS = 4000;
const CLOSED_POLL_MS = 20000;

const TEXT = {
  ru: {
    title: "Чат с оператором",
    greeting: `Здравствуйте! Напишите вопрос — оператор ответит в рабочее время (${company.workingHours}).`,
    placeholder: "Ваше сообщение…",
    phone: "Телефон (чтобы мы могли перезвонить)",
    send: "Отправить",
    error: "Не удалось отправить. Попробуйте ещё раз или позвоните нам.",
    close: "Закрыть чат",
  },
  uz: {
    title: "Operator bilan chat",
    greeting: `Assalomu alaykum! Savolingizni yozing — operator ish vaqtida (${company.workingHours}) javob beradi.`,
    placeholder: "Xabaringiz…",
    phone: "Telefon (qo'ng'iroq qilishimiz uchun)",
    send: "Yuborish",
    error: "Yuborib bo'lmadi. Qayta urinib ko'ring yoki qo'ng'iroq qiling.",
    close: "Chatni yopish",
  },
  en: {
    title: "Chat with an operator",
    greeting: `Hello! Write your question — an operator will reply during working hours (${company.workingHours}).`,
    placeholder: "Your message…",
    phone: "Phone (so we can call you back)",
    send: "Send",
    error: "Could not send. Please try again or call us.",
    close: "Close chat",
  },
} as const;

function readStorage(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable — chat still works for this page view
  }
}

function newSessionId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

interface ChatWidgetProps {
  /** The chat is opened from the contact panel (ContactButtons); it has no floating button of its own. */
  open: boolean;
  onClose: () => void;
  /** Operator replies that arrived while the chat was closed. */
  onUnread: (count: number) => void;
  /** Called once if the CRM bridge is not configured (the API answers 503), so the panel can hide the chat entry. */
  onUnavailable: () => void;
}

export default function ChatWidget({ open, onClose, onUnread, onUnavailable }: ChatWidgetProps) {
  const { locale } = useLocale();
  const t = TEXT[locale] ?? TEXT.ru;

  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [phone, setPhone] = useState(() => readStorage(PHONE_KEY));
  const [showPhone, setShowPhone] = useState(() => !readStorage(PHONE_KEY));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  const lastIdRef = useRef(0);
  const openRef = useRef(false);
  const failuresRef = useRef(0);
  const tickRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const callbacks = useRef({ onUnread, onUnavailable });

  useEffect(() => {
    callbacks.current = { onUnread, onUnavailable };
  }, [onUnread, onUnavailable]);

  useEffect(() => {
    openRef.current = open;
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Hide the chat entry entirely while the CRM bridge is not configured (the API answers 503)
  useEffect(() => {
    let cancelled = false;
    fetch("/api/chat", { cache: "no-store" })
      .then((res) => !cancelled && res.status === 503 && callbacks.current.onUnavailable())
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Pull new messages for an existing session (operator replies, history after a reload)
  const poll = useCallback(async () => {
    const sessionId = readStorage(STORAGE_KEY);
    if (!sessionId || document.hidden) return;
    // after repeated failures only retry every 10th tick instead of hammering the server
    if (failuresRef.current >= 3 && ++tickRef.current % 10 !== 0) return;
    try {
      const res = await fetch(`/api/chat?sessionId=${sessionId}&after=${lastIdRef.current}`, { cache: "no-store" });
      if (!res.ok) {
        failuresRef.current++;
        return;
      }
      failuresRef.current = 0;
      const data: { messages: (Msg & { created_at: string })[] } = await res.json();
      const fresh = data.messages.filter((m) => m.id > lastIdRef.current);
      if (fresh.length === 0) return;
      lastIdRef.current = Math.max(...fresh.map((m) => m.id));
      setMessages((prev) => {
        const known = new Set(prev.map((m) => m.id));
        return [...prev, ...fresh.filter((m) => !known.has(m.id)).map(({ id, direction, text }) => ({ id, direction, text }))];
      });
      if (!openRef.current) {
        const replies = fresh.filter((m) => m.direction === "outgoing").length;
        if (replies > 0) callbacks.current.onUnread(replies);
      }
    } catch {
      failuresRef.current++;
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(poll, 0);
    const timer = setInterval(poll, open ? OPEN_POLL_MS : CLOSED_POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [poll, open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  if (!open) return null;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;

    let sessionId = readStorage(STORAGE_KEY);
    if (!sessionId) {
      sessionId = newSessionId();
      writeStorage(STORAGE_KEY, sessionId);
    }

    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, text: body, phone: phone.trim() || undefined }),
      });
      if (!res.ok) throw new Error();
      const data: { id: number } = await res.json();
      lastIdRef.current = Math.max(lastIdRef.current, data.id);
      trackEvent("chat_message_sent");
      setMessages((prev) => [...prev, { id: data.id, direction: "incoming", text: body }]);
      setText("");
      if (phone.trim()) {
        writeStorage(PHONE_KEY, phone.trim());
        setShowPhone(false);
      }
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label={t.title}
      className="fixed z-[var(--z-modal)] right-2 left-2 sm:left-auto bottom-[calc(4rem+env(safe-area-inset-bottom))] lg:right-3 lg:bottom-20 sm:w-[22rem] max-h-[calc(100dvh-var(--nav-height)-6rem)] bg-paper border-2 border-ink shadow-card flex flex-col"
    >
      <div className="bg-ink text-paper pl-4 pr-1 h-12 flex items-center justify-between flex-shrink-0">
        <span className="font-semibold text-sm">{t.title}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="w-11 h-10 flex items-center justify-center hover:bg-ink-2 transition-colors focus-visible:outline-paper focus-visible:-outline-offset-4"
        >
          <X aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>

      <div ref={listRef} className="h-72 min-h-0 flex-shrink overflow-y-auto p-3 space-y-2 bg-paper-2">
        <div className="max-w-[85%] text-sm bg-paper border border-rule px-3 py-2 text-ink-2">{t.greeting}</div>
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] text-sm px-3 py-2 whitespace-pre-wrap break-words ${
              m.direction === "incoming" ? "ml-auto bg-ink text-paper" : "bg-paper border border-rule text-ink-2"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={send} className="p-3 border-t border-rule space-y-2 flex-shrink-0">
        {showPhone && (
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.phone}
            aria-label={t.phone}
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            className="field !min-h-11 text-sm"
          />
        )}
        {error && <p className="text-xs text-error">{t.error}</p>}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            maxLength={1000}
            className="field !min-h-11 text-sm flex-1"
          />
          <button type="submit" disabled={sending || !text.trim()} aria-label={t.send} className="btn !min-h-11 !px-4">
            <Send aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
