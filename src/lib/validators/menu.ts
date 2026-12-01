import { z } from "zod";

export const createMenuSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Menü başlığı en az 2 karakter olmalıdır.")
    .max(80),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Kısa ad yalnızca küçük harf, rakam ve tire içermelidir.",
    )
    .max(60),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const updateMenuSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(80),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export const createMenuVersionSchema = z.object({
  menuId: z.string().uuid(),
  versionId: z.string().uuid(),
  pdfPath: z.string().trim().min(1),
  pagePaths: z.array(z.string().trim().min(1)).min(1).max(40),
  pageWidth: z.coerce.number().int().min(100).max(6000),
  pageHeight: z.coerce.number().int().min(100).max(8000),
  pageCount: z.coerce.number().int().min(1).max(40),
  textContent: z.string().max(500000).default(""),
  fileSize: z.coerce.number().int().min(1).max(20971520),
});
