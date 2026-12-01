import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="border border-line bg-paper px-6 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
        Koleksiyon
      </p>
      <h2 className="mt-3 text-3xl text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <div className="mt-8">
          <Button
            variant="outline"
            className="rounded-[2px] border-ink px-6 py-5 text-xs uppercase tracking-[0.08em] hover:bg-ink hover:text-paper"
            render={<Link href={actionHref} />}
          >
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function ErrorFallback({
  title = "Bir şeyler ters gitti",
  description = "Sayfa verileri yüklenirken beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-12 max-w-xl border border-line bg-paper px-6 py-12 text-center"
    >
      <p className="text-xs uppercase tracking-[0.08em] text-brand">Hata</p>
      <h2 className="mt-2 text-3xl text-ink">{title}</h2>
      <p className="mt-3 text-sm text-muted-foreground">{description}</p>
      <div className="mt-8 flex items-center justify-center gap-3">
        {onRetry ? (
          <Button
            onClick={onRetry}
            className="rounded-[2px] bg-ink px-6 py-5 text-xs uppercase tracking-[0.08em] text-paper hover:bg-brand"
          >
            Tekrar Dene
          </Button>
        ) : null}
        <Button
          variant="outline"
          className="rounded-[2px] border-line px-6 py-5 text-xs uppercase tracking-[0.08em]"
          render={<Link href="/" />}
        >
          Ana Sayfaya Dön
        </Button>
      </div>
    </div>
  );
}

export function StorefrontSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-10 md:px-12">
      <div className="mb-10 flex flex-wrap gap-3 border-b border-line pb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-[2px] bg-stone" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/5] w-full rounded-[2px] bg-stone" />
            <div className="flex justify-between gap-4">
              <Skeleton className="h-5 w-40 rounded-[2px] bg-stone" />
              <Skeleton className="h-5 w-16 rounded-[2px] bg-stone" />
            </div>
            <Skeleton className="h-4 w-24 rounded-[2px] bg-stone" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-12 px-6 py-12 md:grid-cols-12 md:px-12">
      <div className="grid grid-cols-1 gap-4 md:col-span-7">
        <Skeleton className="aspect-[4/5] w-full rounded-[2px] bg-stone" />
      </div>
      <div className="space-y-6 md:col-span-5">
        <Skeleton className="h-4 w-24 rounded-[2px] bg-stone" />
        <Skeleton className="h-12 w-3/4 rounded-[2px] bg-stone" />
        <Skeleton className="h-7 w-28 rounded-[2px] bg-stone" />
        <Skeleton className="h-20 w-full rounded-[2px] bg-stone" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-14 rounded-[2px] bg-stone" />
          ))}
        </div>
        <Skeleton className="h-12 w-full rounded-[2px] bg-stone" />
      </div>
    </div>
  );
}
