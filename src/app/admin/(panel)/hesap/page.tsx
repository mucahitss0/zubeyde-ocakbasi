import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { AccountClient } from "@/components/admin/account-client";
import { AdminSkeleton } from "@/components/states/store-states";

async function AccountLoader() {
  const { user } = await requireAdminPage();
  return <AccountClient currentEmail={user.email || ""} />;
}

export default function AdminAccountPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AccountLoader />
    </Suspense>
  );
}
