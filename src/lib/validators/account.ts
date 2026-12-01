import { z } from "zod";

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Mevcut şifrenizi girin."),
    newPassword: z
      .string()
      .min(8, "Yeni şifre en az 8 karakter olmalıdır.")
      .max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Yeni şifreler eşleşmiyor.",
    path: ["confirmPassword"],
  });

export const changeEmailSchema = z.object({
  newEmail: z.string().trim().email("Geçerli bir e-posta adresi girin."),
});
