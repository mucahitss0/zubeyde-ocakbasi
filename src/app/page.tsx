import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/product/product-grid";
import {
  ErrorFallback,
  StorefrontSkeleton,
} from "@/components/states/store-states";
import { getCategories, getProducts } from "@/lib/queries/catalog";

type SearchParams = Promise<{ kategori?: string | string[] }>;

async function StorefrontCatalog({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolved = await searchParams;
  const rawCat = Array.isArray(resolved.kategori)
    ? resolved.kategori[0]
    : resolved.kategori;
  const activeCategory = rawCat?.trim() || "tumu";

  const [catResult, prodResult] = await Promise.all([
    getCategories(),
    getProducts(activeCategory),
  ]);

  if (!catResult.ok || !prodResult.ok) {
    return (
      <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-12">
        <ErrorFallback
          title="Koleksiyon yüklenemedi"
          description={
            !catResult.ok
              ? catResult.error
              : !prodResult.ok
                ? prodResult.error
                : undefined
          }
        />
      </div>
    );
  }

  return (
    <ProductGrid
      categories={catResult.data}
      products={prodResult.data}
      activeCategory={activeCategory}
    />
  );
}

export default function HomePage(props: { searchParams: SearchParams }) {
  return (
    <div className="flex flex-col">
      {/* Editorial Full-Width Hero */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 py-12 md:grid-cols-12 md:px-12 md:py-20">
          <div className="md:col-span-7">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Sonbahar / Kış · Sayı 04
            </p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.02] tracking-[-0.02em] text-ink sm:text-6xl lg:text-7xl">
              Sessiz formlar,
              <br />
              <span className="italic">kalıcı dokular.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
              Ham ipek, organik pamuk ve merino yünü. Günlük gardırop için
              küçük partiler halinde üretilen zamansız parçalar.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="#koleksiyon"
                className="inline-flex min-h-[44px] items-center border border-ink bg-ink px-7 text-xs uppercase tracking-[0.08em] text-paper transition-colors hover:border-brand hover:bg-brand"
              >
                Koleksiyonu Keşfet
              </Link>
              <Link
                href="/?kategori=dis-giyim#koleksiyon"
                className="inline-flex min-h-[44px] items-center border border-line px-7 text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:border-ink"
              >
                Dış Giyim
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden border border-line bg-stone">
              <Image
                src="/products/ham-ipek-gomlek-1.jpg"
                alt="Ham İpek Gömlek"
                fill
                priority
                sizes="(max-width: 768px) 50vw, 22vw"
                className="object-cover"
              />
            </div>
            <div className="relative mt-8 aspect-[4/5] overflow-hidden border border-line bg-stone">
              <Image
                src="/products/pamuk-gabardin-trenckot-1.jpg"
                alt="Pamuk Gabardin Trençkot"
                fill
                priority
                sizes="(max-width: 768px) 50vw, 22vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Catalog with Category Filter */}
      <Suspense fallback={<StorefrontSkeleton />}>
        <StorefrontCatalog searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
