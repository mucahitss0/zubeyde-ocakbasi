"use server";

import {
  changeEmailSchema,
  changePasswordSchema,
} from "@/lib/validators/account";
import {
  type AdminActionResult,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

export async function changePasswordAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  if (!auth.email) {
    return { ok: false, message: "Hesap e-postası okunamadı." };
  }

  const { error: verifyErr } = await auth.supabase.auth.signInWithPassword({
    email: auth.email,
    password: parsed.data.currentPassword,
  });

  if (verifyErr) {
    return { ok: false, message: "Mevcut şifreniz doğrulanamadı." };
  }

  const { error: updErr } = await auth.supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (updErr) {
    return { ok: false, message: updErr.message };
  }

  return { ok: true, message: "Şifreniz başarıyla güncellendi." };
}

export async function changeEmailAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = changeEmailSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const { error } = await auth.supabase.auth.updateUser({
    email: parsed.data.newEmail,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return {
    ok: true,
    message:
      "Doğrulama bağlantısı gönderildi. Değişikliğin geçerli olması için e-postanızı onaylayın.",
  };
}
