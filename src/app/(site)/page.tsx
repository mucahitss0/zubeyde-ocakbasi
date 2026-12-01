import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { MapPin, Phone, MessageCircle, ArrowRight } from "lucide-react";
import {
  getClosedDays,
  getGallery,
  getPrimaryBranch,
  getSiteSettings,
} from "@/lib/queries/site";
import { publicUrl } from "@/lib/storage";
import {
  DAY_KEYS,
  DAY_NAMES_TR,
  formatDayHoursLabel,
  getIstanbulParts,
  getOpeningHoursSpecification,
  isOpenNow,
  parseWeeklyHours,
} from "@/lib/hours";
import { formatPhoneTR, telHref, waLink } from "@/lib/phone";
import { Badge } from "@/components/ui/badge";

async function LiveOpenStatus() {
  await connection();
  const [branchRes, closedRes] = await Promise.all([
    getPrimaryBranch(),
    getClosedDays(),
  ]);
  const branch = branchRes.ok ? branchRes.data : null;
  if (!branch) return null;

  const open = isOpenNow(branch, closedRes.ok ? closedRes.data : []);
  return (
    <Badge
      className={
        open
          ? "rounded-full bg-emerald-800 px-3 py-1 text-xs font-medium text-white"
          : "rounded-full bg-stone px-3 py-1 text-xs font-medium text-muted-foreground"
      }
    >
      {open ? "Şu an açık" : "Şu an kapalı"}
    </Badge>
  );
}

