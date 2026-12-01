import { Suspense } from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/queries/site";
import { QrHubClient } from "@/components/qr/qr-hub-client";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "QR Menü & Değerlendirme",
  description:
    "Zübeyde Ocakbaşı dijital QR ekranı: menüyü tam boyutta görüntüleyin veya deneyiminizi değerlendirin.",
};

async function QrLoader() {
  const siteRes = await getSiteSettings();
  const settings = siteRes.ok ? siteRes.data : null;

  return (
    <QrHubClient
      brandName={settings?.brand_name || "Zübeyde Ocakbaşı"}
      slogan={settings?.slogan || "Közün başında, geleneğin izinde."}
      googleReviewUrl={settings?.google_review_url || null}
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
