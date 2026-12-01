import { Suspense } from "react";
import QRCode from "qrcode";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { QrClient } from "@/components/admin/qr-client";
import { AdminSkeleton } from "@/components/states/store-states";

function getSiteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200").replace(
    /\/+$/,
    "",
  );
}

async function QrLoader() {
  await requireAdminPage();

  const siteUrl = getSiteOrigin();
  const isTempDomain =
    siteUrl.includes("localhost") ||
    siteUrl.includes("127.0.0.1") ||
    siteUrl.includes(".vercel.app");

  const generalQrUrl = `${siteUrl}/q/menu`;
  const generalQrSvg = await QRCode.toString(generalQrUrl, {
    type: "svg",
    margin: 2,
    color: { dark: "#1E344D", light: "#FFFFFF" },
  });

  return (
    <QrClient
      siteUrl={siteUrl}
      isTempDomain={isTempDomain}
      generalQrUrl={generalQrUrl}
      generalQrSvg={generalQrSvg}
    />
  );
}

export default function AdminQrPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <QrLoader />
    </Suspense>
  );
}
