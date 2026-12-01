import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { isResendConfigured } from "@/lib/email/send";
import { NotificationsClient } from "@/components/admin/notifications-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function NotificationsLoader() {
  const { supabase } = await requireAdminPage();
  const { data: branch, error: bErr } = await supabase
    .from("branches")
    .select("id")
    .eq("is_primary", true)
    .maybeSingle();

  if (bErr || !branch) {
    return (
      <ErrorFallback
        title="Bildirim ayarları yüklenemedi"
        description={bErr?.message || "Birincil şube bulunamadı."}
      />
    );
  }

  const { data: ns } = await supabase
    .from("notification_settings")
    .select("*")
    .eq("branch_id", branch.id)
    .maybeSingle();

  return (
    <NotificationsClient
      branchId={branch.id}
      settings={ns ?? null}
      resendActive={isResendConfigured()}
    />
  );
}

export default function AdminNotificationsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <NotificationsLoader />
    </Suspense>
  );
}
