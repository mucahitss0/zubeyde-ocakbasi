import { Suspense } from "react";
import QRCode from "qrcode";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { publicUrl } from "@/lib/storage";
import { QrPrintClient } from "@/components/admin/qr-print-client";
import { AdminSkeleton } from "@/components/states/store-states";

async function makeSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 2,
    color: { dark: "#1C1714", light: "#FFFFFF" },
  });
}

async function QrPrintLoader() {
  const { supabase } = await requireAdminPage();
  const [siteRes, tablesRes] = await Promise.all([
    supabase
      .from("site_settings")
      .select("brand_name, logo_path")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("restaurant_tables")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200"
  ).replace(/\/+$/, "");

  const cards = await Promise.all([
    {
      code: "menu",
      label: "Genel Menü",
      area: "",
      svg: await makeSvg(`${origin}/q/menu`),
    },
    ...(await Promise.all(
      (tablesRes.data ?? []).map(async (t) => ({
        code: t.code,
        label: t.label,
        area: t.area,
        svg: await makeSvg(`${origin}/q/${t.code}`),
      })),
    )),
  ]);

  return (
    <QrPrintClient
      brandName={siteRes.data?.brand_name || "Zübeyde Ocakbaşı"}
      logoUrl={publicUrl("brand", siteRes.data?.logo_path)}
      cards={cards}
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
