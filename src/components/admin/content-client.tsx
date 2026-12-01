"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Upload, Trash2 } from "lucide-react";
import type { SiteSettingsRow } from "@/types/app";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/storage";
import {
  updateBrandAssetAction,
  updateSiteContentAction,
} from "@/app/admin/(panel)/_actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const ALLOWED_BRAND_TYPES = new Set([
  "image/png",
  "image/webp",
  "image/jpeg",
]);

async function resizeLogoToPng(
  file: File,
  maxSize: number,
): Promise<{ blob: Blob; ext: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas oluşturulamadı.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const isJpeg = file.type === "image/jpeg";
  const mime = isJpeg ? "image/jpeg" : "image/png";
  const ext = isJpeg ? "jpg" : "png";

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Görsel dönüştürülemedi."))),
      mime,
      0.92,
    );
  });

  return { blob, ext, mime };
}

export function ContentClient({
  settings,
}: {
  settings: SiteSettingsRow | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [uploadingKind, setUploadingKind] = useState<"logo" | "favicon" | null>(
    null,
  );

  const [brandName, setBrandName] = useState(
    settings?.brand_name || "Zübeyde Ocakbaşı",
  );
  const [slogan, setSlogan] = useState(settings?.slogan || "");
  const [heroTitle, setHeroTitle] = useState(settings?.hero_title || "");
  const [heroSubtitle, setHeroSubtitle] = useState(
    settings?.hero_subtitle || "",
  );
  const [aboutShort, setAboutShort] = useState(settings?.about_short || "");
  const [aboutBody, setAboutBody] = useState(settings?.about_body || "");
  const [contactEmail, setContactEmail] = useState(
    settings?.contact_email || "",
  );
  const [instagramUrl, setInstagramUrl] = useState(
    settings?.instagram_url || "",
  );
  const [facebookUrl, setFacebookUrl] = useState(settings?.facebook_url || "");
  const [tiktokUrl, setTiktokUrl] = useState(settings?.tiktok_url || "");
  const [googleReviewUrl, setGoogleReviewUrl] = useState(
    settings?.google_review_url || "",
  );
  const [seoDescription, setSeoDescription] = useState(
    settings?.seo_description || "",
  );
  const [kvkkText, setKvkkText] = useState(settings?.kvkk_text || "");

  const logoUrl = publicUrl("brand", settings?.logo_path);
  const faviconUrl = publicUrl("brand", settings?.favicon_path);

  async function handleAssetUpload(
    kind: "logo" | "favicon",
    file: File | undefined,
  ) {
    if (!file) return;
    if (!ALLOWED_BRAND_TYPES.has(file.type)) {
      toast.error("Yalnızca PNG, WebP veya JPEG yüklenebilir (SVG desteklenmez).");
      return;
    }

    setUploadingKind(kind);
    try {
      const maxDim = kind === "logo" ? 512 : 256;
      const { blob, ext, mime } = await resizeLogoToPng(file, maxDim);
      const path = `${kind}-${crypto.randomUUID()}.${ext}`;
      const supabase = createClient();

      const { error: upErr } = await supabase.storage
        .from("brand")
        .upload(path, blob, { contentType: mime, upsert: false });

      if (upErr) throw upErr;

      const res = await updateBrandAssetAction({ kind, path });
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Görsel yüklenemedi.",
      );
    } finally {
      setUploadingKind(null);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateSiteContentAction({
        brandName,
        slogan,
        heroTitle,
        heroSubtitle,
        aboutShort,
        aboutBody,
        contactEmail,
        instagramUrl,
        facebookUrl,
        tiktokUrl,
        googleReviewUrl,
        seoDescription,
        kvkkText,
      });
      if (!res.ok) {
        toast.error(res.message || "İçerikler kaydedilemedi.");
        return;
      }
      toast.success(res.message);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Marka &amp; Metinler
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">
          İçerik &amp; Logo Ayarları
        </h1>
      </div>

      {/* Brand Assets */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-[6px] border border-line bg-paper p-5">
          <div className="space-y-1">
            <h2 className="font-serif text-lg text-ink">Marka Logosu</h2>
            <p className="text-xs text-muted-foreground">
              PNG / WebP / JPEG (en fazla 512px, saydamlık korunur)
            </p>
            {logoUrl ? (
              <div className="mt-3 flex items-center gap-3">
                <Image
                  src={logoUrl}
                  alt="Mevcut logo"
                  width={120}
                  height={40}
                  className="h-10 w-auto rounded border border-line bg-white object-contain p-1"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await updateBrandAssetAction({
                        kind: "logo",
                        path: null,
                      });
                      if (res.ok) toast.success(res.message);
                      router.refresh();
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-brand" />
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-xs italic text-muted-foreground">
                Logo yüklü değil — sitede marka adı metin olarak gösterilir.
              </p>
            )}
          </div>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[6px] border border-ink px-4 text-xs uppercase tracking-[0.06em] hover:bg-ink hover:text-paper">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingKind === "logo" ? "..." : "Yükle"}</span>
            <input
              type="file"
              accept="image/png,image/webp,image/jpeg"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                void handleAssetUpload("logo", f);
              }}
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[6px] border border-line bg-paper p-5">
          <div className="space-y-1">
            <h2 className="font-serif text-lg text-ink">Favicon (Sekme İkonu)</h2>
            <p className="text-xs text-muted-foreground">
              Kare PNG / WebP / JPEG (en fazla 256px)
            </p>
            {faviconUrl ? (
              <div className="mt-3 flex items-center gap-3">
                <Image
                  src={faviconUrl}
                  alt="Favicon"
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded border border-line bg-white object-contain p-1"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await updateBrandAssetAction({
                        kind: "favicon",
                        path: null,
                      });
                      if (res.ok) toast.success(res.message);
                      router.refresh();
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-brand" />
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-xs italic text-muted-foreground">
                Varsayılan ikon kullanılıyor.
              </p>
            )}
          </div>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[6px] border border-ink px-4 text-xs uppercase tracking-[0.06em] hover:bg-ink hover:text-paper">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingKind === "favicon" ? "..." : "Yükle"}</span>
            <input
              type="file"
              accept="image/png,image/webp,image/jpeg"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                void handleAssetUpload("favicon", f);
              }}
            />
          </label>
        </div>
      </div>

      {/* Text Content Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[6px] border border-line bg-paper p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="c-brand">Marka Adı</Label>
            <Input
              id="c-brand"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-slogan">Slogan</Label>
            <Input
              id="c-slogan"
              value={slogan}
              onChange={(e) => setSlogan(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="c-hero-title">Ana Sayfa Başlık (Hero)</Label>
            <Input
              id="c-hero-title"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-hero-sub">Ana Sayfa Alt Başlık</Label>
            <Input
              id="c-hero-sub"
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="c-about-short">Kısa Hikâye (Ana Sayfa)</Label>
          <Textarea
            id="c-about-short"
            rows={2}
            value={aboutShort}
            onChange={(e) => setAboutShort(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="c-about-body">Hakkımızda Sayfa Metni</Label>
          <Textarea
            id="c-about-body"
            rows={5}
            value={aboutBody}
            onChange={(e) => setAboutBody(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="c-email">
              İletişim E-postası (Sitede Görünür)
            </Label>
            <Input
              id="c-email"
              type="email"
              placeholder="iletisim@zubeydeocakbasi.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-google">
              Google Yorum Bağlantısı (4–5 Puan Yönlendirmesi İçin)
            </Label>
            <Input
              id="c-google"
              type="url"
              placeholder="https://g.page/r/..."
              value={googleReviewUrl}
              onChange={(e) => setGoogleReviewUrl(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="c-ig">Instagram URL</Label>
            <Input
              id="c-ig"
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-fb">Facebook URL</Label>
            <Input
              id="c-fb"
              type="url"
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-tt">TikTok URL</Label>
            <Input
              id="c-tt"
              type="url"
              value={tiktokUrl}
              onChange={(e) => setTiktokUrl(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="c-seo">Arama Motoru (SEO) Açıklaması</Label>
          <Input
            id="c-seo"
            maxLength={240}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="c-kvkk">KVKK Aydınlatma Metni</Label>
          <Textarea
            id="c-kvkk"
            rows={6}
            placeholder="Boş bırakılırsa sitede genel taslak KVKK aydınlatma metni gösterilir."
            value={kvkkText}
            onChange={(e) => setKvkkText(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="min-h-[44px] rounded-[6px] bg-brand px-8 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
        >
          {isPending ? "Kaydediliyor..." : "İçerikleri Kaydet"}
        </Button>
      </form>
    </div>
  );
}
