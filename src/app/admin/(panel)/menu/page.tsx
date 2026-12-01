import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import type { MenuVersionRow } from "@/types/app";
import { MenuClient } from "@/components/admin/menu-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function AdminMenuLoader() {
  const { supabase } = await requireAdminPage();
  const [menusRes, versionsRes] = await Promise.all([
    supabase
      .from("menus")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("menu_versions")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (menusRes.error) {
    return (
      <ErrorFallback
        title="Menüler yüklenemedi"
        description={menusRes.error.message}
      />
    );
  }

  const versionsByMenu: Record<string, MenuVersionRow[]> = {};
  for (const v of versionsRes.data ?? []) {
    if (!versionsByMenu[v.menu_id]) versionsByMenu[v.menu_id] = [];
    versionsByMenu[v.menu_id].push(v);
  }

  return (
    <MenuClient
      menus={menusRes.data ?? []}
      versionsByMenu={versionsByMenu}
    />
  );
}

export default function AdminMenuPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminMenuLoader />
    </Suspense>
  );
}
