"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  MessageSquareHeart,
} from "lucide-react";
import { ReviewForm } from "@/components/forms/review-form";
import { Button } from "@/components/ui/button";

type QrView = "landing" | "review";

/**
 * Single-QR landing experience: greets the guest with two primary actions:
 * - "Menüyü Gör" opens `/menu` as a dedicated full-size page.
 * - "Değerlendirme Yap" opens the Obenan-style rating/review workflow.
 */
export function QrHubClient({
  brandName,
  slogan,
  googleReviewUrl,
}: {
  brandName: string;
  slogan: string;
  googleReviewUrl: string | null;
}) {
  const [view, setView] = useState<QrView>("landing");

  function switchView(next: QrView) {
    setView(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-8 pb-20 md:px-6 md:py-12">
      {view === "landing" ? (
        <div className="space-y-8" data-testid="qr-landing">
          <header className="space-y-2 border-b border-line pb-6">
            <p className="text-xs uppercase tracking-[0.08em] text-brand">
              Dijital QR Sistem · Hoş Geldiniz
            </p>
            <h1 className="font-serif text-4xl text-ink md:text-5xl">
              {brandName}
            </h1>
            <p className="text-sm text-muted-foreground">{slogan}</p>
          </header>

          <div className="space-y-4">
            <Link
              href="/menu/gor"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="qr-choice-menu"
              className="group flex w-full items-center justify-between gap-4 rounded-[6px] border border-brand/40 bg-paper p-6 text-left transition-colors hover:border-brand hover:bg-stone"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[6px] bg-ink text-paper transition-colors group-hover:bg-brand">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl text-ink">
                    Menüyü Gör
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Güncel menü PDF&apos;ini doğrudan yeni sekmede tam ekran görüntüleyin.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-brand transition-transform group-hover:translate-x-1" />
            </Link>

            <button
              type="button"
              data-testid="qr-choice-review"
              onClick={() => switchView("review")}
              className="group flex w-full items-center justify-between gap-4 rounded-[6px] border border-line bg-paper p-6 text-left transition-colors hover:border-ink hover:bg-stone"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[6px] bg-stone text-brand transition-colors group-hover:bg-ink group-hover:text-paper">
                  <MessageSquareHeart className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl text-ink">
                    Değerlendirme Yap
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Deneyiminizi puanlayın ve görüşünüzü bizimle paylaşın.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-ink transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs uppercase tracking-[0.08em] text-muted-foreground">
            <Link href="/rezervasyon" className="hover:text-brand">
              Masa Rezervasyonu →
            </Link>
            <Link href="/" className="hover:text-ink">
              Ana Sayfaya Git
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6" data-testid="qr-view-review">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <Button
              type="button"
              variant="outline"
              data-testid="qr-back-home"
              onClick={() => switchView("landing")}
              className="min-h-[44px] gap-2 rounded-[6px] text-xs uppercase tracking-[0.08em]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Ana Seçeneklere Dön</span>
            </Button>

            <Link
              href="/menu/gor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:text-brand"
            >
              <BookOpen className="h-4 w-4" />
              <span>Menüyü Gör</span>
            </Link>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Misafir Görüşü
            </p>
            <h1 className="mt-1 font-serif text-4xl text-ink">
              Deneyiminizi Değerlendirin
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Görüşleriniz yalnızca yönetim ekibimiz tarafından incelenir; olumlu deneyimlerde Google yorumlarına yönlendirilirsiniz.
            </p>
          </div>

          <ReviewForm googleReviewUrl={googleReviewUrl} />
        </div>
      )}
    </div>
  );
}
