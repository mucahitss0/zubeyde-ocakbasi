import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { GalleryClient } from "@/components/admin/gallery-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

async function AdminGalleryLoader() {
  const { supabase } = await requireAdminPage();
  const [galRes, siteRes] = await Promise.all([
    supabase
      .from("gallery_images")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("site_settings")
      .select("hero_image_id")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (galRes.error) {
    return (
      <ErrorFallback
        title="Galeri yüklenemedi"
        description={galRes.error.message}
      />
    );
  }

  return (
    <GalleryClient
      images={galRes.data ?? []}
      heroImageId={siteRes.data?.hero_image_id ?? null}
    />
  );
}

export default function AdminGalleryPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminGalleryLoader />
    </Suspense>
  );
}
