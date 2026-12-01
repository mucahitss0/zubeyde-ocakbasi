import { Suspense } from "react";
import Link from "next/link";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import {
  addDaysISO,
  formatIstanbulDateTime,
  formatIstanbulTime,
  getIstanbulParts,
} from "@/lib/hours";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";
import { Badge } from "@/components/ui/badge";

const STATUS_LABEL: Record<string, string> = {
  pending: "Onay Bekliyor",
  confirmed: "Onaylandı",
  rejected: "Reddedildi",
  cancelled: "İptal",
  completed: "Geldi",
  no_show: "Gelmedi",
};

async function OverviewContent() {
  const { supabase } = await requireAdminPage();
  const { dateISO: todayISO } = getIstanbulParts();
  const sevenDaysAgo = addDaysISO(todayISO, -6);

  const todayStart = `${todayISO}T00:00:00+03:00`;
  const todayEnd = `${todayISO}T23:59:59+03:00`;

  try {
    const [
      todayRes,
      pendingRes,
      reportRes,
      lowReviewsRes,
      qrTodayRes,
    ] = await Promise.all([
      supabase
        .from("reservations")
        .select("id, code, guest_name, party_size, reserved_at, status, area")
        .gte("reserved_at", todayStart)
        .lte("reserved_at", todayEnd)
        .order("reserved_at", { ascending: true }),
      supabase
        .from("reservations")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase.rpc("admin_review_report", {
        p_from: sevenDaysAgo,
        p_to: todayISO,
      }),
      supabase
        .from("reviews")
        .select("id, overall, comment, created_at, guest_name")
        .lte("overall", 3)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("qr_scans")
        .select("id", { count: "exact", head: true })
        .gte("scanned_at", todayStart),
    ]);

    const todayList = todayRes.data ?? [];
    const pendingCount = pendingRes.count ?? 0;
    const qrTodayCount = qrTodayRes.count ?? 0;

    const reportObj = reportRes.data as
      | { summary?: { avg_overall?: number | null; nps?: number | null; total?: number } }
      | null;
    const avg7 = reportObj?.summary?.avg_overall ?? null;
    const nps7 = reportObj?.summary?.nps ?? null;
    const lowReviews = lowReviewsRes.data ?? [];

    return (
      <div className="space-y-8">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Günlük Durum
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">Genel Özet</h1>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[6px] border border-line bg-paper p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Bugünkü Rezervasyon
            </p>
            <p className="mt-2 font-serif text-4xl tabular-nums text-ink">
              {todayList.length}
            </p>
          </div>
          <div className="rounded-[6px] border border-line bg-paper p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Onay Bekleyen Talep
            </p>
            <p className="mt-2 font-serif text-4xl tabular-nums text-brand">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-[6px] border border-line bg-paper p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              7 Gün Puan / NPS
            </p>
            <p className="mt-2 font-serif text-3xl tabular-nums text-ink">
              {avg7 !== null ? `${avg7}/5` : "—"}
              <span className="ml-2 text-base text-muted-foreground">
                {nps7 !== null ? `NPS ${nps7}` : ""}
              </span>
            </p>
          </div>
          <div className="rounded-[6px] border border-line bg-paper p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Bugünkü QR Okutma
            </p>
            <p className="mt-2 font-serif text-4xl tabular-nums text-ink">
              {qrTodayCount}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-[6px] border border-line bg-paper p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl text-ink">
                Bugünkü Rezervasyonlar
              </h2>
              <Link
                href="/admin/rezervasyonlar"
                className="text-xs uppercase tracking-[0.06em] text-brand hover:underline"
              >
                Tümünü Yönet
              </Link>
            </div>
            {todayList.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Bugün için kayıtlı rezervasyon yok.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {todayList.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">
                        <span className="tabular-nums text-brand">
                          {formatIstanbulTime(r.reserved_at)}
                        </span>{" "}
                        · {r.guest_name} ({r.party_size} kişi)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Kod: {r.code}
                        {r.area ? ` · ${r.area}` : ""}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-line text-xs font-normal"
                    >
                      {STATUS_LABEL[r.status] || r.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[6px] border border-line bg-paper p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl text-ink">
                Son Düşük Puanlar (≤ 3)
              </h2>
              <Link
                href="/admin/degerlendirmeler"
                className="text-xs uppercase tracking-[0.06em] text-brand hover:underline"
              >
                Tüm Değerlendirmeler
              </Link>
            </div>
            {lowReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Henüz düşük puanlı değerlendirme bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {lowReviews.map((rev) => (
                  <li key={rev.id} className="py-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-brand">
                        {rev.overall} / 5
                        {rev.guest_name ? ` · ${rev.guest_name}` : ""}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatIstanbulDateTime(rev.created_at)}
                      </span>
                    </div>
                    {rev.comment ? (
                      <p className="mt-1 line-clamp-2 text-muted-foreground">
                        {rev.comment}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    );
  } catch {
    return <ErrorFallback title="Özet verileri yüklenemedi" />;
  }
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <OverviewContent />
    </Suspense>
  );
}
