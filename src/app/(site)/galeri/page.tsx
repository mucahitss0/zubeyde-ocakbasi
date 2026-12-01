import { Suspense } from "react";
import type { Metadata } from "next";
import { getGallery } from "@/lib/queries/site";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { EmptyState, PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Galeri",
  description: "Zübeyde Ocakbaşı mutfağından, közden ve sofralardan kareler.",
};

async function GalleryContent() {
  const res = await getGallery();
  const images = res.ok ? res.data : [];

  if (images.length === 0) {
    return (
      <EmptyState
        eyebrow="Galeri"
        title="İçerik henüz eklenmedi"
        description="Mekân ve lezzet fotoğraflarımız yakında eklenecektir."
        actionLabel="Ana Sayfaya Dön"
        actionHref="/"
      />
    );
  }

  return <GalleryGrid images={images} />;
}

export default function GalleryPage() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Mekân &amp; Lezzetler
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink md:text-5xl">
          Galeri
        </h1>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <GalleryContent />
      </Suspense>
    </div>
  );
}
