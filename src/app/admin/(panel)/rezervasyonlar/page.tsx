import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { ReservationsClient } from "@/components/admin/reservations-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function ReservationsLoader() {
  const { supabase } = await requireAdminPage();
  const [resQuery, branchQuery] = await Promise.all([
    supabase
      .from("reservations")
      .select("*")
      .order("reserved_at", { ascending: false })
      .limit(300),
    supabase.from("branches").select("*").eq("is_primary", true).maybeSingle(),
  ]);

  if (resQuery.error) {
    return (
      <ErrorFallback
        title="Rezervasyonlar yüklenemedi"
        description={resQuery.error.message}
      />
    );
  }

  return (
    <ReservationsClient
      reservations={resQuery.data ?? []}
      branch={branchQuery.data ?? null}
    />
  );
}

export default function AdminReservationsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <ReservationsLoader />
    </Suspense>
  );
}
