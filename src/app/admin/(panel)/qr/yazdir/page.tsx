import { Suspense } from "react";
import QRCode from "qrcode";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { publicUrl } from "@/lib/storage";
import { QrPrintClient } from "@/components/admin/qr-print-client";
import { AdminSkeleton } from "@/components/states/store-states";

async function QrPrintLoader() {
  const { supabase } = await requireAdminPage();
  const siteRes = await supabase
    .from("site_settings")
    .select("brand_name, logo_path")
    .eq("id", 1)
    .maybeSingle();

  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200"
  ).replace(/\/+$/, "");

  const svg = await QRCode.toString(`${origin}/q/menu`, {
    type: "svg",
    margin: 2,
    color: { dark: "#1C1714", light: "#FFFFFF" },
  });

  return (
    <QrPrintClient
      brandName={siteRes.data?.brand_name || "Zübeyde Ocakbaşı"}
      logoUrl={publicUrl("brand", siteRes.data?.logo_path)}
      cards={[
        {
          code: "menu",
          label: "Genel Menü & Değerlendirme",
          area: "",
          svg,
        },
      ]}
    />
  );
}

export default function AdminQrPrintPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <QrPrintLoader />
    </Suspense>
  );
}
