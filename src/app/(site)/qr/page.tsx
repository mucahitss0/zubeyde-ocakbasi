import { Suspense } from "react";
import type { Metadata } from "next";
import { getMenus, getSiteSettings, getTables } from "@/lib/queries/site";
import { QrHubClient } from "@/components/qr/qr-hub-client";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "QR Menü & Değerlendirme",
  description:
    "Zübeyde Ocakbaşı dijital QR ekranı: güncel menü PDF kataloglarını görüntüleyin veya deneyiminizi değerlendirin.",
};

type SearchParams = Promise<{ masa?: string | string[] }>;

async function QrLoader({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.masa) ? sp.masa[0] : sp.masa;
  const code = raw?.trim().toLowerCase() || "";

  const [siteRes, menusRes, tablesRes] = await Promise.all([
    getSiteSettings(),
    getMenus(),
    code ? getTables() : Promise.resolve(null),
  ]);

  const settings = siteRes.ok ? siteRes.data : null;
  const brandName = settings?.brand_name || "Zübeyde Ocakbaşı";
  const slogan = settings?.slogan || "Közün başında, geleneğin izinde.";

  const menusWithPdf = (menusRes.ok ? menusRes.data : []).filter(
    (m) => m.current_version && m.current_version.page_paths.length > 0,
  );

  let tableCode: string | null = null;
  let tableLabel: string | null = null;

  if (code && tablesRes && tablesRes.ok) {
    const found = tablesRes.data.find((t) => t.code === code);
    if (found) {
      tableCode = found.code;
      tableLabel = `${found.label} (${found.area})`;
    }
  }

  return (
    <QrHubClient
      brandName={brandName}
      slogan={slogan}
      menus={menusWithPdf}
      tableCode={tableCode}
      tableLabel={tableLabel}
    />
  );
}

export default function QrPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QrLoader searchParams={props.searchParams} />
    </Suspense>
  );
}
