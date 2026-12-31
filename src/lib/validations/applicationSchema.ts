import { z } from "zod";
import { findServiceOption } from "@/data/serviceOptions";

/** An untouched optional select or input sends "", which counts as "not given". */
const blank = z.literal("");

/**
 * First contact needs only a phone number and the document; everything else is optional and the manager
 * clarifies it when calling back. The API stores defaults for the optional fields (see api/applications/route.ts).
 */
export const applicationSchema = z.object({
  fullName: z.union([blank, z.string().trim().min(2, "Введите ваше имя").max(100, "Имя слишком длинное")]).optional(),
  phone: z
    .string()
    .min(9, "Введите корректный номер телефона")
    .regex(/^\+?[\d\s\-()]+$/, "Некорректный формат номера"),
  city: z.union([blank, z.enum(["Наманган", "Ташкент", "Онлайн"])]).optional(),
  preferredMessenger: z.union([blank, z.enum(["Telegram", "WhatsApp", "KakaoTalk", "Звонок"])]).optional(),
  messengerContact: z.string().max(200, "Слишком длинный контакт").optional(),
  /** A service option id (see data/serviceOptions.ts); stored values of older form versions are accepted too. */
  serviceType: z
    .string({ error: "Выберите документ" })
    .refine((v) => !!findServiceOption(v), { message: "Выберите документ" }),
  sourceLanguage: z.string().max(100).optional(),
  targetLanguage: z.string().max(100).optional(),
  urgency: z.union([blank, z.enum(["Не срочно", "Сегодня", "Завтра", "Нужно уточнить"])]).nullish(),
  comment: z.string().max(1000, "Комментарий слишком длинный").optional(),
});

export type ApplicationFormData = z.infer<typeof applicationSchema>;

/** Stored when the client leaves an optional field empty, so the admin panel and notifications always have a value. */
export const applicationDefaults = {
  fullName: "Клиент",
  city: "Не указан",
  preferredMessenger: "Звонок",
  urgency: "Нужно уточнить",
} as const;
