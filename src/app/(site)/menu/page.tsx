import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { MessageSquareHeart } from "lucide-react";
import { getMenus, getTables } from "@/lib/queries/site";
import { MenuViewer } from "@/components/menu/menu-viewer";
import { EmptyState, MenuSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Menü",
  description: "Zübeyde Ocakbaşı güncel yemek ve içecek menüsü.",
};

type SearchParams = Promise<{ masa?: string | string[] }>;

async function TableContextBar({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.masa) ? sp.masa[0] : sp.masa;
  const code = raw?.trim().toLowerCase() || "";

  let matchedCode: string | null = null;
  let tableLabel: string | null = null;

  if (code) {
    const tblRes = await getTables();
    if (tblRes.ok) {
      const found = tblRes.data.find((t) => t.code === code);
      if (found) {
        matchedCode = found.code;
        tableLabel = found.label;
      }
    }
  }

  const reviewHref = matchedCode
    ? `/degerlendir?masa=${encodeURIComponent(matchedCode)}`
    : "/degerlendir";

  return (
    <>
      {tableLabel ? (
        <div
          data-testid="table-banner"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-brand/30 bg-stone px-4 py-3 text-sm"
        >
          <p className="font-medium text-ink">
            <span className="text-brand">{tableLabel}</span> · Dijital Menü
          </p>
          <Link
            href={reviewHref}
            className="text-xs font-medium uppercase tracking-[0.08em] text-brand hover:underline"
          >
            Deneyiminizi Değerlendirin →
          </Link>
        </div>
      ) : null}

      <div className="fixed inset-x-0 bottom-14 z-30 flex justify-center px-4 md:bottom-6 md:pointer-events-none">
        <Link
          href={reviewHref}
          className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-ink px-5 text-xs font-medium uppercase tracking-[0.08em] text-paper transition-colors hover:border-brand hover:bg-brand"
        >
          <MessageSquareHeart className="h-4 w-4" />
          <span>Deneyiminizi Değerlendirin</span>
        </Link>
      </div>
    </>
  );
}

async function MenuContent() {
  const res = await getMenus();
  const menusWithPdf = (res.ok ? res.data : []).filter(
    (m) => m.current_version && m.current_version.page_paths.length > 0,
  );

  if (menusWithPdf.length === 0) {
    return (
      <EmptyState
        eyebrow="Dijital Menü"
        title="Menü yakında"
        description="Güncel menümüz hazırlanıyor. Bu arada rezervasyon oluşturabilir veya bizimle iletişime geçebilirsiniz."
        actionLabel="Rezervasyon Yap"
        actionHref="/rezervasyon"
      />
    );
  }

  return <MenuViewer menus={menusWithPdf} />;
}

export default function MenuPage(props: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-8 pb-28 md:px-6 md:py-12">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Soframız
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink">Menü</h1>
      </div>

      <Suspense fallback={null}>
        <TableContextBar searchParams={props.searchParams} />
      </Suspense>

      <Suspense fallback={<MenuSkeleton />}>
        <MenuContent />
      </Suspense>
    </div>
  );
}
