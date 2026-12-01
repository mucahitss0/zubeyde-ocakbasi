import Link from "next/link";
import { Phone, MessageCircle, CalendarCheck } from "lucide-react";
import { telHref, waLink } from "@/lib/phone";

export function MobileActionBar({
  phone,
  whatsapp,
}: {
  phone?: string | null;
  whatsapp?: string | null;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 backdrop-blur-xs md:hidden print:hidden">
      <div className="mx-auto grid max-w-md grid-cols-3 divide-x divide-line">
        {phone ? (
          <a
            href={telHref(phone)}
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink active:bg-stone"
          >
            <Phone className="h-4 w-4 text-brand" />
            <span>Ara</span>
          </a>
        ) : (
          <Link
            href="/iletisim"
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink active:bg-stone"
          >
            <Phone className="h-4 w-4 text-brand" />
            <span>İletişim</span>
          </Link>
        )}

        {whatsapp ? (
          <a
            href={waLink(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink active:bg-stone"
          >
            <MessageCircle className="h-4 w-4 text-brand" />
            <span>WhatsApp</span>
          </a>
        ) : (
          <Link
            href="/menu"
            className="flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink active:bg-stone"
          >
            <MessageCircle className="h-4 w-4 text-brand" />
            <span>Menü</span>
          </Link>
        )}

        <Link
          href="/rezervasyon"
          className="flex min-h-[52px] flex-col items-center justify-center gap-1 bg-brand text-[11px] font-medium text-[#F8FAFC] hover:bg-[#2B486B] active:bg-[#2B486B]"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Rezervasyon</span>
        </Link>
      </div>
    </div>
  );
}
