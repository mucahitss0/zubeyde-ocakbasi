"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Upload, CheckCircle2, Trash2, Plus, FileText } from "lucide-react";
import type { MenuRow, MenuVersionRow } from "@/types/app";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/storage";
import { slugifyTR } from "@/lib/slugify";
import { formatIstanbulDateTime } from "@/lib/hours";
import {
  activateMenuVersionAction,
  createMenuAction,
  createMenuVersionAction,
  deleteMenuAction,
  deleteMenuVersionAction,
  updateMenuAction,
} from "@/app/admin/(panel)/_actions/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const MAX_PDF_BYTES = 20 * 1024 * 1024;
const MAX_PAGES = 40;
const TARGET_WIDTH = 1600;

async function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("WebP dönüşümü başarısız."));
        else resolve(blob);
      },
      "image/webp",
      0.85,
    );
  });
}

export function MenuClient({
  menus,
  versionsByMenu,
}: {
  menus: MenuRow[];
  versionsByMenu: Record<string, MenuVersionRow[]>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newOrder, setNewOrder] = useState("0");

  const [uploadingMenuId, setUploadingMenuId] = useState<string | null>(null);
  const [progressText, setProgressText] = useState<string>("");

  const [editMap, setEditMap] = useState<
    Record<string, { title: string; sortOrder: number; isActive: boolean }>
  >({});

  function getEdit(m: MenuRow) {
    return (
      editMap[m.id] ?? {
        title: m.title,
        sortOrder: m.sort_order,
        isActive: m.is_active,
      }
    );
  }

  function handleCreateMenu(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMenuAction({
        title: newTitle,
        slug: newSlug || slugifyTR(newTitle),
        sortOrder: Number(newOrder),
      });
      if (!res.ok) {
        toast.error(res.message || "Menü oluşturulamadı.");
        return;
      }
      toast.success(res.message);
      setNewTitle("");
      setNewSlug("");
      router.refresh();
    });
  }

  function handleSaveMenu(menuId: string, m: MenuRow) {
    const e = getEdit(m);
    startTransition(async () => {
      const res = await updateMenuAction({
        id: menuId,
        title: e.title,
        sortOrder: e.sortOrder,
        isActive: e.isActive,
      });
      if (!res.ok) {
        toast.error(res.message || "Menü güncellenemedi.");
        return;
      }
      toast.success(res.message);
      router.refresh();
    });
  }

  async function handlePdfUpload(menuId: string, file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Lütfen yalnızca PDF dosyası seçin.");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error("PDF dosyası en fazla 20 MB olabilir.");
      return;
    }

    setUploadingMenuId(menuId);
    setProgressText("PDF hazırlanıyor...");

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const buffer = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: buffer }).promise;

      if (doc.numPages < 1 || doc.numPages > MAX_PAGES) {
        toast.error(`PDF sayfa sayısı 1 ile ${MAX_PAGES} arasında olmalıdır.`);
        return;
      }

      const versionId = crypto.randomUUID();
      const prefix = `${menuId}/${versionId}`;
      const supabase = createClient();

      setProgressText("PDF dosyası yükleniyor...");
      const pdfPath = `${prefix}/menu.pdf`;
      const { error: pdfUpErr } = await supabase.storage
        .from("menus")
        .upload(pdfPath, file, {
          contentType: "application/pdf",
          upsert: false,
        });
      if (pdfUpErr) throw pdfUpErr;

      const pagePaths: string[] = [];
      const textChunks: string[] = [];
      let firstWidth = TARGET_WIDTH;
      let firstHeight = 2260;

      for (let i = 1; i <= doc.numPages; i++) {
        setProgressText(`Sayfa ${i} / ${doc.numPages} dönüştürülüyor...`);
        const page = await doc.getPage(i);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = TARGET_WIDTH / baseViewport.width;
        const viewport = page.getViewport({ scale });

        if (i === 1) {
          firstWidth = Math.round(viewport.width);
          firstHeight = Math.round(viewport.height);
        }

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas bağlamı oluşturulamadı.");

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob = await canvasToWebpBlob(canvas);

        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        if (pageText) textChunks.push(pageText);

        setProgressText(`Sayfa ${i} / ${doc.numPages} yükleniyor...`);
        const pagePath = `${prefix}/page-${String(i).padStart(2, "0")}.webp`;
        const { error: imgErr } = await supabase.storage
          .from("menus")
          .upload(pagePath, blob, {
            contentType: "image/webp",
            upsert: false,
          });
        if (imgErr) throw imgErr;

        pagePaths.push(pagePath);
      }

      setProgressText("Menü sürümü kaydediliyor...");
      const res = await createMenuVersionAction({
        menuId,
        versionId,
        pdfPath,
        pagePaths,
        pageWidth: firstWidth,
        pageHeight: firstHeight,
        pageCount: doc.numPages,
        textContent: textChunks.join("\n\n").slice(0, 500000),
        fileSize: file.size,
      });

      if (!res.ok) {
        toast.error(res.message || "Menü sürümü kaydedilemedi.");
        return;
      }

      toast.success(res.message);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "PDF yüklenirken hata oluştu.",
      );
    } finally {
      setUploadingMenuId(null);
      setProgressText("");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Dijital Menü &amp; PDF
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">Menü Yönetimi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Yüklediğiniz PDF menüler müşteri tek QR kodu okutup &ldquo;Menüyü Görüntüle&rdquo; dediğinde sırasına göre alt alta listelenir ve mobilde hızlı açılması için WebP görsellere dönüştürülür.
        </p>
      </div>

      {menus.length === 0 ? (
        <div className="rounded-[6px] border border-line bg-paper p-10 text-center text-sm text-muted-foreground">
          Henüz menü başlığı eklenmedi. Aşağıdan ilk menüyü (ör. Ana Menü) ekleyin.
        </div>
      ) : (
        <div className="space-y-6">
          {menus.map((m) => {
            const edit = getEdit(m);
            const versions = versionsByMenu[m.id] ?? [];
            const isUploadingThis = uploadingMenuId === m.id;

            return (
              <section
                key={m.id}
                className="space-y-5 rounded-[6px] border border-line bg-paper p-6"
              >
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
                  <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Başlık</Label>
                      <Input
                        value={edit.title}
                        onChange={(e) =>
                          setEditMap((prev) => ({
                            ...prev,
                            [m.id]: { ...edit, title: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Sıra</Label>
                      <Input
                        type="number"
                        value={edit.sortOrder}
                        onChange={(e) =>
                          setEditMap((prev) => ({
                            ...prev,
                            [m.id]: { ...edit, sortOrder: Number(e.target.value) },
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-end gap-4">
                      <label className="flex min-h-[40px] cursor-pointer items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={edit.isActive}
                          onChange={(e) =>
                            setEditMap((prev) => ({
                              ...prev,
                              [m.id]: { ...edit, isActive: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 accent-brand"
                        />
                        <span>Sitede Yayında</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleSaveMenu(m.id, m)}
                      className="min-h-[40px]"
                    >
                      Kaydet
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => {
                        if (!confirm(`"${m.title}" menüsü ve tüm sürümleri silinsin mi?`)) return;
                        startTransition(async () => {
                          const res = await deleteMenuAction(m.id);
                          if (!res.ok) toast.error(res.message);
                          else toast.success(res.message);
                          router.refresh();
                        });
                      }}
                      className="min-h-[40px] text-brand hover:border-brand"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* PDF Upload */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] bg-stone p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-brand" />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Yeni PDF Yükle (En fazla 20 MB · 40 sayfa)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isUploadingThis
                          ? progressText
                          : "Yüklendiğinde otomatik olarak aktif sürüm olur."}
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] bg-ink px-5 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B]">
                    <Upload className="h-4 w-4" />
                    <span>{isUploadingThis ? "İşleniyor..." : "PDF Seç"}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      disabled={uploadingMenuId !== null}
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        void handlePdfUpload(m.id, f);
                      }}
                    />
                  </label>
                </div>

                {/* Version history */}
                <div>
                  <h3 className="mb-3 text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    Sürüm Geçmişi ({versions.length})
                  </h3>
                  {versions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Bu menüye henüz PDF yüklenmedi.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {versions.map((v) => {
                        const isCurrent = m.current_version_id === v.id;
                        const thumbUrl = publicUrl("menus", v.page_paths[0]);
                        const pdfUrl = publicUrl("menus", v.pdf_path);
                        return (
                          <div
                            key={v.id}
                            className={`flex gap-3 rounded-[6px] border p-3 ${
                              isCurrent ? "border-brand bg-stone/50" : "border-line"
                            }`}
                          >
                            {thumbUrl ? (
                              <Image
                                src={thumbUrl}
                                alt={`${m.title} önizleme`}
                                width={64}
                                height={88}
                                className="h-22 w-16 shrink-0 rounded-[4px] border border-line object-cover"
                              />
                            ) : null}
                            <div className="flex flex-1 flex-col justify-between gap-2 text-xs">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  {isCurrent ? (
                                    <Badge className="gap-1 bg-brand text-white">
                                      <CheckCircle2 className="h-3 w-3" />
                                      Yayında
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline">Arşiv</Badge>
                                  )}
                                  <span className="tabular-nums text-muted-foreground">
                                    {v.page_count} sayfa
                                  </span>
                                </div>
                                <p className="mt-1 text-muted-foreground">
                                  {formatIstanbulDateTime(v.created_at)}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {pdfUrl ? (
                                  <a
                                    href={pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline hover:text-brand"
                                  >
                                    PDF
                                  </a>
                                ) : null}
                                {!isCurrent ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() =>
                                        startTransition(async () => {
                                          const res = await activateMenuVersionAction(
                                            m.id,
                                            v.id,
                                          );
                                          if (!res.ok) toast.error(res.message);
                                          else toast.success(res.message);
                                          router.refresh();
                                        })
                                      }
                                      className="font-medium text-ink underline hover:text-brand"
                                    >
                                      Aktif Yap
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() =>
                                        startTransition(async () => {
                                          const res = await deleteMenuVersionAction(
                                            m.id,
                                            v.id,
                                          );
                                          if (!res.ok) toast.error(res.message);
                                          else toast.success(res.message);
                                          router.refresh();
                                        })
                                      }
                                      className="text-brand underline"
                                    >
                                      Sil
                                    </button>
                                  </>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Add Extra Menu PDF */}
      <form
        onSubmit={handleCreateMenu}
        className="space-y-4 rounded-[6px] border border-line bg-paper p-5"
      >
        <div>
          <h2 className="font-serif text-xl text-ink">
            Ek Menü PDF&apos;i Ekle
          </h2>
          <p className="text-xs text-muted-foreground">
            Birden fazla PDF menü (ör. İçecekler, Tatlılar) göstermek isterseniz buradan yeni başlık ekleyebilirsiniz; müşteriye sırasına göre alt alta görünür.
          </p>
        </div>

        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-5">
            <Label htmlFor="menu-title">Yeni Menü Başlığı</Label>
            <Input
              id="menu-title"
              required
              placeholder="Örn. İçecekler, Tatlı Menüsü"
              value={newTitle}
              onChange={(e) => {
                setNewTitle(e.target.value);
                setNewSlug(slugifyTR(e.target.value));
              }}
            />
          </div>
          <div className="space-y-1.5 md:col-span-4">
            <Label htmlFor="menu-slug">Kısa Ad (URL)</Label>
            <Input
              id="menu-slug"
              required
              placeholder="icecekler"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 md:col-span-1">
            <Label htmlFor="menu-order">Sıra</Label>
            <Input
              id="menu-order"
              type="number"
              min={0}
              value={newOrder}
              onChange={(e) => setNewOrder(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Button
              type="submit"
              disabled={isPending}
              className="min-h-[40px] w-full gap-1.5 rounded-[6px] bg-brand text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B]"
            >
              <Plus className="h-4 w-4" />
              <span>Menü Ekle</span>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
