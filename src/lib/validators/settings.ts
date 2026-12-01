import { z } from "zod";
import { normalizePhoneTR } from "@/lib/phone";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const dayHoursSchema = z.object({
  closed: z.boolean(),
  open: z.string().regex(timeRegex, "Saat HH:MM biçiminde olmalıdır."),
  close: z.string().regex(timeRegex, "Saat HH:MM biçiminde olmalıdır."),
});

export const weeklyHoursSchema = z.object({
  "1": dayHoursSchema,
  "2": dayHoursSchema,
  "3": dayHoursSchema,
  "4": dayHoursSchema,
  "5": dayHoursSchema,
  "6": dayHoursSchema,
  "7": dayHoursSchema,
});

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null))
  .refine(
    (v) => !v || /^https?:\/\//i.test(v),
    "URL http:// veya https:// ile başlamalıdır.",
  );

export const updateBranchSchema = z.object({
  branchId: z.string().uuid(),
  name: z.string().trim().min(2, "Şube adı en az 2 karakter olmalıdır.").max(100),
  address: z.string().trim().max(300).default(""),
  district: z.string().trim().max(80).default(""),
  city: z.string().trim().max(80).default(""),
  phone: z
    .string()
    .trim()
    .transform((v) => (v ? normalizePhoneTR(v) ?? v : ""))
    .refine(
      (v) => !v || /^\+?[0-9]{10,15}$/.test(v),
      "Geçerli bir telefon numarası girin.",
    ),
  whatsapp: z
    .string()
    .trim()
    .transform((v) => (v ? normalizePhoneTR(v) ?? v : ""))
    .refine(
      (v) => !v || /^\+?[0-9]{10,15}$/.test(v),
      "Geçerli bir WhatsApp numarası girin.",
    ),
  mapsEmbedUrl: optionalHttpUrl,
  mapsLink: optionalHttpUrl,
  openingHours: weeklyHoursSchema,
  reservationsEnabled: z.boolean(),
  slotMinutes: z.coerce
    .number()
    .refine((v) => v === 15 || v === 30 || v === 60, "Slot 15, 30 veya 60 dk olmalıdır."),
  leadMinutes: z.coerce.number().int().min(0).max(10080),
  maxDaysAhead: z.coerce.number().int().min(1).max(365),
  maxPartyOnline: z.coerce.number().int().min(1).max(50),
  lastSeatingMinutes: z.coerce.number().int().min(0).max(240),
  maxCoversPerSlot: z
    .union([z.literal(""), z.coerce.number().int().min(1).max(500)])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  autoConfirm: z.boolean(),
  areas: z
    .array(z.string().trim().min(1).max(40))
    .min(1, "En az bir oturma alanı tanımlayın.")
    .max(10),
});

export const addClosedDaySchema = z.object({
  branchId: z.string().uuid(),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin."),
  reason: z.string().trim().max(160).optional().default(""),
});

export const updateNotificationSettingsSchema = z.object({
  branchId: z.string().uuid(),
  recipients: z
    .array(z.string().trim().email("Geçerli e-posta adresi girin."))
    .max(5, "En fazla 5 alıcı e-posta eklenebilir."),
  notifyNewReservation: z.boolean(),
  notifyLowReview: z.boolean(),
  lowReviewThreshold: z.coerce.number().int().min(1).max(4),
});
