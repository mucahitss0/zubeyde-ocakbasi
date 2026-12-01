"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  MessageSquareHeart,
} from "lucide-react";
import type { MenuWithVersion } from "@/types/app";
import { MenuViewer } from "@/components/menu/menu-viewer";
import { ReviewForm } from "@/components/forms/review-form";
import { EmptyState } from "@/components/states/store-states";
import { Button } from "@/components/ui/button";

type QrView = "landing" | "menu" | "review";

/**
 * Single-QR landing experience: greets the guest with two primary actions
 * ("Menüyü Görüntüle" stacked PDF list vs private "Değerlendirme Yap" form).
 */
export function QrHubClient({
  brandName,
  slogan,
  menus,
  tableCode,
  tableLabel,
}: {
  brandName: string;
  slogan: string;
  menus: MenuWithVersion[];
  tableCode: string | null;
  tableLabel: string | null;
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

          {tableLabel ? (
            <div
              data-testid="table-banner"
              className="rounded-[6px] border border-brand/30 bg-stone px-4 py-3 text-sm text-ink"
            >
              Hoş geldiniz ·{" "}
              <strong className="text-brand">{tableLabel}</strong>
            </div>
          ) : null}

          <div className="space-y-4">
            <button
              type="button"
              data-testid="qr-choice-menu"
              onClick={() => switchView("menu")}
              className="group flex w-full items-center justify-between gap-4 rounded-[6px] border border-brand/40 bg-paper p-6 text-left transition-colors hover:border-brand hover:bg-stone"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[6px] bg-ink text-paper transition-colors group-hover:bg-brand">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl text-ink">
                    Menüyü Görüntüle
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Güncel menü PDF kataloglarımızı alt alta inceleyin veya indirin.
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-brand transition-transform group-hover:translate-x-1" />
            </button>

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
                    Deneyiminizi puanlayın ve görüşünüzü yalnızca yönetim ekibimizle paylaşın.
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
      ) : null}

      {view === "menu" ? (
        <div className="space-y-6" data-testid="qr-view-menu">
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

            <button
              type="button"
              onClick={() => switchView("review")}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-brand hover:underline"
            >
              <MessageSquareHeart className="h-4 w-4" />
              <span>Değerlendirme Yap</span>
            </button>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              {brandName}
            </p>
            <h1 className="mt-1 font-serif text-4xl text-ink">
              Menü PDF Kataloglarımız
            </h1>
          </div>

          {menus.length === 0 ? (
            <EmptyState
              eyebrow="Dijital Menü"
              title="Menü yakında"
              description="Güncel menümüz hazırlanıyor. Bu arada değerlendirme bırakabilir veya rezervasyon oluşturabilirsiniz."
              actionLabel="Rezervasyon Yap"
              actionHref="/rezervasyon"
            />
          ) : (
            <MenuViewer menus={menus} />
          )}
        </div>
      ) : null}

      {view === "review" ? (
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

            <button
              type="button"
              onClick={() => switchView("menu")}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:text-brand"
            >
              <BookOpen className="h-4 w-4" />
              <span>Menüyü Görüntüle</span>
            </button>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Misafir Görüşü
            </p>
            <h1 className="mt-1 font-serif text-4xl text-ink">
              Deneyiminizi Değerlendirin
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Paylaştığınız değerlendirmeler web sitesinde yayınlanmaz; yalnızca yönetim ekibimiz tarafından hizmet kalitemizi iyileştirmek amacıyla incelenir.
            </p>
          </div>

          <ReviewForm tableCode={tableCode} tableLabel={tableLabel} />
        </div>
      ) : null}
    </div>
  );
}
