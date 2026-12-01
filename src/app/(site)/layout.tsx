import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { getPrimaryBranch, getSiteSettings } from "@/lib/queries/site";
import { publicUrl } from "@/lib/storage";

async function SiteHeaderLoader() {
  const res = await getSiteSettings();
  const settings = res.ok ? res.data : null;
  const brandName = settings?.brand_name || "Zübeyde Ocakbaşı";
  const logoUrl = publicUrl("brand", settings?.logo_path);
  return <SiteHeader brandName={brandName} logoUrl={logoUrl} />;
}

async function SiteFooterLoader() {
  const [siteRes, branchRes] = await Promise.all([
    getSiteSettings(),
    getPrimaryBranch(),
  ]);
  const settings = siteRes.ok ? siteRes.data : null;
  const branch = branchRes.ok ? branchRes.data : null;
  return (
    <>
      <SiteFooter settings={settings} branch={branch} />
      <MobileActionBar phone={branch?.phone} whatsapp={branch?.whatsapp} />
    </>
  );
}

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense
        fallback={<SiteHeader brandName="Zübeyde Ocakbaşı" logoUrl={null} />}
      >
        <SiteHeaderLoader />
      </Suspense>
      <main className="flex flex-1 flex-col">{children}</main>
      <Suspense fallback={null}>
        <SiteFooterLoader />
      </Suspense>
    </div>
  );
}
