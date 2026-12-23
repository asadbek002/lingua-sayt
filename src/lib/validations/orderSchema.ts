import { z } from "zod";
import { orderableItems } from "@/data/priceList";

const itemIds = orderableItems.map((i) => i.id) as [string, ...string[]];

export const MAX_ORDER_QUANTITY = 10;

/** Online order: a document from the price list, paid upfront through Payme or Click. */
export const orderSchema = z.object({
  itemId: z.enum(itemIds),
  quantity: z.coerce.number().int().min(1).max(MAX_ORDER_QUANTITY),
  fullName: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s\-()]{9,20}$/),
  city: z.enum(["Наманган", "Ташкент"]),
  telegram: z.string().trim().max(64).optional(),
  comment: z.string().trim().max(1000).optional(),
  lang: z.enum(["ru", "uz", "en"]).default("ru"),
});

export type OrderData = z.infer<typeof orderSchema>;
