import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export function EmptyState({
  eyebrow = "Zübeyde Ocakbaşı",
  title = "İçerik henüz eklenmedi",
  description = "Bu bölüm yakında güncellenecektir.",
  actionLabel,
  actionHref,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-[6px] border border-line bg-white px-6 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-serif text-3xl text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <div className="mt-8">
          <Button
            variant="outline"
            className="min-h-[44px] rounded-[6px] border-ink px-6 text-xs uppercase tracking-[0.08em] hover:bg-ink hover:text-paper"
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
      className="mx-auto my-12 max-w-xl rounded-[6px] border border-line bg-white px-6 py-12 text-center"
    >
      <p className="text-xs uppercase tracking-[0.08em] text-destructive">Hata</p>
      <h2 className="mt-2 font-serif text-3xl text-ink">{title}</h2>
      <p className="mt-3 text-sm text-muted-foreground">{description}</p>
      <div className="mt-8 flex items-center justify-center gap-3">
        {onRetry ? (
          <Button
            onClick={onRetry}
            className="min-h-[44px] rounded-[6px] bg-ink px-6 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
          >
            Tekrar Dene
          </Button>
        ) : null}
        <Button
          variant="outline"
          className="min-h-[44px] rounded-[6px] border-line px-6 text-xs uppercase tracking-[0.08em]"
          render={<Link href="/" />}
        >
          Ana Sayfaya Dön
        </Button>
      </div>
    </div>
  );
}

export function MenuSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[900px] space-y-6 px-4 py-8 md:px-6">
      <div className="flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-28 rounded-[6px] bg-stone" />
        ))}
      </div>
      <Skeleton className="aspect-[3/4] w-full rounded-[6px] bg-stone" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8 px-6 py-12 md:px-12">
      <Skeleton className="h-5 w-32 rounded-[6px] bg-stone" />
      <Skeleton className="h-12 w-2/3 max-w-lg rounded-[6px] bg-stone" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-56 rounded-[6px] bg-stone" />
        ))}
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="space-y-6 py-4">
      <Skeleton className="h-8 w-56 rounded-[6px] bg-stone" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-[6px] bg-stone" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-[6px] bg-stone" />
    </div>
  );
}
