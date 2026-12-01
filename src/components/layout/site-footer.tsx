import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="border-b border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-6 py-4 text-xs uppercase tracking-[0.08em] text-muted-foreground md:flex-row md:items-center md:px-12">
          <span>24 saat içinde kargo</span>
          <span>14 gün koşulsuz iade</span>
          <span>Doğal elyaflar · Küçük parti üretim</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 py-12 md:flex-row md:items-end md:px-12">
        <div>
          <p className="font-serif text-3xl tracking-tight text-ink">
            ATELIER VERA
          </p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Sessiz, malzeme odaklı minimalist giyim ve günlük aksesuarlar.
          </p>
        </div>

        <div className="flex flex-wrap gap-8 text-xs uppercase tracking-[0.08em] text-muted-foreground">
          <Link href="/#koleksiyon" className="hover:text-ink">
            Koleksiyon
          </Link>
          <Link href="/odeme" className="hover:text-ink">
            Ödeme
          </Link>
          <Link href="/admin" className="hover:text-ink">
            Yönetim
          </Link>
        </div>
      </div>
    </footer>
  );
}
