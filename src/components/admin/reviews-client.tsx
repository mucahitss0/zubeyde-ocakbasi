"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star } from "lucide-react";
import type { RestaurantTableRow, ReviewRow } from "@/types/app";
import { updateReviewAction } from "@/app/admin/(panel)/_actions/reviews";
import { formatIstanbulDateTime } from "@/lib/hours";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const SUGGESTED_TAGS = [
  "servis hızı",
  "lezzet",
  "porsiyon",
  "fiyat",
  "temizlik",
  "personel",
  "bekleme",
  "atmosfer",
];

const STATUS_LABELS: Record<string, string> = {
  new: "Yeni",
  reviewed: "İncelendi",
  actioned: "Aksiyon Alındı",
};

export function ReviewsClient({
  reviews,
  tables,
}: {
  reviews: ReviewRow[];
  tables: RestaurantTableRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [maxScore, setMaxScore] = useState<string>("5");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [tableFilter, setTableFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const [drafts, setDrafts] = useState<
    Record<string, { status: string; tags: string[]; adminNote: string; newTag: string }>
  >({});

  const tableMap = new Map(tables.map((t) => [t.id, t]));

  function getDraft(r: ReviewRow) {
    return (
      drafts[r.id] ?? {
        status: r.status,
        tags: r.tags ?? [],
        adminNote: r.admin_note ?? "",
        newTag: "",
      }
    );
  }

  function setDraft(
    id: string,
    r: ReviewRow,
    patch: Partial<{ status: string; tags: string[]; adminNote: string; newTag: string }>,
  ) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(r), ...patch },
    }));
  }

  const filtered = reviews.filter((r) => {
    if (r.overall > Number(maxScore)) return false;
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (tableFilter !== "all") {
      if (tableFilter === "none" && r.table_id !== null) return false;
      if (tableFilter !== "none" && r.table_id !== tableFilter) return false;
    }
    if (dateFrom || dateTo) {
      const istDate = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Europe/Istanbul",
      }).format(new Date(r.created_at));
      if (dateFrom && istDate < dateFrom) return false;
      if (dateTo && istDate > dateTo) return false;
    }
    return true;
  });

  function saveReview(r: ReviewRow) {
    const d = getDraft(r);
    startTransition(async () => {
      const res = await updateReviewAction({
        id: r.id,
        status: d.status,
        tags: d.tags,
        adminNote: d.adminNote,
      });
      if (!res.ok) {
        toast.error(res.message || "Güncellenemedi.");
        return;
      }
      toast.success(res.message || "Kaydedildi.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Sadece Yönetime Özel
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">
          Müşteri Değerlendirmeleri
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Değerlendirmeler sitede kesinlikle yayınlanmaz; yalnızca iç iyileştirme ve raporlama içindir.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-[6px] border border-line bg-paper p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1">
          <Label htmlFor="rev-max-score" className="text-xs">
            Puan Filtresi
          </Label>
          <select
            id="rev-max-score"
            value={maxScore}
            onChange={(e) => setMaxScore(e.target.value)}
            className="h-10 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
          >
            <option value="5">Tümü (1–5)</option>
            <option value="4">4 ve altı</option>
            <option value="3">3 ve altı</option>
            <option value="2">2 ve altı (Düşük)</option>
            <option value="1">Yalnızca 1 puan</option>
          </select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="rev-status" className="text-xs">
            Durum
          </Label>
          <select
            id="rev-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
          >
            <option value="all">Tümü</option>
            <option value="new">Yeni</option>
            <option value="reviewed">İncelendi</option>
            <option value="actioned">Aksiyon Alındı</option>
          </select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="rev-table" className="text-xs">
            Masa
          </Label>
          <select
            id="rev-table"
            value={tableFilter}
            onChange={(e) => setTableFilter(e.target.value)}
            className="h-10 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
          >
            <option value="all">Tüm Masalar</option>
            <option value="none">Masa Belirtilmedi</option>
            {tables.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label} ({t.area})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="rev-from" className="text-xs">
            Başlangıç
          </Label>
          <Input
            id="rev-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-10"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="rev-to" className="text-xs">
            Bitiş
          </Label>
          <Input
            id="rev-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[6px] border border-line bg-paper p-10 text-center text-sm text-muted-foreground">
          Seçili kriterlere uygun değerlendirme yok.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => {
            const tbl = r.table_id ? tableMap.get(r.table_id) : null;
            const d = getDraft(r);

            return (
              <div
                key={r.id}
                className="rounded-[6px] border border-line bg-paper p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-[4px] bg-brand/10 px-2.5 py-0.5 text-sm font-semibold text-brand tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-brand text-brand" />
                        {r.overall} / 5
                      </span>
                      {r.nps !== null ? (
                        <Badge variant="outline" className="border-line tabular-nums">
                          NPS: {r.nps}/10
                        </Badge>
                      ) : null}
                      <Badge
                        variant="outline"
                        className={
                          r.overall >= 4
                            ? "border-emerald-700/40 text-emerald-800"
                            : "border-brand/40 text-brand"
                        }
                      >
                        {r.overall >= 4
                          ? "4–5 Puan · Olumlu / Google"
                          : "1–3 Puan · Gizli Telafi"}
                      </Badge>
                      <Badge variant="outline" className="border-line">
                        {STATUS_LABELS[r.status] || r.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {tbl ? `${tbl.label} (${tbl.area})` : "Tek QR / Web"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {formatIstanbulDateTime(r.created_at)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground tabular-nums">
                      {r.food ? <span>Lezzet: {r.food}/5</span> : null}
                      {r.service ? <span>Servis: {r.service}/5</span> : null}
                      {r.cleanliness ? <span>Hijyen: {r.cleanliness}/5</span> : null}
                      {r.value ? <span>Fiyat/Perf.: {r.value}/5</span> : null}
                      {r.atmosphere ? <span>Atmosfer: {r.atmosphere}/5</span> : null}
                    </div>

                    {r.comment ? (
                      <p className="mt-2 rounded-[6px] bg-stone px-3.5 py-2.5 text-sm text-ink">
                        {r.comment}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs italic text-muted-foreground">
                        Yazılı yorum bırakılmadı.
                      </p>
                    )}

                    {r.guest_name || r.contact ? (
                      <p className="text-xs text-muted-foreground">
                        Misafir: {r.guest_name || "Anonim"}
                        {r.contact && r.consent_contact
                          ? ` · İletişim izni var: ${r.contact}`
                          : r.contact
                            ? " · İletişim bırakıldı (geri dönüş izni işaretlenmemiş)"
                            : ""}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Moderation controls */}
                <div className="mt-4 space-y-3 border-t border-line pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Konular:</span>
                    {SUGGESTED_TAGS.map((tag) => {
                      const active = d.tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setDraft(r.id, r, {
                              tags: active
                                ? d.tags.filter((t) => t !== tag)
                                : [...d.tags, tag],
                            })
                          }
                          className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                            active
                              ? "border-ink bg-ink text-paper"
                              : "border-line bg-paper text-muted-foreground hover:border-ink"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                    {d.tags
                      .filter((t) => !SUGGESTED_TAGS.includes(t))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() =>
                            setDraft(r.id, r, {
                              tags: d.tags.filter((t) => t !== custom),
                            })
                          }
                          className="rounded-full border border-brand bg-brand/10 px-2.5 py-1 text-xs text-brand"
                        >
                          {custom} ×
                        </button>
                      ))}
                  </div>

                  <div className="flex flex-wrap items-end gap-3">
                    <div className="flex items-center gap-1.5">
                      <Input
                        value={d.newTag}
                        onChange={(e) =>
                          setDraft(r.id, r, { newTag: e.target.value })
                        }
                        placeholder="Özel etiket ekle"
                        className="h-9 w-40 text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const clean = d.newTag.trim();
                          if (!clean) return;
                          if (!d.tags.includes(clean)) {
                            setDraft(r.id, r, {
                              tags: [...d.tags, clean],
                              newTag: "",
                            });
                          }
                        }}
                        className="h-9 text-xs"
                      >
                        Ekle
                      </Button>
                    </div>

                    <select
                      value={d.status}
                      onChange={(e) =>
                        setDraft(r.id, r, { status: e.target.value })
                      }
                      aria-label="İnceleme durumu"
                      className="h-9 rounded-[6px] border border-input bg-paper px-3 text-xs"
                    >
                      <option value="new">Yeni</option>
                      <option value="reviewed">İncelendi</option>
                      <option value="actioned">Aksiyon Alındı</option>
                    </select>

                    <Textarea
                      rows={1}
                      value={d.adminNote}
                      onChange={(e) =>
                        setDraft(r.id, r, { adminNote: e.target.value })
                      }
                      placeholder="Alınan aksiyon / yönetici notu..."
                      className="min-h-[36px] flex-1 text-xs"
                    />

                    <Button
                      type="button"
                      size="sm"
                      disabled={isPending}
                      onClick={() => saveReview(r)}
                      className="h-9 rounded-[6px] bg-ink px-4 text-xs text-white transition-colors hover:bg-[#133863]"
                    >
                      Kaydet
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
