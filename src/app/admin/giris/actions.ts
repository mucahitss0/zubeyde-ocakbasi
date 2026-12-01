"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminLoginSchema } from "@/lib/validators/admin";

export type LoginState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function adminLoginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = adminLoginSchema.safeParse(raw);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return {
      error: "Lütfen geçerli giriş bilgileri girin.",
      fieldErrors: flat.fieldErrors,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return { error: "E-posta veya şifre hatalı." };
    }

    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleRow) {
      await supabase.auth.signOut();
      return { error: "Bu hesabın yönetim paneli yetkisi bulunmuyor." };
    }
  } catch {
    return { error: "Giriş yapılırken beklenmeyen bir hata oluştu." };
  }

  redirect("/admin");
}
