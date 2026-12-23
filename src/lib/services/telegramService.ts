import type { Application } from "@prisma/client";
import { formatTelegramMessage } from "@/lib/utils/formatApplicationMessage";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
// Each entry is a chat id, or "chatId:topicId" to post into one topic of a forum group
// (e.g. TELEGRAM_ADMIN_CHAT_IDS=123456789,-1002323448021:4118).
const ADMIN_CHAT_IDS = (process.env.TELEGRAM_ADMIN_CHAT_IDS || "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

function parseTarget(target: string): { chatId: string; threadId?: string } {
  const [chatId, threadId] = target.split(":");
  return { chatId, threadId: threadId || undefined };
}

const TG_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

const RETRY_DELAYS_MS = [1000, 3000, 8000];

/**
 * POSTs to the Bot API, trying again after a network failure ("fetch failed": the connection to Telegram
 * dropped or timed out). A reply from Telegram, even a refusal, is returned at once and never retried.
 */
async function tgFetch(method: string, init: () => RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(`${TG_API}/${method}`, { ...init(), signal: AbortSignal.timeout(15_000) });
    } catch (err) {
      const cause = err instanceof Error && err.cause instanceof Error ? err.cause.message : String(err);
      if (attempt >= RETRY_DELAYS_MS.length) throw new Error(`${method} failed after ${attempt + 1} attempts: ${cause}`);
      console.warn(`[TelegramService] ${method} attempt ${attempt + 1} failed (${cause}), retrying`);
      await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
    }
  }
}

async function sendMessage(target: string, text: string): Promise<boolean> {
  const { chatId, threadId } = parseTarget(target);
  try {
    const res = await tgFetch("sendMessage", () => ({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        ...(threadId ? { message_thread_id: Number(threadId) } : {}),
      }),
    }));
    const data = await res.json();
    // Telegram explains refusals ("chat not found", "message thread not found", ...): keep that in the logs
    if (data.ok !== true) console.error(`[TelegramService] sendMessage to ${target} refused: ${data.description ?? res.status}`);
    return data.ok === true;
  } catch (err) {
    console.error("[TelegramService] sendMessage error:", err);
    return false;
  }
}

async function sendDocument(target: string, fileBuffer: Buffer, filename: string): Promise<boolean> {
  const { chatId, threadId } = parseTarget(target);
  try {
    const res = await tgFetch("sendDocument", () => {
      // A fresh body for every attempt: a FormData stream cannot be sent twice
      const formData = new FormData();
      formData.append("chat_id", chatId);
      if (threadId) formData.append("message_thread_id", threadId);
      formData.append("document", new Blob([new Uint8Array(fileBuffer)]), filename);
      return { method: "POST", body: formData };
    });
    const data = await res.json();
    if (data.ok !== true) console.error(`[TelegramService] sendDocument to ${target} refused: ${data.description ?? res.status}`);
    return data.ok === true;
  } catch (err) {
    console.error("[TelegramService] sendDocument error:", err);
    return false;
  }
}

export async function sendTelegramNotification(
  application: Application,
  fileBuffer?: Buffer
): Promise<"SUCCESS" | "FAILED" | "SKIPPED"> {
  if (!BOT_TOKEN) {
    console.warn("[TelegramService] TELEGRAM_BOT_TOKEN not set, skipping notification");
    return "SKIPPED";
  }

  if (ADMIN_CHAT_IDS.length === 0) {
    console.warn("[TelegramService] TELEGRAM_ADMIN_CHAT_IDS not set, skipping notification");
    return "SKIPPED";
  }

  // parse_mode is HTML, so user-supplied text must be escaped
  const message = formatTelegramMessage(application)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  let allSuccess = true;

  for (const chatId of ADMIN_CHAT_IDS) {
    const textSent = await sendMessage(chatId, message);
    if (!textSent) allSuccess = false;

    if (fileBuffer && application.fileName) {
      const docSent = await sendDocument(chatId, fileBuffer, application.fileName);
      if (!docSent) allSuccess = false;
    }
  }

  return allSuccess ? "SUCCESS" : "FAILED";
}

/** Sends a short plain-text notice to all admin chats (HTML-escaped). Returns true if at least one send succeeded. */
export async function sendTelegramText(text: string): Promise<boolean> {
  if (!BOT_TOKEN || ADMIN_CHAT_IDS.length === 0) return false;
  const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const results = await Promise.all(ADMIN_CHAT_IDS.map((id) => sendMessage(id, safe)));
  return results.some(Boolean);
}

/** Posts plain text to a channel (e.g. "@my_channel" or "-100…"); the bot must be an admin of that channel. */
export async function sendTelegramToChannel(chatId: string, text: string): Promise<boolean> {
  if (!BOT_TOKEN || !chatId) return false;
  try {
    const res = await fetch(`${TG_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const data = await res.json();
    if (data.ok !== true) console.error(`[TelegramService] channel post to ${chatId} refused: ${data.description ?? res.status}`);
    return data.ok === true;
  } catch (err) {
    console.error("[TelegramService] channel post error:", err);
    return false;
  }
}

/** Posts a photo (public URL) with the text as caption; text longer than a caption follows as its own message. */
export async function sendTelegramPhotoToChannel(chatId: string, photoUrl: string, text: string): Promise<boolean> {
  if (!BOT_TOKEN || !chatId) return false;
  const fits = text.length <= 1024;
  try {
    const res = await fetch(`${TG_API}/sendPhoto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl, ...(fits ? { caption: text } : {}) }),
    });
    const data = await res.json();
    if (data.ok !== true) {
      console.error(`[TelegramService] channel photo to ${chatId} refused: ${data.description ?? res.status}`);
      return false;
    }
  } catch (err) {
    console.error("[TelegramService] channel photo error:", err);
    return false;
  }
  return fits ? true : sendTelegramToChannel(chatId, text);
}
