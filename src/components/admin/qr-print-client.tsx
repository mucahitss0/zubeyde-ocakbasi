"use client";

import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QrPrintClient({
  brandName,
  logoUrl,
  cards,
}: {
  brandName: string;
  logoUrl: string | null;
  cards: { code: string; label: string; area: string; svg: string }[];
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/qr"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm text-muted-foreground hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>QR Yönetimine Dön</span>
          </Link>
        </div>
        <Button
          type="button"
          onClick={() => window.print()}
          className="min-h-[44px] gap-2 rounded-[6px] bg-brand px-6 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B]"
        >
          <Printer className="h-4 w-4" />
          <span>Yazdır (A6 Kartlar)</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 print:grid-cols-2 print:gap-4">
        {cards.map((c) => (
          <div
            key={c.code}
            className="flex break-inside-avoid flex-col items-center justify-between rounded-[6px] border border-line bg-white p-8 text-center text-ink"
            style={{ minHeight: "135mm" }}
          >
            <div>
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="mx-auto h-12 w-auto object-contain"
                />
              ) : (
                <p className="font-serif text-2xl tracking-tight text-ink">
                  {brandName}
                </p>
              )}
              <p className="mt-2 text-xs uppercase tracking-[0.12em] text-brand">
                Dijital Menü
              </p>
            </div>

            <div
              className="my-4 h-48 w-48 [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: c.svg }}
            />

            <div>
              <p className="text-base font-medium text-ink">
                Menüyü görmek için okutun
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {c.label}
                {c.area ? ` · ${c.area}` : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
