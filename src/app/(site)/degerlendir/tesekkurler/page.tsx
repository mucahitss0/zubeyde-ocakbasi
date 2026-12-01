import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { getSiteSettings } from "@/lib/queries/site";

export const metadata: Metadata = {
  title: "Teşekkür Ederiz",
};

async function ThanksContent() {
  const res = await getSiteSettings();
  const googleUrl = res.ok ? res.data?.google_review_url : null;

  return (
    <div className="mx-auto max-w-xl rounded-[6px] border border-line bg-paper p-8 text-center">
      <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
      <h1 className="mt-4 font-serif text-4xl text-ink">Teşekkür ederiz</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Değerli görüşleriniz yönetim ekibimize iletildi. Zübeyde Ocakbaşı&apos;nı
        tercih ettiğiniz için teşekkür eder, yine bekleriz.
      </p>

      {googleUrl ? (
        <div className="mt-6 rounded-[6px] border border-line bg-stone/60 p-4">
          <p className="text-xs text-muted-foreground">
            Dilerseniz deneyiminizi Google üzerinden de paylaşabilirsiniz:
          </p>
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-ink bg-paper px-5 text-xs uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper"
          >
            <span>Google&apos;da Paylaş</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/menu"
          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-brand px-6 text-xs uppercase tracking-[0.08em] text-white hover:bg-ink"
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

export default function ReviewThanksPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-16 md:px-12">
      <Suspense fallback={null}>
        <ThanksContent />
      </Suspense>
    </div>
  );
}
