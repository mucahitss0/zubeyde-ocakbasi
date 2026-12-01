import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { getSiteSettings } from "@/lib/queries/site";

export const metadata: Metadata = {
  title: "Teşekkür Ederiz",
};

type SearchParams = Promise<{ puan?: string | string[] }>;

async function ThanksContent({ searchParams }: { searchParams: SearchParams }) {
  const [sp, res] = await Promise.all([searchParams, getSiteSettings()]);
  const rawScore = Array.isArray(sp.puan) ? sp.puan[0] : sp.puan;
  const parsedScore = rawScore ? Number(rawScore) : NaN;
  const isNegativeScore = !Number.isNaN(parsedScore) && parsedScore <= 3;

  const googleUrl = res.ok ? res.data?.google_review_url : null;
  const showGoogleCta = Boolean(googleUrl) && !isNegativeScore;

  return (
    <div className="mx-auto max-w-xl rounded-[6px] border border-line bg-paper p-8 text-center">
      <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
      <h1 className="mt-4 font-serif text-4xl text-ink">Teşekkür ederiz</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {isNegativeScore
          ? "Geri bildiriminiz öncelikli ve gizli olarak doğrudan işletme yöneticimize iletildi. Yaşadığınız aksaklığı telafi etmek isteriz."
          : "Değerli görüşleriniz yönetim ekibimize iletildi. Zübeyde Ocakbaşı'nı tercih ettiğiniz için teşekkür eder, yine bekleriz."}
      </p>

      {showGoogleCta && googleUrl ? (
        <div
          data-testid="thanks-google-cta"
          className="mt-6 rounded-[6px] border border-emerald-700/25 bg-emerald-50/50 p-5"
        >
          <p className="text-xs text-muted-foreground">
            Memnuniyetinizi Google Haritalar üzerinden paylaşarak diğer misafirlerimize de yol gösterebilirsiniz:
          </p>
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
          >
            <span>Google&apos;da Paylaş</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/menu"
          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-brand px-6 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
        >
          Menüye Dön
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-line px-6 text-xs uppercase tracking-[0.08em] text-ink hover:border-ink"
        >
          Ana Sayfa
        </Link>
      </div>
    </div>
  );
}

export default function ReviewThanksPage(props: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-16 md:px-12">
      <Suspense fallback={null}>
        <ThanksContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
