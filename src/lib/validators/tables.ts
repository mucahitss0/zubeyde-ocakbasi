import { z } from "zod";

export const upsertTableSchema = z.object({
  id: z.string().uuid().optional(),
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9-]{2,20}$/,
      "Masa kodu 2-20 karakter arasında, küçük harf, rakam veya tire olmalıdır.",
    )
    .refine((v) => v !== "menu", "'menu' kodu genel menü QR'ı için ayrılmıştır."),
  label: z.string().trim().min(1, "Masa etiketi gereklidir.").max(60),
  area: z.string().trim().min(1, "Alan adı gereklidir.").max(40),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});
