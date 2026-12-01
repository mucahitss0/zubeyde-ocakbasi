import Image from "next/image";
import { Download, FileText } from "lucide-react";
import type { MenuWithVersion } from "@/types/app";
import { publicUrl } from "@/lib/storage";

/**
 * Renders all active PDF menus stacked vertically (`alt alta`) at full width
 * (`tam boyut`), with full-resolution page images and a direct PDF button.
 */
export function MenuViewer({ menus }: { menus: MenuWithVersion[] }) {
  const validMenus = menus.filter(
    (m) => m.current_version && m.current_version.page_paths.length > 0,
  );

  if (validMenus.length === 0) return null;

  return (
    <div className="space-y-10" data-testid="menu-pdf-list">
      {validMenus.length > 1 ? (
        <nav
          aria-label="Menü listesi"
          className="sticky top-16 z-30 flex flex-wrap gap-2 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-xs md:px-0"
        >
          {validMenus.map((m, idx) => (
            <a
              key={m.id}
              href={`#menu-${m.slug}`}
              className="inline-flex min-h-[40px] items-center rounded-[6px] border border-line bg-paper px-3.5 text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:border-brand hover:bg-stone"
            >
              {idx + 1}. {m.title}
            </a>
          ))}
        </nav>
      ) : null}

      {validMenus.map((current, menuIdx) => {
        const version = current.current_version!;
        const pdfUrl = publicUrl("menus", version.pdf_path);
        const displayTitle =
          validMenus.length > 1
            ? `${menuIdx + 1}. ${current.title}`
            : current.title;

        return (
          <section
            key={current.id}
            id={`menu-${current.slug}`}
            data-testid={`menu-section-${current.slug}`}
            className="scroll-mt-32 space-y-3"
          >
            <div className="mx-4 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-line bg-paper px-4 py-3.5 md:mx-0">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-stone text-brand">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-ink md:text-2xl">
                    {displayTitle}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {version.page_count} sayfa · PDF Menü
                  </p>
                </div>
              </div>

              {pdfUrl ? (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-4 text-xs font-medium uppercase tracking-[0.08em] text-paper transition-colors hover:bg-brand"
                >
                  <Download className="h-4 w-4" />
                  <span>PDF&apos;i Tam Ekran Aç / İndir</span>
                </a>
              ) : null}
            </div>

            <div className="space-y-3">
              {version.page_paths.map((path, pageIdx) => {
                const src = publicUrl("menus", path);
                if (!src) return null;
                return (
                  <div
                    key={path}
                    className="overflow-hidden bg-white md:rounded-[6px] md:border md:border-line"
                  >
                    <Image
                      src={src}
                      alt={`${current.title} — Sayfa ${pageIdx + 1}`}
                      width={version.page_width || 1600}
                      height={version.page_height || 2260}
                      priority={menuIdx === 0 && pageIdx === 0}
                      unoptimized
                      sizes="100vw"
                      className="block h-auto w-full"
                    />
                  </div>
                );
              })}
            </div>

            {version.text_content ? (
              <div
                className="sr-only"
                aria-label={`${current.title} metin içeriği`}
              >
                {version.text_content}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
