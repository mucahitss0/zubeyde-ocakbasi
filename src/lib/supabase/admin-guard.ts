import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getAdminSession() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { supabase, user: null, isAdmin: false };
    }

    const { data: roleRow, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError || !roleRow) {
      return { supabase, user, isAdmin: false };
    }

    return { supabase, user, isAdmin: true };
  } catch {
    return { supabase: null, user: null, isAdmin: false };
  }
}

export async function requireAdminPage() {
  const session = await getAdminSession();
  if (!session.user || !session.isAdmin || !session.supabase) {
    redirect("/admin/giris");
  }
  return { supabase: session.supabase, user: session.user };
}
