"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addDaysISO, DAY_NAMES_TR, getIstanbulParts, type DayKey } from "@/lib/hours";

export type ReviewReportData = {
  summary: {
    total: number;
    avg_overall: number | null;
    avg_food: number | null;
    avg_service: number | null;
    avg_cleanliness: number | null;
    avg_value: number | null;
    avg_atmosphere: number | null;
    low_count: number;
    nps_count: number;
    nps: number | null;
  };
  distribution: { score: number; count: number }[];
  trend: { day: string; count: number; avg: number }[];
  tags: { tag: string; count: number }[];
  areas: { area: string; count: number; avg: number }[];
};

export type ReservationReportData = {
  summary: {
    total: number;
    total_covers: number;
    confirmed_rate: number | null;
    no_show_rate: number | null;
  };
  daily: { day: string; count: number; covers: number }[];
  statuses: { status: string; count: number }[];
  sources: { source: string; count: number }[];
  peak_hours: { dow: number; hour: number; count: number }[];
};

export type QrReportData = {
  total: number;
  daily: { day: string; count: number }[];
  tables: { code: string; label: string; area: string; count: number }[];
};

const chartConfig: ChartConfig = {
  avg: { label: "Ortalama Puan", color: "#8A7638" },
  count: { label: "Adet", color: "#0A233F" },
  covers: { label: "Kişi", color: "#8A7638" },
};

const STATUS_TR: Record<string, string> = {
  pending: "Onay Bekliyor",
  confirmed: "Onaylandı",
  rejected: "Reddedildi",
  cancelled: "İptal",
  completed: "Geldi",
  no_show: "Gelmedi",
};

