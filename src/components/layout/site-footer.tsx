import Link from "next/link";
import { Instagram, Facebook, MapPin, Phone, Mail } from "lucide-react";
import type { BranchRow, SiteSettingsRow } from "@/types/app";
import {
  DAY_KEYS,
  DAY_NAMES_TR,
  formatDayHoursLabel,
  getIstanbulParts,
  parseWeeklyHours,
} from "@/lib/hours";
import { formatPhoneTR, telHref, waLink } from "@/lib/phone";

export function SiteFooter({
  settings,
  branch,
}: {
  settings: SiteSettingsRow | null;
  branch: BranchRow | null;
}) {
  const brandName = settings?.brand_name || "Zübeyde Ocakbaşı";
  const slogan = settings?.slogan || "Közün başında, geleneğin izinde.";
  const hours = branch ? parseWeeklyHours(branch.opening_hours) : null;
  const { isoDow } = getIstanbulParts();
  const fullAddress = [branch?.address, branch?.district, branch?.city]
    .filter(Boolean)
    .join(", ");

  return (
    <footer className="mt-auto border-t border-line bg-paper pb-20 md:pb-0 print:hidden">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 py-12 md:grid-cols-12 md:px-12">
        <div className="md:col-span-4">
          <p className="font-serif text-3xl tracking-tight text-ink">
            {brandName}
          </p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{slogan}</p>

          <div className="mt-6 space-y-2 text-sm text-ink">
            {fullAddress ? (
              <p className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{fullAddress}</span>
              </p>
            ) : null}
            {branch?.phone ? (
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand" />
                <a
                  href={telHref(branch.phone)}
                  className="hover:text-brand"
                >
                  {formatPhoneTR(branch.phone)}
                </a>
              </p>
            ) : null}
            {settings?.contact_email ? (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="hover:text-brand"
                >
                  {settings.contact_email}
                </a>
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex items-center gap-3">
            {settings?.instagram_url ? (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-line text-ink hover:border-ink hover:bg-stone"
              >
                <Instagram className="h-4 w-4" />
              </a>
            ) : null}
            {settings?.facebook_url ? (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-line text-ink hover:border-ink hover:bg-stone"
              >
                <Facebook className="h-4 w-4" />
              </a>
            ) : null}
            {settings?.tiktok_url ? (
              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-line px-2 text-xs font-medium text-ink hover:border-ink hover:bg-stone"
              >
                TikTok
              </a>
            ) : null}
          </div>
        </div>

        <div className="md:col-span-5">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Çalışma Saatleri
          </p>
          {hours ? (
            <dl className="mt-3 space-y-1.5 text-sm">
              {DAY_KEYS.map((key) => {
                const isToday = key === isoDow;
                return (
                  <div
                    key={key}
                    className={`flex justify-between gap-4 rounded-[4px] px-2 py-1 ${
                      isToday ? "bg-stone font-medium text-ink" : "text-muted-foreground"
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
            <p className="mt-3 text-sm text-muted-foreground">
              Çalışma saatleri yakında eklenecektir.
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between gap-6 md:col-span-3">
          <div>
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Bağlantılar
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/menu" className="text-ink hover:text-brand">
                  Menü
                </Link>
              </li>
              <li>
                <Link href="/rezervasyon" className="text-ink hover:text-brand">
                  Rezervasyon
                </Link>
              </li>
              <li>
                <Link href="/degerlendir" className="text-ink hover:text-brand">
                  Görüş &amp; Değerlendirme
                </Link>
              </li>
              <li>
                <Link href="/hakkimizda" className="text-ink hover:text-brand">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link href="/iletisim" className="text-ink hover:text-brand">
                  İletişim
                </Link>
              </li>
              <li>
                <Link href="/kvkk" className="text-ink hover:text-brand">
                  KVKK Aydınlatma Metni
                </Link>
              </li>
              {branch?.whatsapp ? (
                <li>
                  <a
                    href={waLink(branch.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand hover:underline"
                  >
                    WhatsApp Hattı
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="border-t border-line pt-4 text-xs text-muted-foreground">
            <Link href="/admin" className="hover:text-ink">
              Yönetim Paneli
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
