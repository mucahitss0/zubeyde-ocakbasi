import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { ContentClient } from "@/components/admin/content-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function ContentLoader() {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return (
      <ErrorFallback
        title="Site ayarları yüklenemedi"
        description={error.message}
      />
    );
  }

  return <ContentClient settings={data ?? null} />;
}

export default function AdminContentPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <ContentLoader />
    </Suspense>
  );
}
