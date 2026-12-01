"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { ArrowUp, ArrowDown, Trash2, Upload, Sparkles } from "lucide-react";
import type { GalleryImageRow } from "@/types/app";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/storage";
import {
  createGalleryImageAction,
  deleteGalleryImageAction,
  moveGalleryImageAction,
  setHeroImageAction,
  updateGalleryImageAction,
} from "@/app/admin/(panel)/_actions/gallery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const MAX_DIM = 2000;

async function resizeImageToWebp(file: File): Promise<{
  blob: Blob;
  width: number;
  height: number;
}> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIM / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas bağlamı oluşturulamadı.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("WebP dönüşümü başarısız."))),
      "image/webp",
      0.85,
    );
  });

  return { blob, width, height };
}

export function GalleryClient({
  images,
  heroImageId,
}: {
  images: GalleryImageRow[];
  heroImageId: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [defaultAlt, setDefaultAlt] = useState("");
  const [edits, setEdits] = useState<
    Record<string, { alt: string; isFeatured: boolean }>
  >({});

  function getEdit(img: GalleryImageRow) {
    return (
      edits[img.id] ?? {
        alt: img.alt,
        isFeatured: img.is_featured,
      }
    );
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const supabase = createClient();
      let uploaded = 0;

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} geçerli bir görsel değil.`);
          continue;
        }
        const { blob, width, height } = await resizeImageToWebp(file);
        if (blob.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} 5 MB sınırını aşıyor.`);
          continue;
        }

        const path = `${crypto.randomUUID()}.webp`;
        const { error: upErr } = await supabase.storage
          .from("gallery")
          .upload(path, blob, { contentType: "image/webp", upsert: false });

        if (upErr) {
          toast.error(`${file.name}: ${upErr.message}`);
          continue;
        }

        const fallbackAlt = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim();
        const altText =
          defaultAlt.trim().length >= 2
            ? defaultAlt.trim()
            : fallbackAlt.length >= 2
              ? fallbackAlt
              : "Zübeyde Ocakbaşı";

        const res = await createGalleryImageAction({
          path,
          alt: altText,
          width,
          height,
          isFeatured: false,
        });
        if (!res.ok) {
          toast.error(res.message);
          continue;
        }
        uploaded++;
      }

      if (uploaded > 0) {
        toast.success(`${uploaded} fotoğraf eklendi.`);
        setDefaultAlt("");
        router.refresh();
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Fotoğraf yüklenirken hata oluştu.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Mekan &amp; Sunum Fotoğrafları
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">Galeri Yönetimi</h1>
      </div>

      <div className="flex flex-wrap items-end gap-4 rounded-[6px] border border-line bg-paper p-5">
        <div className="min-w-[240px] flex-1 space-y-1.5">
          <Label htmlFor="gal-alt">
            Varsayılan Görsel Açıklaması (Alt Metin)
          </Label>
          <Input
            id="gal-alt"
            placeholder="Örn. Ocakbaşı közde Adana kebap servisi"
            value={defaultAlt}
            onChange={(e) => setDefaultAlt(e.target.value)}
          />
        </div>
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[6px] bg-brand px-5 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B]">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Yükleniyor..." : "Fotoğraf Yükle (Çoklu)"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            disabled={uploading}
            className="sr-only"
            onChange={(e) => {
              const list = e.target.files;
              void handleFiles(list);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {images.length === 0 ? (
        <div className="rounded-[6px] border border-line bg-paper p-10 text-center text-sm text-muted-foreground">
          Galeride henüz fotoğraf bulunmuyor.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, index) => {
            const url = publicUrl("gallery", img.path);
            const edit = getEdit(img);
            const isHero = heroImageId === img.id;

            return (
              <div
                key={img.id}
                className="flex flex-col overflow-hidden rounded-[6px] border border-line bg-paper"
              >
                <div className="relative aspect-[4/3] bg-stone">
                  {url ? (
                    <Image
                      src={url}
                      alt={img.alt || "Galeri görseli"}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : null}
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    {isHero ? (
                      <Badge className="bg-brand text-white">Ana Sayfa Giriş</Badge>
                    ) : null}
                    {img.is_featured ? (
                      <Badge className="bg-ink text-paper">Öne Çıkan</Badge>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="space-y-1">
                    <Label className="text-xs">Alt Metin (SEO &amp; Erişilebilirlik)</Label>
                    <Input
                      value={edit.alt}
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [img.id]: { ...edit, alt: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={edit.isFeatured}
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [img.id]: { ...edit, isFeatured: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 accent-brand"
                    />
                    <span>Ana sayfada öne çıkar</span>
                  </label>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending || index === 0}
                        aria-label="Yukarı taşı"
                        onClick={() =>
                          startTransition(async () => {
                            await moveGalleryImageAction(img.id, "up");
                            router.refresh();
                          })
                        }
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending || index === images.length - 1}
                        aria-label="Aşağı taşı"
                        onClick={() =>
                          startTransition(async () => {
                            await moveGalleryImageAction(img.id, "down");
                            router.refresh();
                          })
                        }
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await setHeroImageAction(
                              isHero ? null : img.id,
                            );
                            if (res.ok) toast.success(res.message);
                            router.refresh();
                          })
                        }
                        title="Ana sayfa giriş görseli yap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await updateGalleryImageAction({
                              id: img.id,
                              alt: edit.alt,
                              isFeatured: edit.isFeatured,
                            });
                            if (!res.ok) toast.error(res.message);
                            else toast.success(res.message);
                            router.refresh();
                          })
                        }
                        className="bg-ink text-xs text-white transition-colors hover:bg-[#2B486B]"
                      >
                        Kaydet
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => {
                          if (!confirm("Bu fotoğraf silinsin mi?")) return;
                          startTransition(async () => {
                            const res = await deleteGalleryImageAction(img.id);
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
