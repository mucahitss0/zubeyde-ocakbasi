import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { BranchClient } from "@/components/admin/branch-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function BranchLoader() {
  const { supabase } = await requireAdminPage();
  const { data: branch, error } = await supabase
    .from("branches")
    .select("*")
    .eq("is_primary", true)
    .maybeSingle();

  if (error || !branch) {
    return (
      <ErrorFallback
        title="Şube bilgileri yüklenemedi"
        description={error?.message || "Birincil şube kaydı bulunamadı."}
      />
    );
  }

  const { data: closedDays } = await supabase
    .from("closed_days")
    .select("*")
    .eq("branch_id", branch.id)
    .order("day", { ascending: true });

  return <BranchClient branch={branch} closedDays={closedDays ?? []} />;
}

export default function AdminBranchPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <BranchLoader />
    </Suspense>
  );
}
