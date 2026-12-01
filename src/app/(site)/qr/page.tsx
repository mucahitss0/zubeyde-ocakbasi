import { Suspense } from "react";
import type { Metadata } from "next";
import { getMenus, getSiteSettings } from "@/lib/queries/site";
import { QrHubClient } from "@/components/qr/qr-hub-client";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "QR Menü & Değerlendirme",
  description:
    "Zübeyde Ocakbaşı dijital QR ekranı: güncel menü PDF kataloglarını görüntüleyin veya deneyiminizi değerlendirin.",
};

async function QrLoader() {
  const [siteRes, menusRes] = await Promise.all([
    getSiteSettings(),
    getMenus(),
  ]);

  const settings = siteRes.ok ? siteRes.data : null;
  const brandName = settings?.brand_name || "Zübeyde Ocakbaşı";
  const slogan = settings?.slogan || "Közün başında, geleneğin izinde.";
  const googleReviewUrl = settings?.google_review_url || null;

  const menusWithPdf = (menusRes.ok ? menusRes.data : []).filter(
    (m) => m.current_version && m.current_version.page_paths.length > 0,
  );

  return (
    <QrHubClient
      brandName={brandName}
      slogan={slogan}
      menus={menusWithPdf}
      googleReviewUrl={googleReviewUrl}
    />
  );
}

export default function QrPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QrLoader />
    </Suspense>
  );
}
