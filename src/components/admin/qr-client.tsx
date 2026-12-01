"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { toast } from "sonner";
import {
  Download,
  Printer,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function QrClient({
  siteUrl,
  isTempDomain,
  generalQrUrl,
  generalQrSvg,
}: {
  siteUrl: string;
  isTempDomain: boolean;
  generalQrUrl: string;
  generalQrSvg: string;
}) {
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
        color: { dark: "#0A233F", light: "#FFFFFF" },
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      a.click();
    } catch {
      toast.error("PNG oluşturulamadı.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Tek Ortak Menü &amp; Değerlendirme QR
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">QR Yönetimi</h1>
        </div>

        <Link
          href="/admin/qr/yazdir"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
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

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[6px] border border-line bg-paper p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-6">
          <div
            className="h-40 w-40 shrink-0 overflow-hidden rounded-[6px] border border-line bg-white p-2.5 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: generalQrSvg }}
          />
          <div className="space-y-2">
            <Badge className="bg-brand text-white">Tek QR · Genel Menü</Badge>
            <h2 className="font-serif text-2xl text-ink">
              Tüm Restoran İçin Ortak QR Kodu
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              Müşteriler bu tek QR kodu okuttuğunda önce{" "}
              <strong>Menüyü Görüntüle</strong> ve{" "}
              <strong>Değerlendirme Yap</strong> seçeneklerini görür. Menü seçeneğinde yüklediğiniz tüm PDF menüler alt alta sıralanır; değerlendirmede 4–5 puanlar Google yorumlarına, 1–3 puanlar yalnızca yönetime gizli olarak yönlendirilir.
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {generalQrUrl}
            </p>
            <a
              href="/q/menu"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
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
            className="min-h-[44px] gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>SVG İndir</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void downloadPng(generalQrUrl, "zubeyde-genel-menu-qr.png")}
            className="min-h-[44px] gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>PNG İndir</span>
          </Button>
        </div>
      </section>
    </div>
  );
}
