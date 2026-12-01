import { z } from "zod";

export const createGalleryImageSchema = z.object({
  path: z.string().trim().min(1).max(300),
  alt: z
    .string()
    .trim()
    .min(2, "Görsel açıklaması (alt metin) en az 2 karakter olmalıdır.")
    .max(180),
  width: z.coerce.number().int().min(1).max(8000),
  height: z.coerce.number().int().min(1).max(8000),
  isFeatured: z.boolean().default(false),
});

export const updateGalleryImageSchema = z.object({
  id: z.string().uuid(),
  alt: z.string().trim().min(2).max(180),
  isFeatured: z.boolean(),
});
