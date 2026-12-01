"use client";

import { useState } from "react";
import Image from "next/image";
import { Download } from "lucide-react";
import type { MenuWithVersion } from "@/types/app";
import { publicUrl } from "@/lib/storage";

export function MenuViewer({ menus }: { menus: MenuWithVersion[] }) {
  const [activeId, setActiveId] = useState(menus[0]?.id ?? "");
  const current = menus.find((m) => m.id === activeId) ?? menus[0];
  const version = current?.current_version;

  if (!current || !version) return null;

  const pdfUrl = publicUrl("menus", version.pdf_path);

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/95 py-3 backdrop-blur-xs">
        {menus.length > 1 ? (
          <div
            role="tablist"
            aria-label="Menü kategorileri"
            className="flex flex-wrap gap-2"
          >
            {menus.map((m) => {
              const selected = m.id === current.id;
              return (
                <button
                  key={m.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveId(m.id)}
                  className={`min-h-[44px] rounded-[6px] px-4 text-xs font-medium uppercase tracking-[0.08em] transition-colors ${
                    selected
                      ? "bg-ink text-paper"
                      : "border border-line bg-paper text-ink hover:bg-stone"
                  }`}
                >
                  {m.title}
                </button>
              );
            })}
          </div>
        ) : (
          <h2 className="font-serif text-2xl text-ink">{current.title}</h2>
        )}

        {pdfUrl ? (
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-line bg-paper px-4 text-xs uppercase tracking-[0.08em] text-ink hover:border-ink hover:bg-stone"
          >
            <Download className="h-4 w-4 text-brand" />
            <span>PDF&apos;i İndir / Aç</span>
          </a>
        ) : null}
      </div>

      <div className="space-y-4">
        {version.page_paths.map((path, idx) => {
          const src = publicUrl("menus", path);
          if (!src) return null;
          return (
            <div
              key={path}
              className="overflow-hidden rounded-[6px] border border-line bg-white"
            >
              <Image
                src={src}
                alt={`${current.title} — Sayfa ${idx + 1}`}
                width={version.page_width || 1600}
                height={version.page_height || 2260}
                priority={idx === 0}
                sizes="(max-width: 900px) 100vw, 900px"
                className="h-auto w-full"
              />
            </div>
          );
        })}
      </div>

      {version.text_content ? (
        <div className="sr-only" aria-label={`${current.title} metin içeriği`}>
          {version.text_content}
        </div>
      ) : null}
    </div>
  );
}
