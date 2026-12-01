import { Suspense } from "react";
import { requireAdminPage } from "@/lib/supabase/admin-guard";
import { addDaysISO, getIstanbulParts } from "@/lib/hours";
import {
  ReportsClient,
  type QrReportData,
  type ReservationReportData,
  type ReviewReportData,
} from "@/components/admin/reports-client";
import { AdminSkeleton, ErrorFallback } from "@/components/states/store-states";

type SearchParams = Promise<{ from?: string; to?: string }>;

async function ReportsLoader({ searchParams }: { searchParams: SearchParams }) {
  const { supabase } = await requireAdminPage();
  const sp = await searchParams;
  const { dateISO: todayISO } = getIstanbulParts();

  const from =
    sp.from && /^\d{4}-\d{2}-\d{2}$/.test(sp.from)
      ? sp.from
      : addDaysISO(todayISO, -29);
  const to =
    sp.to && /^\d{4}-\d{2}-\d{2}$/.test(sp.to) ? sp.to : todayISO;

  const [revRes, resRes, qrRes] = await Promise.all([
    supabase.rpc("admin_review_report", { p_from: from, p_to: to }),
    supabase.rpc("admin_reservation_report", { p_from: from, p_to: to }),
    supabase.rpc("admin_qr_report", { p_from: from, p_to: to }),
  ]);

  if (revRes.error || resRes.error || qrRes.error) {
    return (
      <ErrorFallback
        title="Raporlar yüklenemedi"
        description={
          revRes.error?.message ||
          resRes.error?.message ||
          qrRes.error?.message
        }
      />
    );
  }

  return (
    <ReportsClient
      from={from}
      to={to}
      reviewReport={revRes.data as unknown as ReviewReportData}
      reservationReport={resRes.data as unknown as ReservationReportData}
      qrReport={qrRes.data as unknown as QrReportData}
    />
  );
}

export default function AdminReportsPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <ReportsLoader searchParams={props.searchParams} />
    </Suspense>
  );
}