export function ReportsClient({
  from,
  to,
  reviewReport,
  reservationReport,
  qrReport,
}: {
  from: string;
  to: string;
  reviewReport: ReviewReportData;
  reservationReport: ReservationReportData;
  qrReport: QrReportData;
}) {
  const router = useRouter();
  const [fromInput, setFromInput] = useState(from);
  const [toInput, setToInput] = useState(to);
  const [tab, setTab] = useState("reviews");

  function applyRange(f: string, t: string) {
    setFromInput(f);
    setToInput(t);
    router.push(`/admin/raporlar?from=${f}&to=${t}`);
  }

  function applyPreset(days: number) {
    const { dateISO } = getIstanbulParts();
    applyRange(addDaysISO(dateISO, -(days - 1)), dateISO);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Performans &amp; Analitik
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">Raporlar</h1>
        </div>

        <a
          href={`/admin/raporlar/export?type=${tab}&from=${from}&to=${to}`}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs uppercase tracking-[0.08em] text-paper hover:bg-brand"
        >
          <Download className="h-4 w-4" />
          <span>CSV İndir</span>
        </a>
      </div>

      {/* Date Range */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-[6px] border border-line bg-paper p-4">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset(7)}
          >
            Son 7 Gün
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset(30)}
          >
            Son 30 Gün
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset(90)}
          >
            Son 90 Gün
          </Button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyRange(fromInput, toInput);
          }}
          className="flex flex-wrap items-end gap-2"
        >
          <div className="space-y-1">
            <Label htmlFor="rep-from" className="text-xs">
              Başlangıç
            </Label>
            <Input
              id="rep-from"
              type="date"
              value={fromInput}
              onChange={(e) => setFromInput(e.target.value)}
              className="h-9 w-40"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rep-to" className="text-xs">
              Bitiş
            </Label>
            <Input
              id="rep-to"
              type="date"
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              className="h-9 w-40"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 bg-brand text-white">
            Uygula
          </Button>
        </form>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-6">
        <TabsList className="bg-stone">
          <TabsTrigger value="reviews">Değerlendirmeler</TabsTrigger>
          <TabsTrigger value="reservations">Rezervasyonlar</TabsTrigger>
          <TabsTrigger value="qr">QR Okutmaları</TabsTrigger>
        </TabsList>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Toplam Değerlendirme
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-ink">
                {reviewReport.summary.total}
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Ortalama Puan
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-brand">
                {reviewReport.summary.avg_overall ?? "—"} / 5
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                NPS Skoru
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-ink">
                {reviewReport.summary.nps ?? "—"}
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Düşük Puan (≤ 2)
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-brand">
                {reviewReport.summary.low_count}
              </p>
            </div>
          </div>

          {/* Sub-scores */}
          <div className="grid grid-cols-2 gap-3 rounded-[6px] border border-line bg-paper p-5 sm:grid-cols-5">
            {[
              ["Lezzet", reviewReport.summary.avg_food],
              ["Servis", reviewReport.summary.avg_service],
              ["Hijyen", reviewReport.summary.avg_cleanliness],
              ["Fiyat/Perf.", reviewReport.summary.avg_value],
              ["Atmosfer", reviewReport.summary.avg_atmosphere],
            ].map(([label, val]) => (
              <div key={String(label)}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-serif text-2xl tabular-nums text-ink">
                  {val ?? "—"}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-4 font-serif text-xl text-ink">
                Günlük Puan Trendi
              </h2>
              {reviewReport.trend.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Bu aralıkta veri yok.
                </p>
              ) : (
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <LineChart data={reviewReport.trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis domain={[1, 5]} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="avg"
                      stroke="#8A7638"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ChartContainer>
              )}
            </div>

            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-4 font-serif text-xl text-ink">
                Puan Dağılımı (1–5)
              </h2>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart data={reviewReport.distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="score" />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="#0A233F" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-3 font-serif text-xl text-ink">
                Alanlara Göre Ortalama
              </h2>
              {reviewReport.areas.length === 0 ? (
                <p className="text-sm text-muted-foreground">Veri yok.</p>
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {reviewReport.areas.map((a) => (
                    <li
                      key={a.area}
                      className="flex items-center justify-between py-2.5"
                    >
                      <span>{a.area}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {a.avg}/5 ({a.count} yorum)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-3 font-serif text-xl text-ink">
                Sık Geçen Konular
              </h2>
              {reviewReport.tags.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Henüz etiketlenmiş değerlendirme yok.
                </p>
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {reviewReport.tags.map((t) => (
                    <li
                      key={t.tag}
                      className="flex items-center justify-between py-2.5"
                    >
                      <span>{t.tag}</span>
                      <span className="tabular-nums font-medium">{t.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Reservations Tab */}
        <TabsContent value="reservations" className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Toplam Talep
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-ink">
                {reservationReport.summary.total}
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Toplam Kişi
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-brand">
                {reservationReport.summary.total_covers}
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Onay Oranı
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-ink">
                {reservationReport.summary.confirmed_rate !== null
                  ? `%${reservationReport.summary.confirmed_rate}`
                  : "—"}
              </p>
            </div>
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                Gelmeme (No-Show)
              </p>
              <p className="mt-2 font-serif text-3xl tabular-nums text-brand">
                {reservationReport.summary.no_show_rate !== null
                  ? `%${reservationReport.summary.no_show_rate}`
                  : "—"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-4 font-serif text-xl text-ink">
                Günlük Kişi Sayısı
              </h2>
              {reservationReport.daily.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Bu aralıkta rezervasyon yok.
                </p>
              ) : (
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <BarChart data={reservationReport.daily}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis allowDecimals={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="covers" fill="#8A7638" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              )}
            </div>

            <div className="space-y-4 rounded-[6px] border border-line bg-paper p-5">
              <h2 className="font-serif text-xl text-ink">
                Durum Dağılımı &amp; En Yoğun Saatler
              </h2>
              <ul className="divide-y divide-line text-sm">
                {reservationReport.statuses.map((s) => (
                  <li key={s.status} className="flex justify-between py-2">
                    <span>{STATUS_TR[s.status] || s.status}</span>
                    <span className="tabular-nums font-medium">{s.count}</span>
                  </li>
                ))}
              </ul>
              {reservationReport.peak_hours.length > 0 ? (
                <div className="border-t border-line pt-3">
                  <p className="mb-2 text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    En Yoğun Saatler
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {reservationReport.peak_hours.slice(0, 8).map((p, idx) => (
                      <span
                        key={idx}
                        className="rounded-[4px] bg-stone px-2.5 py-1 text-xs tabular-nums"
                      >
                        {DAY_NAMES_TR[String(p.dow) as DayKey] ?? p.dow}{" "}
                        {String(p.hour).padStart(2, "0")}:00 ({p.count})
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </TabsContent>

        {/* QR Tab */}
        <TabsContent value="qr" className="space-y-6">
          <div className="rounded-[6px] border border-line bg-paper p-5">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Toplam QR Okutma
            </p>
            <p className="mt-2 font-serif text-4xl tabular-nums text-brand">
              {qrReport.total}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-4 font-serif text-xl text-ink">
                Günlük Okutma Sayısı
              </h2>
              {qrReport.daily.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Bu aralıkta okutma kaydı yok.
                </p>
              ) : (
                <ChartContainer config={chartConfig} className="h-64 w-full">
                  <BarChart data={qrReport.daily}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis allowDecimals={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="#0A233F" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              )}
            </div>

            <div className="rounded-[6px] border border-line bg-paper p-5">
              <h2 className="mb-3 font-serif text-xl text-ink">
                Masalara Göre Dağılım
              </h2>
              {qrReport.tables.length === 0 ? (
                <p className="text-sm text-muted-foreground">Kayıt yok.</p>
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {qrReport.tables.map((t) => (
                    <li
                      key={t.code}
                      className="flex items-center justify-between py-2.5"
                    >
                      <span>
                        {t.label}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({t.area})
                        </span>
                      </span>
                      <span className="tabular-nums font-medium">{t.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
