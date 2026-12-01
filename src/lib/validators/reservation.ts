import { z } from "zod";
import { normalizePhoneTR } from "@/lib/phone";

export const createReservationSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, "Ad Soyad en az 2 karakter olmalıdır.")
    .max(80, "Ad Soyad en fazla 80 karakter olabilir."),
  phone: z
    .string()
    .trim()
    .transform((val) => normalizePhoneTR(val) ?? val)
    .refine(
      (val) => /^\+90[0-9]{10}$/.test(val),
      "Geçerli bir cep telefonu girin (ör. 05XX XXX XX XX).",
    ),
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Geçerli bir e-posta adresi girin.",
    ),
  partySize: z.coerce
    .number()
    .int("Kişi sayısı tam sayı olmalıdır.")
    .min(1, "En az 1 kişi seçilmelidir.")
    .max(50, "En fazla 50 kişi seçilebilir."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin."),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Geçerli bir saat seçin."),
  area: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v ? v : undefined)),
  note: z
    .string()
    .trim()
    .max(500, "Not en fazla 500 karakter olabilir.")
    .optional()
    .default(""),
  consentKvkk: z.literal(true, {
    message: "KVKK aydınlatma metnini onaylamanız gerekir.",
  }),
  website: z.string().optional().default(""),
});

export const adminCreateReservationSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, "Ad Soyad en az 2 karakter olmalıdır.")
    .max(80),
  phone: z
    .string()
    .trim()
    .transform((val) => normalizePhoneTR(val) ?? val)
    .refine(
      (val) => /^\+90[0-9]{10}$/.test(val),
      "Geçerli bir Türkiye cep telefonu girin (05XX XXX XX XX).",
    ),
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Geçerli bir e-posta adresi girin.",
    ),
  partySize: z.coerce.number().int().min(1).max(50),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  area: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v ? v : null)),
  note: z.string().trim().max(500).optional().default(""),
  source: z.enum(["phone", "walk_in", "admin"]).default("phone"),
  status: z.enum(["pending", "confirmed"]).default("confirmed"),
});

export const adminUpdateReservationSchema = z.object({
  id: z.string().uuid("Geçersiz rezervasyon kimliği."),
  status: z.enum([
    "pending",
    "confirmed",
    "rejected",
    "cancelled",
    "completed",
    "no_show",
  ]),
  adminNote: z.string().trim().max(500).optional(),
});
