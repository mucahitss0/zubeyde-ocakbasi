import { z } from "zod";
import { getAdminSession } from "@/lib/supabase/admin-guard";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type AdminActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function requireAdminAction(): Promise<
  | { ok: true; supabase: SupabaseClient<Database>; userId: string; email: string | null }
  | { ok: false; result: AdminActionResult }
> {
  const session = await getAdminSession();
  if (!session.supabase || !session.user || !session.isAdmin) {
    return {
      ok: false,
      result: { ok: false, message: "Yetkisiz işlem. Lütfen yeniden giriş yapın." },
    };
  }
  return {
    ok: true,
    supabase: session.supabase,
    userId: session.user.id,
    email: session.user.email ?? null,
  };
}

export async function getPrimaryBranchId(
  supabase: SupabaseClient<Database>,
): Promise<string | null> {
  const { data } = await supabase
    .from("branches")
    .select("id")
    .eq("is_primary", true)
    .maybeSingle();
  return data?.id ?? null;
}

export function zodErrorResult(
  error: z.ZodError,
  message = "Lütfen form alanlarını kontrol edin.",
): AdminActionResult {
  const flat = z.flattenError(error);
  return {
    ok: false,
    message,
    fieldErrors: flat.fieldErrors as Record<string, string[]>,
  };
}
