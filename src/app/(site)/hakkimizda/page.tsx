import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/queries/site";
import { EmptyState, PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Zübeyde Ocakbaşı hikâyesi ve mutfak anlayışımız.",
};

async function AboutContent() {
  const res = await getSiteSettings();
  const settings = res.ok ? res.data : null;
  const body = settings?.about_body || settings?.about_short || "";

  if (!body) {
    return (
      <EmptyState
        eyebrow="Hakkımızda"
        title="İçerik henüz eklenmedi"
        description="Hikâyemiz yakında eklenecektir."
        actionLabel="Ana Sayfaya Dön"
        actionHref="/"
      />
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {settings?.slogan ? (
        <p className="font-sans text-xl font-semibold text-brand-soft md:text-2xl">
          {settings.slogan}
        </p>
      ) : null}
      <div className="space-y-4 text-base leading-relaxed whitespace-pre-line text-ink">
        {body}
      </div>
      <div className="flex flex-wrap gap-4 pt-4">
        <Link
          href="/menu"
          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-brand px-6 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B]"
        >
          Menüyü Gör
        </Link>
        <Link
          href="/rezervasyon"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-ink px-6 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper"
        >
          Rezervasyon Yap
        </Link>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Hikâyemiz
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink md:text-5xl">
          Hakkımızda
        </h1>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <AboutContent />
      </Suspense>
    </div>
  );
}
