import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getMenus, getSiteSettings } from "@/lib/queries/site";
import { publicUrl } from "@/lib/storage";

export const metadata: Metadata = {
  title: "Menü (Tam Ekran)",
  description: "Zübeyde Ocakbaşı tam ekran dijital PDF menü.",
};

async function FullscreenMenuLoader() {
  const [siteRes, menusRes] = await Promise.all([
    getSiteSettings(),
    getMenus(),
  ]);

  const brandName =
    (siteRes.ok ? siteRes.data?.brand_name : null) || "Zübeyde Ocakbaşı";

  const validMenus = (menusRes.ok ? menusRes.data : []).filter(
    (m) => m.current_version && m.current_version.page_paths.length > 0,
  );

  if (validMenus.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#24211f] px-6 text-center text-white">
        <p className="text-xs uppercase tracking-[0.12em] text-white/60">
          {brandName}
        </p>
        <h1 className="mt-2 font-serif text-3xl">Menü yakında</h1>
        <p className="mt-2 max-w-md text-sm text-white/75">
          Güncel PDF menümüz hazırlanıyor.
        </p>
        <Link
          href="/qr"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-[6px] border border-white/25 px-5 text-xs uppercase tracking-[0.08em] text-white hover:bg-white hover:text-black"
        >
          Geri Dön
        </Link>
      </div>
    );
  }

  return (
    <main
      className="min-h-screen w-full bg-[#24211f] text-white"
      data-testid="fullscreen-menu-viewer"
    >
      {validMenus.length > 1 ? (
        <nav
          aria-label="Menü PDF listesi"
          className="sticky top-0 z-30 flex flex-wrap items-center justify-center gap-2 border-b border-white/10 bg-[#24211f]/95 px-4 py-3 backdrop-blur-xs"
        >
          {validMenus.map((m, idx) => (
            <a
              key={m.id}
              href={`#pdf-${m.slug}`}
              className="inline-flex min-h-[36px] items-center rounded-[6px] border border-white/20 px-3 text-xs font-medium uppercase tracking-[0.08em] text-white hover:bg-white hover:text-black"
            >
              {idx + 1}. {m.title}
            </a>
          ))}
        </nav>
      ) : null}

      <div className="mx-auto w-full max-w-5xl space-y-6 px-0 py-0 md:px-6 md:py-6">
        {validMenus.map((menu, menuIdx) => {
          const version = menu.current_version!;
          return (
            <section
              key={menu.id}
              id={`pdf-${menu.slug}`}
              className="space-y-3"
            >
              {validMenus.length > 1 ? (
                <div className="px-4 pt-4 md:px-0 md:pt-0">
                  <p className="text-xs uppercase tracking-[0.1em] text-white/70">
                    {menuIdx + 1}. {menu.title} ({version.page_count} sayfa)
                  </p>
                </div>
              ) : null}

              <div className="space-y-2 md:space-y-4">
                {version.page_paths.map((path, pageIdx) => {
                  const src = publicUrl("menus", path);
                  if (!src) return null;
                  return (
                    <div
                      key={path}
                      className="w-full overflow-hidden bg-white shadow-lg"
                    >
                      <Image
                        src={src}
                        alt={`${menu.title} — Sayfa ${pageIdx + 1}`}
                        width={version.page_width || 1600}
                        height={version.page_height || 2260}
                        priority={menuIdx === 0 && pageIdx === 0}
                        unoptimized
                        sizes="100vw"
                        className="block h-auto w-full"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

export default function FullscreenMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#24211f] text-sm text-white/70">
          Menü yükleniyor...
        </div>
      }
    >
      <FullscreenMenuLoader />
    </Suspense>
  );
}
