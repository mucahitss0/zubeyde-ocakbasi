"use client";

import { useState } from "react";
import Image from "next/image";
import type { GalleryImageRow } from "@/types/app";
import { publicUrl } from "@/lib/storage";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function GalleryGrid({ images }: { images: GalleryImageRow[] }) {
  const [selected, setSelected] = useState<GalleryImageRow | null>(null);
  const selectedUrl = publicUrl("gallery", selected?.path);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img) => {
          const url = publicUrl("gallery", img.path);
          if (!url) return null;
          return (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelected(img)}
              className="group relative aspect-[4/3] overflow-hidden rounded-[6px] border border-line bg-stone text-left"
            >
              <Image
                src={url}
                alt={img.alt || "Zübeyde Ocakbaşı"}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </button>
          );
        })}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={() => setSelected(null)}>
        <DialogContent className="border-line bg-paper sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-ink">
              {selected?.alt || "Zübeyde Ocakbaşı"}
            </DialogTitle>
          </DialogHeader>
          {selectedUrl && selected ? (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-stone">
              <Image
                src={selectedUrl}
                alt={selected.alt || "Galeri görseli"}
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-contain"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
