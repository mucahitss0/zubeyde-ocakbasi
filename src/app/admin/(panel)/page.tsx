import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { formatTRY } from "@/lib/format";
import { ErrorFallback } from "@/components/states/store-states";

async function loadOverviewData() {
  const { supabase } = await requireAdminPage();
  try {
    const [prodRes, varRes, ordRes] = await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("product_variants").select("stock"),
      supabase
        .from("orders")
        .select("id, total_try, status")
        .order("created_at", { ascending: false }),
    ]);

    const productCount = prodRes.count ?? 0;
    const lowStockCount = (varRes.data ?? []).filter((v) => v.stock <= 3).length;
    const orders = ordRes.data ?? [];
    const totalRevenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.total_try), 0);

    return {
      ok: true as const,
      productCount,
      lowStockCount,
      orderCount: orders.length,
      totalRevenue,
    };
  } catch {
    return { ok: false as const };
  }
}

async function AdminOverviewContent() {
  const result = await loadOverviewData();

  if (!result.ok) {
    return <ErrorFallback title="Özet yüklenemedi" />;
  }

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="border border-line bg-paper p-6">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Aktif Ürünler
          </p>
          <p className="price mt-3 font-serif text-4xl text-ink">
            {result.productCount}
          </p>
        </div>
        <div className="border border-line bg-paper p-6">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Düşük Stoklu Varyantlar
          </p>
          <p className="price mt-3 font-serif text-4xl text-brand">
            {result.lowStockCount}
          </p>
        </div>
        <div className="border border-line bg-paper p-6">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Toplam Sipariş ({result.orderCount})
          </p>
          <p className="price mt-3 font-serif text-4xl text-ink">
            {formatTRY(result.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/admin/urunler"
          className="border border-ink bg-ink px-6 py-3 text-xs uppercase tracking-[0.08em] text-paper hover:bg-brand"
        >
          Ürün &amp; Stok Yönetimi
        </Link>
        <Link
          href="/admin/siparisler"
          className="border border-line px-6 py-3 text-xs uppercase tracking-[0.08em] text-ink hover:border-ink"
        >
          Gelen Siparişler
        </Link>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="py-8 text-sm text-muted-foreground">
          Özet verileri yükleniyor...
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
