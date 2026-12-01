import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-6 py-24 text-center md:px-12">
      <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-3 font-serif text-5xl text-ink md:text-6xl">
        Sayfa bulunamadı
      </h1>
      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        Aradığınız sayfa kaldırılmış, taşınmış veya adresi hatalı olabilir.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button
          className="min-h-[44px] rounded-[6px] bg-brand px-6 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
          render={<Link href="/menu" />}
        >
          Menüyü Gör
        </Button>
        <Button
          variant="outline"
          className="min-h-[44px] rounded-[6px] border-ink px-6 text-xs uppercase tracking-[0.08em] hover:bg-ink hover:text-paper"
          render={<Link href="/" />}
        >
          Ana Sayfaya Dön
        </Button>
      </div>
    </div>
  );
}
