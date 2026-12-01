"use server";

import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/admin-guard";

export type AdminActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function signOutAction() {
  const { supabase } = await getAdminSession();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/giris");
}
