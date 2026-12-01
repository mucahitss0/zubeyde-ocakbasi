"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { toast } from "sonner";
import {
  Download,
  Printer,
  Plus,
  Trash2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import type { RestaurantTableRow } from "@/types/app";
import {
  deleteTableAction,
  upsertTableAction,
} from "@/app/admin/(panel)/_actions/tables";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export type QrTableItem = RestaurantTableRow & {
  qrUrl: string;
  qrSvg: string;
};

export function QrClient({
  siteUrl,
  isTempDomain,
  generalQrUrl,
  generalQrSvg,
  tables,
  areas,
}: {
  siteUrl: string;
  isTempDomain: boolean;
  generalQrUrl: string;
  generalQrSvg: string;
  tables: QrTableItem[];
  areas: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [area, setArea] = useState(areas[0] || "Salon");
  const [sortOrder, setSortOrder] = useState(String(tables.length + 1));

  function downloadSvg(svg: string, filename: string) {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function downloadPng(targetUrl: string, filename: string) {
    try {
      const dataUrl = await QRCode.toDataURL(targetUrl, {
        width: 1024,
        margin: 2,
        color: { dark: "#1C1714", light: "#FFFFFF" },
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      a.click();
    } catch {
      toast.error("PNG oluşturulamadı.");
    }
  }

  function handleAddTable(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertTableAction({
        code,
        label,
        area,
        isActive: true,
        sortOrder: Number(sortOrder),
      });
      if (!res.ok) {
        toast.error(res.message || "Masa eklenemedi.");
        return;
      }
      toast.success(res.message);
      setCode("");
      setLabel("");
      setSortOrder(String(tables.length + 2));
      router.refresh();
    });
  }

  function toggleActive(t: QrTableItem) {
    startTransition(async () => {
      const res = await upsertTableAction({
        id: t.id,
        code: t.code,
        label: t.label,
        area: t.area,
        isActive: !t.is_active,
        sortOrder: t.sort_order,
      });
      if (!res.ok) toast.error(res.message);
      else toast.success(t.is_active ? "Masa pasif yapıldı." : "Masa aktif edildi.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Masa &amp; Menü QR Kodları
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">QR Yönetimi</h1>
        </div>

        <Link
          href="/admin/qr/yazdir"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs uppercase tracking-[0.08em] text-paper hover:bg-brand"
        >
          <Printer className="h-4 w-4" />
          <span>A6 Yazdırma Sayfası</span>
        </Link>
      </div>

      {isTempDomain ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[6px] border border-brand bg-brand/5 p-4 text-sm text-ink"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <p className="font-medium text-brand">
              Geçici adres (.vercel.app) aktif
            </p>
            <p className="mt-0.5 text-muted-foreground">
              Şu anki adres (<span className="font-mono">{siteUrl}</span>) üzerinden QR kodunu hemen kullanıp test edebilirsiniz. İleride özel alan adı bağlayacaksanız toplu baskıyı alan adını bağladıktan sonra almanız önerilir.
            </p>
          </div>
        </div>
      ) : null}

      {/* General Menu QR */}
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[6px] border border-line bg-paper p-6">
        <div className="flex items-center gap-6">
          <div
            className="h-32 w-32 shrink-0 overflow-hidden rounded-[6px] border border-line bg-white p-2 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: generalQrSvg }}
          />
          <div className="space-y-1.5">
            <Badge className="bg-brand text-white">Tek QR · Genel Menü</Badge>
            <h2 className="font-serif text-2xl text-ink">
              Tüm Restoran İçin Ortak QR Kodu
            </h2>
            <p className="max-w-xl text-xs text-muted-foreground">
              Müşteriler bu tek QR kodu okuttuğunda önce <strong>Menüyü Görüntüle</strong> ve <strong>Değerlendirme Yap</strong> seçeneklerini görür; yüklediğiniz tüm PDF menüler alt alta sıralanır.
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {generalQrUrl}
            </p>
            <a
              href="/q/menu"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs text-brand hover:underline"
            >
              <span>Bağlantıyı test et</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => downloadSvg(generalQrSvg, "zubeyde-genel-menu-qr.svg")}
            className="min-h-[40px] gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>SVG İndir</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void downloadPng(generalQrUrl, "zubeyde-genel-menu-qr.png")}
            className="min-h-[40px] gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>PNG İndir</span>
          </Button>
        </div>
      </section>

      {/* Add Table */}
      <form
        onSubmit={handleAddTable}
        className="grid grid-cols-1 items-end gap-4 rounded-[6px] border border-line bg-paper p-5 md:grid-cols-12"
      >
        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="tbl-code">Masa Kodu (URL)</Label>
          <Input
            id="tbl-code"
            required
            placeholder="m11"
            value={code}
            onChange={(e) => setCode(e.target.value.toLowerCase())}
          />
        </div>
        <div className="space-y-1.5 md:col-span-4">
          <Label htmlFor="tbl-label">Masa Etiketi</Label>
          <Input
            id="tbl-label"
            required
            placeholder="Masa 11"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="tbl-area">Alan</Label>
          <select
            id="tbl-area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-9 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
          >
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5 md:col-span-1">
          <Label htmlFor="tbl-order">Sıra</Label>
          <Input
            id="tbl-order"
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <Button
            type="submit"
            disabled={isPending}
            className="min-h-[40px] w-full gap-1.5 rounded-[6px] bg-brand text-xs uppercase tracking-[0.08em] text-white hover:bg-ink"
          >
            <Plus className="h-4 w-4" />
            <span>Masa Ekle</span>
          </Button>
        </div>
      </form>

      {/* Table list */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((t) => (
          <div
            key={t.id}
            className={`flex flex-col justify-between gap-4 rounded-[6px] border bg-paper p-4 ${
              t.is_active ? "border-line" : "border-line/60 opacity-65"
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className="h-24 w-24 shrink-0 overflow-hidden rounded-[6px] border border-line bg-white p-1.5 [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: t.qrSvg }}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-xl text-ink">{t.label}</h3>
                  {!t.is_active ? (
                    <Badge variant="outline">Pasif</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  Alan: {t.area} · Kod: <span className="font-mono">{t.code}</span>
                </p>
                <a
                  href={`/q/${t.code}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs text-brand hover:underline"
                >
                  <span>/q/{t.code}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => downloadSvg(t.qrSvg, `qr-${t.code}.svg`)}
                  className="text-xs"
                >
                  SVG
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void downloadPng(t.qrUrl, `qr-${t.code}.png`)}
                  className="text-xs"
                >
                  PNG
                </Button>
              </div>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => toggleActive(t)}
                  className="text-xs"
                >
                  {t.is_active ? "Pasif Yap" : "Aktif Et"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => {
                    if (!confirm(`${t.label} silinsin mi?`)) return;
                    startTransition(async () => {
                      const res = await deleteTableAction(t.id);
                      if (!res.ok) toast.error(res.message);
                      else toast.success(res.message);
                      router.refresh();
                    });
                  }}
                  className="text-brand"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
