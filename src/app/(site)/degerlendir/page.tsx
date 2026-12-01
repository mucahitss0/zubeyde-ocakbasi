import { Suspense } from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/queries/site";
import { ReviewForm } from "@/components/forms/review-form";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Görüş & Değerlendirme",
  description:
    "Zübeyde Ocakbaşı deneyiminizi puanlayın. Görüşleriniz hizmet kalitemizi geliştirmek için incelenir.",
};

async function ReviewLoader() {
  const siteRes = await getSiteSettings();
  const googleReviewUrl = siteRes.ok
    ? (siteRes.data?.google_review_url ?? null)
    : null;

  return <ReviewForm googleReviewUrl={googleReviewUrl} />;
}

export default function ReviewPage() {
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
          Önce memnuniyet puanınızı seçin. Geri bildirimleriniz web sitemizde yayınlanmaz; olumlu puanlarda Google yorumlarına yönlendirilirsiniz, düşük puanlarda ise notunuz doğrudan yöneticimize iletilir.
        </p>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <ReviewLoader />
      </Suspense>
    </div>
  );
}
