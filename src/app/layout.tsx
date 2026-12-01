import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/lib/cart/cart-store";
import { CartSheet } from "@/components/cart/cart-sheet";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: { default: "ATELIER VERA", template: "%s — ATELIER VERA" },
  description:
    "Minimalist giyim ve günlük aksesuarlar. ATELIER VERA — test mağazası.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${instrument.variable} ${jakarta.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <CartProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
          <CartSheet />
          <Toaster position="bottom-right" />
        </CartProvider>
      </body>
    </html>
  );
}
