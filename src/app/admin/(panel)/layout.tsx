import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { signOutAction } from "@/app/admin/(panel)/actions";
import { Button } from "@/components/ui/button";

async function AdminNavShell({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdminPage();

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-8 md:px-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex flex-wrap items-center gap-6">
          <span className="font-serif text-2xl text-ink">Yönetim Paneli</span>
          <nav aria-label="Yönetim menüsü" className="flex items-center gap-4">
            <Link
              href="/admin"
              className="text-xs uppercase tracking-[0.08em] text-muted-foreground hover:text-ink"
            >
              Özet
            </Link>
            <Link
              href="/admin/urunler"
              className="text-xs uppercase tracking-[0.08em] text-muted-foreground hover:text-ink"
            >
              Ürünler &amp; Stok
            </Link>
            <Link
              href="/admin/siparisler"
              className="text-xs uppercase tracking-[0.08em] text-muted-foreground hover:text-ink"
            >
              Siparişler
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">{user.email}</span>
          <form action={signOutAction}>
            <Button
              type="submit"
              variant="outline"
              className="rounded-[2px] border-line text-xs uppercase tracking-[0.08em]"
            >
              Çıkış Yap
            </Button>
          </form>
        </div>
      </div>

      {children}
    </div>
  );
}

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 text-sm text-muted-foreground md:px-12">
          Yönetim paneli yükleniyor...
        </div>
      }
    >
      <AdminNavShell>{children}</AdminNavShell>
    </Suspense>
  );
}
