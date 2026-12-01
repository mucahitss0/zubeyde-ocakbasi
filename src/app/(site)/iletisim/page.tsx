import { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { getPrimaryBranch, getSiteSettings } from "@/lib/queries/site";
import {
  DAY_KEYS,
  DAY_NAMES_TR,
  formatDayHoursLabel,
  getIstanbulParts,
  parseWeeklyHours,
} from "@/lib/hours";
import { formatPhoneTR, telHref, waLink } from "@/lib/phone";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Zübeyde Ocakbaşı adres, telefon, çalışma saatleri ve yol tarifi.",
};

async function ContactContent() {
  const [siteRes, branchRes] = await Promise.all([
    getSiteSettings(),
    getPrimaryBranch(),
  ]);
  const settings = siteRes.ok ? siteRes.data : null;
  const branch = branchRes.ok ? branchRes.data : null;

  const hours = branch ? parseWeeklyHours(branch.opening_hours) : null;
  const { isoDow } = getIstanbulParts();
  const fullAddress = [branch?.address, branch?.district, branch?.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <div className="space-y-4 rounded-[6px] border border-line bg-paper p-6">
          <h2 className="font-serif text-2xl text-ink">
            {branch?.name || settings?.brand_name || "Zübeyde Ocakbaşı"}
          </h2>

          {fullAddress ? (
            <p className="flex items-start gap-2.5 text-sm text-ink">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>{fullAddress}</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Adres bilgisi henüz eklenmedi.
            </p>
          )}

          {branch?.phone ? (
            <p className="flex items-center gap-2.5 text-sm">
              <Phone className="h-4 w-4 shrink-0 text-brand" />
              <a href={telHref(branch.phone)} className="hover:text-brand">
                {formatPhoneTR(branch.phone)}
              </a>
            </p>
          ) : null}

          {settings?.contact_email ? (
            <p className="flex items-center gap-2.5 text-sm">
              <Mail className="h-4 w-4 shrink-0 text-brand" />
              <a
                href={`mailto:${settings.contact_email}`}
                className="hover:text-brand"
              >
                {settings.contact_email}
              </a>
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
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
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-ink px-5 text-xs uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper"
              >
                Yol Tarifi Al
              </a>
            ) : null}
          </div>
        </div>

        {hours ? (
          <div className="rounded-[6px] border border-line bg-paper p-6">
            <h2 className="mb-3 font-serif text-2xl text-ink">
              Çalışma Saatleri
            </h2>
            <dl className="divide-y divide-line text-sm">
              {DAY_KEYS.map((key) => {
                const isToday = key === isoDow;
                return (
                  <div
                    key={key}
                    className={`flex justify-between py-2 ${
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
          </div>
        ) : null}
      </div>

      <div className="lg:col-span-7">
        {branch?.maps_embed_url ? (
          <div className="h-full min-h-[400px] overflow-hidden rounded-[6px] border border-line bg-stone">
            <iframe
              src={branch.maps_embed_url}
              title="Restoran konumu"
              className="h-full min-h-[400px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        ) : (
          <div className="flex min-h-[320px] items-center justify-center rounded-[6px] border border-line bg-stone/40 p-8 text-center text-sm text-muted-foreground">
            Harita bağlantısı yönetim panelinden eklendiğinde burada görünecektir.
          </div>
        )}
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Bize Ulaşın
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink md:text-5xl">
          İletişim
        </h1>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <ContactContent />
      </Suspense>
    </div>
  );
}