async function HomeContent() {
  const [siteRes, branchRes, galleryRes] = await Promise.all([
    getSiteSettings(),
    getPrimaryBranch(),
    getGallery(),
  ]);

  const settings = siteRes.ok ? siteRes.data : null;
  const branch = branchRes.ok ? branchRes.data : null;
  const gallery = galleryRes.ok ? galleryRes.data : [];

  const brandName = settings?.brand_name || "Zübeyde Ocakbaşı";
  const slogan = settings?.slogan || "Közün başında, geleneğin izinde.";
  const heroTitle =
    settings?.hero_title || "Közün başında, sofranın kalbinde.";
  const heroSubtitle =
    settings?.hero_subtitle ||
    "Zırh kıyması, mevsimlik mezeler ve ağır ateşte pişen kebaplar.";
  const aboutShort =
    settings?.about_short ||
    "Geleneksel ocakbaşı kültürünü sıcak bir misafirperverlikle buluşturuyoruz.";

  const heroImgRow =
    (settings?.hero_image_id
      ? gallery.find((g) => g.id === settings.hero_image_id)
      : null) ??
    gallery.find((g) => g.is_featured) ??
    gallery[0] ??
    null;
  const heroImgUrl = publicUrl("gallery", heroImgRow?.path);

  const featuredGallery = gallery
    .filter((g) => g.is_featured)
    .slice(0, 6);
  const displayGallery =
    featuredGallery.length > 0 ? featuredGallery : gallery.slice(0, 6);

  const hours = branch ? parseWeeklyHours(branch.opening_hours) : null;
  const { isoDow } = getIstanbulParts();
  const fullAddress = [branch?.address, branch?.district, branch?.city]
    .filter(Boolean)
    .join(", ");

  const siteBase = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200"
  ).replace(/\/+$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: brandName,
    description: settings?.seo_description || aboutShort,
    url: siteBase,
    hasMenu: `${siteBase}/menu`,
    acceptsReservations: branch?.reservations_enabled ?? true,
    servesCuisine: "Turkish, Ocakbaşı, Kebab",
    ...(branch?.phone ? { telephone: branch.phone } : {}),
    ...(heroImgUrl ? { image: heroImgUrl } : {}),
    ...(fullAddress
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: branch?.address,
            addressLocality: branch?.district,
            addressRegion: branch?.city,
            addressCountry: "TR",
          },
        }
      : {}),
    ...(branch
      ? { openingHoursSpecification: getOpeningHoursSpecification(branch) }
      : {}),
  };

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-6 py-14 md:grid-cols-12 md:px-12 md:py-20">
          <div className={heroImgUrl ? "md:col-span-7" : "md:col-span-9"}>
            <p className="text-xs uppercase tracking-[0.12em] text-brand">
              {slogan}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.06] tracking-[-0.02em] text-ink sm:text-6xl">
              {heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              {heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/menu"
                className="inline-flex min-h-[44px] items-center rounded-[6px] bg-brand px-7 text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-ink"
              >
                Menüyü Gör
              </Link>
              <Link
                href="/rezervasyon"
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-ink px-7 text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Rezervasyon Yap
              </Link>
            </div>
          </div>

          {heroImgUrl && heroImgRow ? (
            <div className="md:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-line bg-stone">
                <Image
                  src={heroImgUrl}
                  alt={heroImgRow.alt || brandName}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Short Story */}
      <section className="border-b border-line bg-stone/40">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-6 py-14 md:flex-row md:items-center md:px-12">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Ocakbaşı Kültürümüz
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink">
              Ateş, sabır ve misafirperverlik
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {aboutShort}
            </p>
          </div>
          <Link
            href="/hakkimizda"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[6px] border border-line bg-paper px-6 text-xs uppercase tracking-[0.08em] text-ink hover:border-ink"
          >
            <span>Hikâyemiz</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Featured Gallery */}
      {displayGallery.length > 0 ? (
        <section className="border-b border-line bg-paper">
          <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                  Sofradan Kareler
                </p>
                <h2 className="mt-1 font-serif text-3xl text-ink">Galeri</h2>
              </div>
              <Link
                href="/galeri"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs uppercase tracking-[0.08em] text-brand hover:underline"
              >
                <span>Tüm Fotoğraflar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {displayGallery.map((img) => {
                const url = publicUrl("gallery", img.path);
                if (!url) return null;
                return (
                  <Link
                    key={img.id}
                    href="/galeri"
                    className="group relative aspect-[4/3] overflow-hidden rounded-[6px] border border-line bg-stone"
                  >
                    <Image
                      src={url}
                      alt={img.alt || brandName}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Hours & Contact */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 py-16 md:grid-cols-12 md:px-12">
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-3xl text-ink">Çalışma Saatleri</h2>
              <Suspense fallback={null}>
                <LiveOpenStatus />
              </Suspense>
            </div>
            {hours ? (
              <dl className="divide-y divide-line rounded-[6px] border border-line bg-paper p-4 text-sm">
                {DAY_KEYS.map((key) => {
                  const isToday = key === isoDow;
                  return (
                    <div
                      key={key}
                      className={`flex justify-between gap-4 py-2 ${
                        isToday ? "font-medium text-brand" : "text-ink"
                      }`}
                    >
                      <dt>
                        {DAY_NAMES_TR[key]}
                        {isToday ? " (Bugün)" : ""}
                      </dt>
                      <dd className="tabular-nums">
                        {formatDayHoursLabel(hours[key])}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">
                Saat bilgileri yönetim panelinden eklenecektir.
              </p>
            )}
          </div>

          <div className="space-y-4 md:col-span-7">
            <h2 className="font-serif text-3xl text-ink">Ulaşım &amp; İletişim</h2>
            <div className="rounded-[6px] border border-line bg-stone/40 p-6 space-y-4">
              {fullAddress ? (
                <p className="flex items-start gap-2.5 text-sm text-ink">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{fullAddress}</span>
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Adres bilgisi yakında eklenecektir.
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                {branch?.phone ? (
                  <a
                    href={telHref(branch.phone)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-ink bg-paper px-5 text-xs uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper"
                  >
                    <Phone className="h-4 w-4 text-brand" />
                    <span>{formatPhoneTR(branch.phone)}</span>
                  </a>
                ) : null}
                {branch?.whatsapp ? (
                  <a
                    href={waLink(branch.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs uppercase tracking-[0.08em] text-paper hover:bg-brand"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>
                ) : null}
                {branch?.maps_link ? (
                  <a
                    href={branch.maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-[6px] border border-line bg-paper px-5 text-xs uppercase tracking-[0.08em] text-ink hover:border-ink"
                  >
                    Yol Tarifi Al
                  </a>
                ) : null}
              </div>

              {branch?.maps_embed_url ? (
                <div className="overflow-hidden rounded-[6px] border border-line">
                  <iframe
                    src={branch.maps_embed_url}
                    title={`${brandName} harita`}
                    className="h-64 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-paper" />}>
      <HomeContent />
    </Suspense>
  );
}
