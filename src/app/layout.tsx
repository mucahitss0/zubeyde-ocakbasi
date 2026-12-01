import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "@/components/ui/sonner";
import { getSiteSettings } from "@/lib/queries/site";
import { publicUrl } from "@/lib/storage";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
});

function getMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      // fall through
    }
  }
  return new URL("http://localhost:3200");
}

export async function generateMetadata(): Promise<Metadata> {
  const res = await getSiteSettings();
  const settings = res.ok ? res.data : null;
  const brandName = settings?.brand_name || "Zübeyde Ocakbaşı";
  const description =
    settings?.seo_description ||
    settings?.about_short ||
    "Közün başında, geleneğin izinde. Güncel menü ve online rezervasyon.";
  const faviconUrl = publicUrl("brand", settings?.favicon_path);

  return {
    metadataBase: getMetadataBase(),
    title: {
      default: brandName,
      template: `%s — ${brandName}`,
    },
    description,
    ...(faviconUrl ? { icons: { icon: faviconUrl } } : {}),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${fraunces.variable} ${jakarta.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        {children}
        <Toaster position="bottom-right" />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
