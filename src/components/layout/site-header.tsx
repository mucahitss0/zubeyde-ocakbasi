"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Menü", href: "/menu" },
  { label: "Rezervasyon", href: "/rezervasyon" },
  { label: "Galeri", href: "/galeri" },
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "İletişim", href: "/iletisim" },
];

export function SiteHeader({
  brandName,
  logoUrl,
}: {
  brandName: string;
  logoUrl: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-xs print:hidden">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-6 md:px-12">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-3 font-sans text-xl font-bold tracking-[-0.01em] text-ink transition-colors hover:text-brand-soft md:text-2xl"
        >
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={brandName}
              width={140}
              height={40}
              className="h-9 w-auto object-contain"
              priority
            />
          ) : (
            <span>{brandName}</span>
          )}
        </Link>

        <nav
          aria-label="Ana menü"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.08em] transition-colors",
                  active
                    ? "text-brand font-medium"
                    : "text-muted-foreground hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/rezervasyon"
            className="hidden min-h-[44px] items-center rounded-[6px] bg-brand px-5 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B] md:inline-flex"
          >
            Rezervasyon Yap
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  aria-label="Menüyü aç"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-line text-ink hover:bg-stone md:hidden"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="border-line bg-paper p-6">
              <SheetHeader className="p-0 text-left">
                <SheetTitle className="font-serif text-2xl text-ink">
                  {brandName}
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Mobil menü"
                className="mt-6 flex flex-col gap-1 border-t border-line pt-4"
              >
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] items-center border-b border-line/60 text-sm font-medium text-ink hover:text-brand"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/degerlendir"
                  onClick={() => setOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-line/60 text-sm text-muted-foreground hover:text-ink"
                >
                  Deneyiminizi Değerlendirin
                </Link>
              </nav>
              <div className="mt-6">
                <Link
                  href="/rezervasyon"
                  onClick={() => setOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-brand px-5 text-xs font-medium uppercase tracking-[0.08em] text-white hover:bg-[#2B486B]"
                >
                  Rezervasyon Yap
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
