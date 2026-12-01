"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  MessageSquareHeart,
  FileText,
  Images,
  QrCode,
  BarChart3,
  Palette,
  Clock,
  Bell,
  UserCog,
  LogOut,
  Menu,
  ExternalLink,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
};

export function AdminShell({
  email,
  pendingReservations,
  newReviews,
  signOutAction,
  children,
}: {
  email: string;
  pendingReservations: number;
  newReviews: number;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const mainLinks: NavItem[] = [
    { href: "/admin", label: "Özet", icon: LayoutDashboard },
    {
      href: "/admin/rezervasyonlar",
      label: "Rezervasyonlar",
      icon: CalendarCheck,
      badge: pendingReservations,
    },
    {
      href: "/admin/degerlendirmeler",
      label: "Değerlendirmeler",
      icon: MessageSquareHeart,
      badge: newReviews,
    },
    { href: "/admin/menu", label: "Menü (PDF)", icon: FileText },
    { href: "/admin/galeri", label: "Galeri", icon: Images },
    { href: "/admin/qr", label: "QR Kodlar", icon: QrCode },
    { href: "/admin/raporlar", label: "Raporlar", icon: BarChart3 },
  ];

  const settingsLinks: NavItem[] = [
    { href: "/admin/ayarlar/icerik", label: "İçerik & Logo", icon: Palette },
    { href: "/admin/ayarlar/sube", label: "Şube & Saatler", icon: Clock },
    { href: "/admin/ayarlar/bildirimler", label: "Bildirimler", icon: Bell },
    { href: "/admin/hesap", label: "Hesap", icon: UserCog },
  ];

  function renderNavList(onNavigate?: () => void) {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <div className="space-y-1">
          <p className="px-3 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            İşletme
          </p>
          {mainLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex min-h-[42px] items-center justify-between gap-2 rounded-[6px] px-3 text-sm transition-colors",
                  active
                    ? "bg-ink font-medium text-paper"
                    : "text-ink hover:bg-stone",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <Badge
                    className={cn(
                      "rounded-full px-2 py-0 text-[11px] tabular-nums",
                      active
                        ? "bg-brand text-white"
                        : "bg-brand/15 text-brand",
                    )}
                  >
                    {item.badge}
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            Ayarlar
          </p>
          {settingsLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex min-h-[42px] items-center gap-2.5 rounded-[6px] px-3 text-sm transition-colors",
                  active
                    ? "bg-ink font-medium text-paper"
                    : "text-ink hover:bg-stone",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-auto space-y-2 border-t border-line pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex min-h-[40px] items-center gap-2 rounded-[6px] px-3 text-xs uppercase tracking-[0.06em] text-muted-foreground hover:bg-stone hover:text-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Siteyi Gör</span>
          </Link>
          <p className="truncate px-3 text-xs text-muted-foreground">{email}</p>
          <form action={signOutAction}>
            <Button
              type="submit"
              variant="outline"
              className="min-h-[40px] w-full justify-start gap-2 rounded-[6px] border-line text-xs uppercase tracking-[0.06em]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Çıkış Yap</span>
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-paper p-5 md:flex print:hidden">
        <Link href="/admin" className="mb-6 block px-2">
          <span className="block text-[11px] uppercase tracking-[0.08em] text-brand">
            Yönetim Paneli
          </span>
          <span className="font-serif text-2xl text-ink">Zübeyde Ocakbaşı</span>
        </Link>
        {renderNavList()}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper px-4 md:hidden print:hidden">
        <Link href="/admin" className="font-serif text-lg text-ink">
          Zübeyde Yönetim
        </Link>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <button
                type="button"
                aria-label="Yönetim menüsünü aç"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-line text-ink"
              />
            }
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex w-72 flex-col border-line bg-paper p-5"
          >
            <SheetHeader className="mb-4 p-0 text-left">
              <SheetTitle className="font-serif text-xl text-ink">
                Zübeyde Ocakbaşı
              </SheetTitle>
            </SheetHeader>
            {renderNavList(() => setMobileOpen(false))}
          </SheetContent>
        </Sheet>
      </header>

      <main className="flex-1 overflow-x-hidden px-4 py-6 md:px-8 md:py-8 print:p-0">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
