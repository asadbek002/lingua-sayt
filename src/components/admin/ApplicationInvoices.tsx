"use client";

import { useState } from "react";
import { CreditCard, Copy, Check, Loader2, X } from "lucide-react";
import { adminHeaders } from "@/lib/adminAuth";

export interface AdminInvoice {
  id: string;
  number: number;
  amount: number;
  description?: string | null;
  status: string;
  paidVia?: string | null;
  paidAt?: string | null;
  createdAt: string;
  payUrl: string;
}

const STATUS: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Ждёт оплаты", color: "bg-yellow-100 text-yellow-700" },
  PAID: { label: "Оплачен", color: "bg-green-100 text-green-700" },
  CANCELLED: { label: "Отменён", color: "bg-gray-100 text-gray-500" },
  REFUNDED: { label: "Возврат", color: "bg-red-100 text-red-700" },
};

const fmt = (n: number) => n.toLocaleString("ru-RU").replace(/\u00a0/g, " ");

function clientMessage(name: string, inv: AdminInvoice): string {
  return `Assalomu alaykum, ${name}!
Buyurtmangiz uchun to'lov: ${fmt(inv.amount)} so'm.
Payme yoki Click orqali to'lash: ${inv.payUrl}?lang=uz

Здравствуйте, ${name}!
Сумма к оплате: ${fmt(inv.amount)} сум.
Оплатить через Payme или Click: ${inv.payUrl}

Lingua Translation`;
}

export default function ApplicationInvoices({
  applicationId,
  clientName,
  invoices,
  password,
  onChange,
}: {
  applicationId: string;
  clientName: string;
  invoices: AdminInvoice[];
  password: string;
  onChange: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [sendSms, setSendSms] = useState(true);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
    } catch {
      setError("Не удалось скопировать");
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/applications/${applicationId}/invoices`, {
        method: "POST",
        headers: adminHeaders(password, true),
        body: JSON.stringify({ amount: Number(amount.replace(/\s/g, "")), description, sendSms }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Ошибка сервера (${res.status})`);
      setAmount("");
      setDescription("");
      setOpen(false);
      await copy(data.invoice.id, clientMessage(clientName, data.invoice));
      setNotice(
        data.sms === "sent"
          ? "Ссылка отправлена клиенту по SMS, текст для клиента скопирован"
          : data.sms === "failed"
            ? "SMS не отправилось — отправьте клиенту скопированный текст сами"
            : "Ссылка создана, текст для клиента скопирован"
      );
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось создать счёт");
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (inv: AdminInvoice) => {
    if (!confirm(`Отменить счёт №${inv.number} на ${fmt(inv.amount)} сум? Ссылка перестанет работать.`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/invoices/${inv.id}`, { method: "DELETE", headers: adminHeaders(password) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Ошибка сервера (${res.status})`);
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось отменить счёт");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-gray-100 mt-4 pt-3 space-y-2">
      {invoices.map((inv) => (
        <div key={inv.id} className="flex flex-wrap items-center gap-2 text-sm">
          <CreditCard className="w-4 h-4 text-gray-400" />
          <span className="font-semibold text-gray-800 tabular-nums">{fmt(inv.amount)} сум</span>
          <span className="text-xs text-gray-400">№{inv.number}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS[inv.status]?.color ?? "bg-gray-100"}`}>
            {STATUS[inv.status]?.label ?? inv.status}
            {inv.status === "PAID" && inv.paidVia ? ` · ${inv.paidVia === "PAYME" ? "Payme" : "Click"}` : ""}
          </span>
          {inv.description && <span className="text-xs text-gray-500">{inv.description}</span>}
          {inv.status === "PENDING" && (
            <span className="flex gap-2 ml-auto">
              <button
                onClick={() => copy(inv.id, clientMessage(clientName, inv))}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700"
              >
                {copied === inv.id ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === inv.id ? "Скопировано" : "Текст для клиента"}
              </button>
              <button
                onClick={() => cancel(inv)}
                disabled={busy}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                Отменить
              </button>
            </span>
          )}
        </div>
      ))}

      {open ? (
        <form onSubmit={create} className="flex flex-wrap items-center gap-2">
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d\s]/g, ""))}
            inputMode="numeric"
            placeholder="Сумма, сум"
            required
            autoFocus
            className="w-36 text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-[#c41e3a]"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
            placeholder="Описание (необязательно)"
            className="flex-1 min-w-40 text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-[#c41e3a]"
          />
          <label className="flex items-center gap-1.5 text-xs text-gray-600 select-none">
            <input type="checkbox" checked={sendSms} onChange={(e) => setSendSms(e.target.checked)} className="accent-[#c41e3a]" />
            SMS клиенту
          </label>
          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-[#c41e3a] text-white font-semibold rounded-lg disabled:opacity-50"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Создать ссылку
          </button>
          <button type="button" onClick={() => setOpen(false)} className="text-sm px-2 py-1.5 text-gray-500">
            Отмена
          </button>
        </form>
      ) : (
        <button
          onClick={() => {
            setOpen(true);
            setNotice("");
          }}
          className="flex items-center gap-1.5 text-xs font-medium text-[#c41e3a] hover:underline"
        >
          <CreditCard className="w-3.5 h-3.5" />
          Выставить счёт (Payme / Click)
        </button>
      )}

      {notice && (
        <p className={`text-xs ${notice.startsWith("SMS не") ? "text-amber-600" : "text-green-600"}`}>{notice}</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
