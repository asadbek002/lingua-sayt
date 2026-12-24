// Eskiz SMS gateway: https://documenter.getpostman.com/view/663428/TVK5eMco
// The account's email and the secret key from the Eskiz cabinet go in ESKIZ_EMAIL / ESKIZ_PASSWORD.
// Eskiz sends only texts that match a template approved in the cabinet, so every text below must be registered there.

const API = process.env.ESKIZ_API_URL || "https://notify.eskiz.uz/api";

let cachedToken: string | null = null;

export function isEskizConfigured(): boolean {
  return Boolean(process.env.ESKIZ_EMAIL && process.env.ESKIZ_PASSWORD);
}

async function login(): Promise<string> {
  const body = new FormData();
  body.append("email", process.env.ESKIZ_EMAIL!);
  body.append("password", process.env.ESKIZ_PASSWORD!);
  const res = await fetch(`${API}/auth/login`, { method: "POST", body, signal: AbortSignal.timeout(15_000) });
  const data = await res.json().catch(() => ({}));
  const token = data?.data?.token;
  if (!res.ok || typeof token !== "string") throw new Error(`Eskiz login failed: ${data?.message ?? res.status}`);
  cachedToken = token;
  return token;
}

async function post(path: string, fields: Record<string, string>, retried = false): Promise<Record<string, unknown>> {
  const token = cachedToken ?? (await login());
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(k, v);
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
    signal: AbortSignal.timeout(15_000),
  });
  // The token lives 30 days; when it has expired, log in again once
  if (res.status === 401 && !retried) {
    cachedToken = null;
    return post(path, fields, true);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Eskiz ${path} refused (${res.status}): ${JSON.stringify(data).slice(0, 300)}`);
  return data;
}

/** Sends one SMS to a 998XXXXXXXXX number. Throws when Eskiz refuses it (e.g. the text matches no approved template). */
export async function sendSms(phone: string, message: string): Promise<void> {
  await post("/message/sms/send", { mobile_phone: phone, message, from: process.env.ESKIZ_FROM || "4546" });
}
