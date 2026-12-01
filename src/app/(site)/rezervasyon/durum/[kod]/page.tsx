import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Phone, MessageCircle } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { getPrimaryBranch } from "@/lib/queries/site";
import { formatIstanbulDateTime } from "@/lib/hours";
import { formatPhoneTR, telHref, waLink } from "@/lib/phone";
import { Badge } from "@/components/ui/badge";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "Rezervasyon Durumu",
};

const STATUS_DISPLAY: Record<
  string,
  { label: string; desc: string; cls: string }
> = {
  pending: {
    label: "Onay Bekliyor",
    desc: "Talebiniz bize ulaştı. Kısa süre içinde onaylanacaktır.",
    cls: "border-brand bg-brand/10 text-brand",
  },
  confirmed: {
    label: "Onaylandı",
    desc: "Rezervasyonunuz onaylanmıştır. Sizi ağırlamayı bekliyoruz.",
    cls: "border-emerald-700 bg-emerald-50 text-emerald-900",
  },
  rejected: {
    label: "Uygunluk Sağlanamadı",
    desc: "Seçtiğiniz saat için uygunluk bulunamadı. Farklı bir saat için arayabilirsiniz.",
    cls: "border-line bg-stone text-muted-foreground",
  },
  cancelled: {
    label: "İptal Edildi",
    desc: "Bu rezervasyon iptal edilmiştir.",
    cls: "border-line bg-stone text-muted-foreground",
  },
  completed: {
    label: "Tamamlandı",
    desc: "Ziyaretiniz için teşekkür ederiz.",
    cls: "border-ink bg-ink text-paper",
  },
  no_show: {
    label: "Katılım Sağlanmadı",
    desc: "Bu rezervasyon için katılım gerçekleşmedi.",
    cls: "border-line bg-stone text-muted-foreground",
  },
};

async function StatusLoader({
  params,
}: {
  params: Promise<{ kod: string }>;
}) {
  const { kod } = await params;
  const supabase = createPublicClient();
  if (!supabase) {
    notFound();
  }

  const [{ data }, branchRes] = await Promise.all([
    supabase.rpc("get_reservation_status", { p_code: kod }),
    getPrimaryBranch(),
  ]);

  if (!data) {
    notFound();
  }

  const row = data as {
    code: string;
    status: string;
    reserved_at: string;
    party_size: number;
    area: string | null;
    guest_initial: string;
  };

  const branch = branchRes.ok ? branchRes.data : null;
  const meta = STATUS_DISPLAY[row.status] ?? {
    label: row.status,
    desc: "",
    cls: "border-line",
  };

  return (
    <div className="space-y-6 rounded-[6px] border border-line bg-paper p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Takip Kodu
          </p>
          <p
            data-testid="reservation-code"
            className="mt-1 font-mono text-2xl font-semibold text-ink"
          >
            {row.code}
          </p>
        </div>
        <Badge
          data-testid="reservation-status-badge"
          className={`rounded-[6px] border px-4 py-1.5 text-sm ${meta.cls}`}
        >
          {meta.label}
        </Badge>
      </div>

      <p className="text-sm text-muted-foreground">{meta.desc}</p>

      <dl className="grid grid-cols-1 gap-4 rounded-[6px] bg-stone/50 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Misafir</dt>
          <dd className="mt-0.5 font-medium text-ink">{row.guest_initial}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Kişi Sayısı</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-ink">
            {row.party_size} kişi
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Tarih &amp; Saat</dt>
          <dd className="mt-0.5 font-medium tabular-nums text-ink">
            {formatIstanbulDateTime(row.reserved_at)}
          </dd>
        </div>
        {row.area ? (
          <div>
            <dt className="text-xs text-muted-foreground">Alan</dt>
            <dd className="mt-0.5 font-medium text-ink">{row.area}</dd>
          </div>
        ) : null}
      </dl>

      <p className="text-xs text-muted-foreground">
        Bu sayfayı daha sonra tekrar kontrol edebilmek için takip kodunuzu (
        <span className="font-mono font-medium text-ink">{row.code}</span>)
        saklayın.
      </p>

      <div className="flex flex-wrap gap-3 pt-2">
        {branch?.phone ? (
          <a
            href={telHref(branch.phone)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-ink px-5 text-xs uppercase tracking-[0.08em] text-ink hover:bg-ink hover:text-paper"
          >
            <Phone className="h-4 w-4 text-brand" />
            <span>{formatPhoneTR(branch.phone)}</span>
          </a>
        ) : null}
        {branch?.whatsapp ? (
          <a
            href={waLink(
              branch.whatsapp,
              `Merhaba, ${row.code} takip kodlu rezervasyonum hakkında bilgi almak istiyorum.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-ink px-5 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#2B486B]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        ) : null}
        <Link
          href="/menu"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-line px-5 text-xs uppercase tracking-[0.08em] text-ink hover:border-ink"
        >
          Menüyü İncele
        </Link>
      </div>
    </div>
  );
}

export default function ReservationStatusPage(props: {
  params: Promise<{ kod: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Rezervasyon Takibi
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink">
          Talep Durumu
        </h1>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <StatusLoader params={props.params} />
      </Suspense>
    </div>
  );
}
