import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null))
  .refine(
    (v) => !v || /^https?:\/\//i.test(v),
    "Bağlantı http:// veya https:// ile başlamalıdır.",
  );

export const updateSiteContentSchema = z.object({
  brandName: z
    .string()
    .trim()
    .min(2, "Marka adı en az 2 karakter olmalıdır.")
    .max(100),
  slogan: z.string().trim().max(180).default(""),
  heroTitle: z.string().trim().max(180).default(""),
  heroSubtitle: z.string().trim().max(320).default(""),
  aboutShort: z.string().trim().max(400).default(""),
  aboutBody: z.string().trim().max(5000).default(""),
  contactEmail: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Geçerli bir e-posta adresi girin.",
    ),
  instagramUrl: optionalUrl,
  facebookUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  googleReviewUrl: optionalUrl,
  seoDescription: z.string().trim().max(240).default(""),
  kvkkText: z.string().trim().max(15000).default(""),
});

export const updateBrandAssetSchema = z.object({
  kind: z.enum(["logo", "favicon"]),
  path: z.string().trim().min(1).max(300).nullable(),
});
