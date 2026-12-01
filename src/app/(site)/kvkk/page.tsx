import { Suspense } from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/queries/site";
import { PageSkeleton } from "@/components/states/store-states";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: "Kişisel verilerin korunması hakkında aydınlatma metni.",
};

const DEFAULT_KVKK = `6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca, Zübeyde Ocakbaşı olarak restoran rezervasyon taleplerinin alınması, masa organizasyonunun sağlanması ve hizmet kalitemizin iyileştirilmesi amacıyla tarafımıza ilettiğiniz ad-soyad, telefon numarası, e-posta adresi ve değerlendirme bilgileriniz yalnızca ilgili amaçlarla sınırlı olarak işlenmektedir.

Müşteri değerlendirmeleri kamuya açık alanlarda yayınlanmaz; yalnızca işletme içi kalite değerlendirmesi amacıyla incelenir. Verilerinize ilişkin haklarınız için iletişim kanallarımız üzerinden bize ulaşabilirsiniz.`;

async function KvkkContent() {
  const res = await getSiteSettings();
  const text = res.ok && res.data?.kvkk_text ? res.data.kvkk_text : "";

  return (
    <div className="max-w-3xl space-y-4 rounded-[6px] border border-line bg-paper p-6 md:p-8">
      <div className="whitespace-pre-line text-sm leading-relaxed text-ink">
        {text || DEFAULT_KVKK}
      </div>
      {!text ? (
        <p className="border-t border-line pt-4 text-xs text-muted-foreground">
          Not: Bu metin genel taslak metindir; işletmeye özel KVKK metnini yönetim panelinden güncelleyebilirsiniz.
        </p>
      ) : null}
    </div>
  );
}

export default function KvkkPage() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-12">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Yasal Bilgilendirme
        </p>
        <h1 className="mt-1 font-serif text-4xl text-ink md:text-5xl">
          KVKK Aydınlatma Metni
        </h1>
      </div>

      <Suspense fallback={<PageSkeleton />}>
        <KvkkContent />
      </Suspense>
    </div>
  );
}
