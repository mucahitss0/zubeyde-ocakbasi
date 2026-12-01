import { Suspense } from "react";
import QRCode from "qrcode";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { QrClient, type QrTableItem } from "@/components/admin/qr-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

function getSiteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200").replace(
    /\/+$/,
    "",
  );
}

async function makeSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 2,
    color: { dark: "#1C1714", light: "#FFFFFF" },
  });
}

async function QrLoader() {
  const { supabase } = await requireAdminPage();
  const [tablesRes, branchRes] = await Promise.all([
    supabase
      .from("restaurant_tables")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("code", { ascending: true }),
    supabase
      .from("branches")
      .select("areas")
      .eq("is_primary", true)
      .maybeSingle(),
  ]);

  if (tablesRes.error) {
    return (
      <ErrorFallback
        title="Masalar yüklenemedi"
        description={tablesRes.error.message}
      />
    );
  }

  const siteUrl = getSiteOrigin();
  const isTempDomain =
    siteUrl.includes("localhost") ||
    siteUrl.includes("127.0.0.1") ||
    siteUrl.includes(".vercel.app");

  const generalQrUrl = `${siteUrl}/q/menu`;
  const generalQrSvg = await makeSvg(generalQrUrl);

  const tables: QrTableItem[] = await Promise.all(
    (tablesRes.data ?? []).map(async (t) => {
      const qrUrl = `${siteUrl}/q/${t.code}`;
      const qrSvg = await makeSvg(qrUrl);
      return { ...t, qrUrl, qrSvg };
    }),
  );

  return (
    <QrClient
      siteUrl={siteUrl}
      isTempDomain={isTempDomain}
      generalQrUrl={generalQrUrl}
      generalQrSvg={generalQrSvg}
      tables={tables}
      areas={branchRes.data?.areas ?? ["Salon", "Bahçe"]}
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
