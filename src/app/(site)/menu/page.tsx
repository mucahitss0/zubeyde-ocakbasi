import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, MessageSquareHeart } from "lucide-react";
import { getMenus } from "@/lib/queries/site";
import { MenuViewer } from "@/components/menu/menu-viewer";
import { EmptyState, MenuSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Menü",
  description: "Zübeyde Ocakbaşı güncel yemek ve içecek menüsü.",
};

async function MenuContent() {
  const res = await getMenus();
  const menusWithPdf = (res.ok ? res.data : []).filter(
    (m) => m.current_version && m.current_version.page_paths.length > 0,
  );

  if (menusWithPdf.length === 0) {
    return (
      <div className="px-4 md:px-0">
        <EmptyState
          eyebrow="Dijital Menü"
          title="Menü yakında"
          description="Güncel menümüz hazırlanıyor. Bu arada rezervasyon oluşturabilir veya bizimle iletişime geçebilirsiniz."
          actionLabel="Rezervasyon Yap"
          actionHref="/rezervasyon"
        />
      </div>
    );
  }

  return <MenuViewer menus={menusWithPdf} />;
}

export default function MenuPage() {
  return (
    <div className="w-full pb-28" data-testid="menu-page-container">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-4 pt-6 pb-4 md:px-8 md:pt-10">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Soframız
          </p>
          <h1 className="mt-1 font-serif text-4xl text-ink">Menü</h1>
        </div>

        <Link
          href="/qr"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs uppercase tracking-[0.08em] text-muted-foreground hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>QR Seçenekleri</span>
        </Link>
      </div>

      <div className="fixed inset-x-0 bottom-14 z-30 flex justify-center px-4 md:bottom-6 md:pointer-events-none">
        <Link
          href="/degerlendir"
          className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-ink px-5 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:border-[#133863] hover:bg-[#133863]"
        >
          <MessageSquareHeart className="h-4 w-4" />
          <span>Deneyiminizi Değerlendirin</span>
        </Link>
      </div>

      <div className="mx-auto w-full max-w-7xl px-0 md:px-8">
        <Suspense fallback={<MenuSkeleton />}>
          <MenuContent />
        </Suspense>
      </div>
    </div>
  );
}
