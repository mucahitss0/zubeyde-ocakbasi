import { Suspense } from "react";
import type { Metadata } from "next";
import { getTables } from "@/lib/queries/site";
import { ReviewForm } from "@/components/forms/review-form";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Görüş & Değerlendirme",
  description:
    "Zübeyde Ocakbaşı deneyiminizi bizimle paylaşın. Görüşleriniz yalnızca hizmet kalitemizi geliştirmek için incelenir.",
};

type SearchParams = Promise<{ masa?: string | string[] }>;

async function ReviewLoader({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.masa) ? sp.masa[0] : sp.masa;
  const code = raw?.trim().toLowerCase() || "";

  let tableCode: string | null = null;
  let tableLabel: string | null = null;

  if (code) {
    const tblRes = await getTables();
    if (tblRes.ok) {
      const found = tblRes.data.find((t) => t.code === code);
      if (found) {
        tableCode = found.code;
        tableLabel = `${found.label} (${found.area})`;
      }
    }
  }

  return <ReviewForm tableCode={tableCode} tableLabel={tableLabel} />;
}

export default function ReviewPage(props: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Misafir Görüşü
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink md:text-5xl">
          Deneyiminizi Değerlendirin
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Paylaştığınız değerlendirmeler web sitesinde yayınlanmaz; yalnızca yönetim ekibimiz tarafından hizmet kalitemizi iyileştirmek amacıyla incelenir.
        </p>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <ReviewLoader searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
