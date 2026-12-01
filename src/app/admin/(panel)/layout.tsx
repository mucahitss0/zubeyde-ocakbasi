import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { signOutAction } from "@/app/admin/(panel)/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminSkeleton } from "@/components/states/store-states";

async function AdminShellLoader({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdminPage();

  const [pendingRes, newRevRes] = await Promise.all([
    supabase
      .from("reservations")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("reviews")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  return (
    <AdminShell
      email={user.email || ""}
      pendingReservations={pendingRes.count ?? 0}
      newReviews={newRevRes.count ?? 0}
      signOutAction={signOutAction}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 py-12">
          <AdminSkeleton />
        </div>
      }
    >
      <AdminShellLoader>{children}</AdminShellLoader>
    </Suspense>
  );
}
