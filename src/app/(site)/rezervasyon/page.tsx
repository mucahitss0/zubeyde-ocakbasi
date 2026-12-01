import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getClosedDays, getPrimaryBranch } from "@/lib/queries/site";
import { ReservationForm } from "@/components/forms/reservation-form";
import { EmptyState, PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Rezervasyon",
  description: "Zübeyde Ocakbaşı online masa rezervasyon talebi.",
};

async function ReservationLoader() {
  await connection();
  const [branchRes, closedRes] = await Promise.all([
    getPrimaryBranch(),
    getClosedDays(),
  ]);

  const branch = branchRes.ok ? branchRes.data : null;
  if (!branch) {
    return (
      <EmptyState
        eyebrow="Rezervasyon"
        title="Rezervasyon sistemi henüz hazır değil"
        description="Lütfen telefon üzerinden bizimle iletişime geçin."
        actionLabel="İletişim"
        actionHref="/iletisim"
      />
    );
  }

  return (
    <ReservationForm
      branch={branch}
      closedDays={closedRes.ok ? closedRes.data : []}
      nowISO={new Date().toISOString()}
    />
  );
}

export default function ReservationPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Masa Ayırtın
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink md:text-5xl">
          Rezervasyon
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tarih ve saat seçerek rezervasyon talebinizi iletin.
        </p>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <ReservationLoader />
      </Suspense>
    </div>
  );
}
