"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ExternalLink,
  Flame,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  submitReviewAction,
  type ReviewFormState,
} from "@/app/(site)/degerlendir/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const initialState: ReviewFormState = {};

const SCORE_LABELS: Record<number, string> = {
  1: "Çok Kötü",
  2: "Geliştirilmeli",
  3: "Orta",
  4: "İyi",
  5: "Mükemmel",
};

const SUB_METRICS = [
  { name: "food", label: "Lezzet" },
  { name: "service", label: "Servis & İlgi" },
  { name: "cleanliness", label: "Hijyen & Temizlik" },
  { name: "value", label: "Fiyat / Performans" },
  { name: "atmosphere", label: "Atmosfer" },
] as const;

/**
 * Obenan-inspired smart review routing:
 * - Guest selects 1–5 overall score first.
 * - 4–5 scores surface a prominent Google Review CTA (when configured) plus
 *   an optional internal appreciation note.
 * - 1–3 scores stay strictly private and open a focused service-recovery
 *   feedback form sent directly to management.
 */
export function ReviewForm({
  googleReviewUrl = null,
}: {
  googleReviewUrl?: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    submitReviewAction,
    initialState,
  );

  const [overall, setOverall] = useState<number>(0);
  const [subScores, setSubScores] = useState<Record<string, number>>({});
  const [nps, setNps] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  const isPositive = overall >= 4;
  const isNegative = overall >= 1 && overall <= 3;

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-6 rounded-[6px] border border-line bg-paper p-6 md:p-8"
    >
      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="rev-website">Web sitesi</label>
        <input
          id="rev-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <input type="hidden" name="tableCode" value="" />
      <input
        type="hidden"
        name="overall"
        value={overall > 0 ? String(overall) : ""}
      />
      {SUB_METRICS.map((m) => (
        <input
          key={m.name}
          type="hidden"
          name={m.name}
          value={subScores[m.name] ? String(subScores[m.name]) : ""}
        />
      ))}
      <input type="hidden" name="nps" value={nps !== null ? String(nps) : ""} />

      {state.error ? (
        <div
          role="alert"
          data-testid="review-error"
          className="rounded-[6px] border border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      {/* Step 1: Quick Overall Rating */}
      <div className="space-y-3">
        <div>
          <Label className="text-base font-medium text-ink">
            Deneyiminiz nasıldı? <span className="text-brand">*</span>
          </Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            1 ile 5 arasında bir puan seçerek devam edin.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Genel puan (1-5)"
          className="grid grid-cols-5 gap-2"
        >
          {[1, 2, 3, 4, 5].map((score) => {
            const active = overall >= score;
            const selected = overall === score;
            return (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${score} puan — ${SCORE_LABELS[score]}`}
                data-testid={`overall-star-${score}`}
                onClick={() => setOverall(score)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                    e.preventDefault();
                    setOverall(Math.min(5, (overall || 0) + 1));
                  } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                    e.preventDefault();
                    setOverall(Math.max(1, (overall || 2) - 1));
                  }
                }}
                className={cn(
                  "flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-[6px] border px-2 py-2 transition-colors",
                  selected
                    ? "border-brand bg-brand text-white"
                    : active
                      ? "border-brand/50 bg-brand/10 text-brand"
                      : "border-line bg-paper text-muted-foreground hover:border-ink",
                )}
              >
                <Flame
                  className={cn(
                    "h-5 w-5",
                    selected
                      ? "fill-white text-white"
                      : active
                        ? "fill-brand text-brand"
                        : "",
                  )}
                />
                <span className="text-xs font-medium tabular-nums">
                  {score}
                </span>
                <span
                  className={cn(
                    "hidden text-[10px] sm:inline",
                    selected ? "text-white/90" : "text-muted-foreground",
                  )}
                >
                  {SCORE_LABELS[score]}
                </span>
              </button>
            );
          })}
        </div>
        {state.fieldErrors?.overall?.[0] ? (
          <p className="text-xs text-destructive">{state.fieldErrors.overall[0]}</p>
        ) : null}
      </div>

      {/* Step 2A: Obenan Positive Routing (4-5) */}
      {isPositive ? (
        <div
          data-testid="obenan-positive-route"
          className="space-y-4 rounded-[6px] border border-emerald-700/30 bg-emerald-50/60 p-5"
        >
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-ink">
                Harika! Deneyiminizden memnun kalmanıza çok sevindik.
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {googleReviewUrl
                  ? "Memnuniyetinizi Google Haritalar üzerinden paylaşarak Zübeyde Ocakbaşı’na büyük destek olabilirsiniz. İsterseniz aşağıdan ekibimize de doğrudan not bırakabilirsiniz."
                  : "İsterseniz aşağıdan ekibimize kısa bir teşekkür notu bırakabilirsiniz."}
              </p>
            </div>
          </div>

          {googleReviewUrl ? (
            <div className="flex flex-wrap gap-3">
              <a
                href={googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="google-review-btn"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
              >
                <span>Google&apos;da Yorum Yap</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Step 2B: Obenan Private Recovery Routing (1-3) */}
      {isNegative ? (
        <div
          data-testid="obenan-negative-route"
          className="space-y-2 rounded-[6px] border border-brand/40 bg-brand/5 p-5"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-ink">
                Geri bildiriminiz yalnızca işletme yöneticimize iletilir
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Beklentilerinizi tam karşılayamadığımız için üzgünüz. Aşağıya yazacağınız görüşler kamuya açık sitelerde veya web sitemizde yayınlanmaz; doğrudan yönetim ekibimiz tarafından incelenip telafi için değerlendirilir.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Comment */}
      <div className="space-y-1.5 border-t border-line pt-5">
        <div className="flex items-center justify-between">
          <Label htmlFor="rev-comment">
            {isNegative
              ? "Neyi daha iyi yapabilirdik?"
              : "Görüş ve Önerileriniz (İsteğe Bağlı)"}
          </Label>
          <span className="text-xs tabular-nums text-muted-foreground">
            {comment.length} / 1000
          </span>
        </div>
        <Textarea
          id="rev-comment"
          name="comment"
          rows={isNegative ? 4 : 3}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            isNegative
              ? "Yaşadığınız aksaklığı veya geliştirmemizi istediğiniz noktayı bizimle paylaşın..."
              : "Beğendiğiniz veya eklemek istediğiniz bir detay varsa yazabilirsiniz..."
          }
        />
      </div>

      {/* Collapsible Optional Sub-Ratings & NPS */}
      <div className="border-t border-line pt-4">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground hover:text-ink"
        >
          <span>Detay Puanları Göster (İsteğe Bağlı)</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              showDetails ? "rotate-180" : "",
            )}
          />
        </button>

        {showDetails ? (
          <div className="mt-4 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SUB_METRICS.map((m) => {
                const val = subScores[m.name] ?? 0;
                return (
                  <div key={m.name} className="space-y-1.5">
                    <span className="block text-sm text-ink">{m.label}</span>
                    <div
                      role="radiogroup"
                      aria-label={`${m.label} puanı`}
                      className="flex gap-1.5"
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={val === s}
                          onClick={() =>
                            setSubScores((prev) => ({
                              ...prev,
                              [m.name]: val === s ? 0 : s,
                            }))
                          }
                          className={cn(
                            "min-h-[40px] min-w-[40px] rounded-[6px] border text-sm tabular-nums transition-colors",
                            val === s
                              ? "border-ink bg-ink text-paper"
                              : "border-line bg-paper text-ink hover:bg-stone",
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <Label className="text-sm text-ink">
                Bizi arkadaşlarınıza tavsiye etme olasılığınız nedir?
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: 11 }).map((_, idx) => {
                  const selected = nps === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setNps(selected ? null : idx)}
                      className={cn(
                        "min-h-[40px] min-w-[38px] rounded-[6px] border text-xs font-medium tabular-nums transition-colors",
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-paper text-ink hover:bg-stone",
                      )}
                    >
                      {idx}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>0 — Hiç olası değil</span>
                <span>10 — Kesinlikle tavsiye ederim</span>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Optional Guest Contact */}
      <div className="space-y-4 border-t border-line pt-5">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          {isNegative
            ? "Telafi İçin Sizinle İletişime Geçelim mi? (İsteğe Bağlı)"
            : "İletişim Bilgileri (İsteğe Bağlı)"}
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="rev-name">Adınız</Label>
            <Input
              id="rev-name"
              name="guestName"
              maxLength={80}
              placeholder="İsteğe bağlı"
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rev-contact">Telefon veya E-posta</Label>
            <Input
              id="rev-contact"
              name="contact"
              maxLength={120}
              placeholder="Geri dönüş isterseniz yazabilirsiniz"
              className="h-11"
            />
          </div>
        </div>

        <label className="flex min-h-[40px] cursor-pointer items-start gap-3 text-sm text-muted-foreground">
          <input
            type="checkbox"
            name="consentContact"
            className="mt-1 h-4 w-4 accent-brand"
          />
          <span>
            Gerekli görülürse işletme yöneticisinin benimle iletişime geçmesini onaylıyorum.
          </span>
        </label>
      </div>

      {/* Required KVKK */}
      <div className="space-y-1.5 border-t border-line pt-5">
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            name="consentKvkk"
            data-testid="rev-kvkk"
            className="mt-1 h-4 w-4 accent-brand"
          />
          <span>
            <Link
              href="/kvkk"
              target="_blank"
              className="underline hover:text-brand"
            >
              KVKK Aydınlatma Metni
            </Link>
            &apos;ni okudum; görüşlerimin yalnızca işletme içi kalite değerlendirmesi amacıyla kaydedilmesini onaylıyorum.
          </span>
        </label>
        {state.fieldErrors?.consentKvkk?.[0] ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.consentKvkk[0]}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        data-testid="rev-submit"
        className="min-h-[48px] w-full rounded-[6px] bg-brand text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863] sm:w-auto sm:px-10"
      >
        {isPending
          ? "Gönderiliyor..."
          : isNegative
            ? "Yönetime Gizli Gönder"
            : "Değerlendirmeyi Gönder"}
      </Button>
    </form>
  );
}
