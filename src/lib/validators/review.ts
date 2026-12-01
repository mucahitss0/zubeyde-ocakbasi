import { z } from "zod";

const optionalScore = z
  .union([z.literal(""), z.coerce.number().int().min(1).max(5)])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

const optionalNps = z
  .union([z.literal(""), z.coerce.number().int().min(0).max(10)])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

export const submitReviewSchema = z.object({
  tableCode: z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((v) => (v ? v.toLowerCase() : null)),
  overall: z.coerce
    .number({ message: "Lütfen genel puan seçin." })
    .int()
    .min(1, "Lütfen 1 ile 5 arasında genel puan seçin.")
    .max(5, "Genel puan en fazla 5 olabilir."),
  food: optionalScore,
  service: optionalScore,
  cleanliness: optionalScore,
  value: optionalScore,
  atmosphere: optionalScore,
  nps: optionalNps,
  comment: z
    .string()
    .trim()
    .max(1000, "Yorumunuz en fazla 1000 karakter olabilir.")
    .optional()
    .default(""),
  guestName: z
    .string()
    .trim()
    .max(80, "Ad en fazla 80 karakter olabilir.")
    .optional()
    .transform((v) => (v ? v : null)),
  contact: z
    .string()
    .trim()
    .max(120, "İletişim bilgisi en fazla 120 karakter olabilir.")
    .optional()
    .transform((v) => (v ? v : null)),
  consentContact: z.boolean().optional().default(false),
  consentKvkk: z.literal(true, {
    message: "KVKK aydınlatma metnini onaylamanız gerekir.",
  }),
  website: z.string().optional().default(""),
});

export const adminUpdateReviewSchema = z.object({
  id: z.string().uuid("Geçersiz değerlendirme kimliği."),
  status: z.enum(["new", "reviewed", "actioned"]),
  tags: z.array(z.string().trim().min(1).max(32)).max(12),
  adminNote: z.string().trim().max(1000).default(""),
});
