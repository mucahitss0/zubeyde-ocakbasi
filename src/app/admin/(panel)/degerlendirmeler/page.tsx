import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { ReviewsClient } from "@/components/admin/reviews-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function ReviewsLoader() {
  const { supabase } = await requireAdminPage();
  const [revRes, tblRes] = await Promise.all([
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300),
    supabase
      .from("restaurant_tables")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  if (revRes.error) {
    return (
      <ErrorFallback
        title="Değerlendirmeler yüklenemedi"
        description={revRes.error.message}
      />
    );
  }

  return (
    <ReviewsClient
      reviews={revRes.data ?? []}
      tables={tblRes.data ?? []}
    />
  );
}

export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <ReviewsLoader />
    </Suspense>
  );
}
