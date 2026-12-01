"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart/cart-store";

const NAV_ITEMS = [
  { label: "Tümü", href: "/#koleksiyon" },
  { label: "Üst Giyim", href: "/?kategori=ust-giyim#koleksiyon" },
  { label: "Alt Giyim", href: "/?kategori=alt-giyim#koleksiyon" },
  { label: "Dış Giyim", href: "/?kategori=dis-giyim#koleksiyon" },
  { label: "Aksesuar", href: "/?kategori=aksesuar#koleksiyon" },
];

export function SiteHeader() {
  const { totalCount, setIsOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-12">
        <Link
          href="/"
          className="font-serif text-2xl tracking-[-0.02em] text-ink transition-colors hover:text-brand"
        >
          ATELIER VERA
        </Link>

        <nav
          aria-label="Ana menü"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-xs uppercase tracking-[0.08em] text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link
            href="/admin"
            className="text-xs uppercase tracking-[0.08em] text-muted-foreground transition-colors hover:text-ink"
          >
            Yönetim
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label={`Sepeti aç (${totalCount} ürün)`}
            data-testid="cart-trigger"
            className="inline-flex min-h-[44px] items-center gap-2 border border-line px-3.5 text-xs uppercase tracking-[0.08em] text-ink transition-colors hover:border-ink hover:bg-stone"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Sepet</span>
            <span className="price font-medium">({totalCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
