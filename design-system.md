# ZÜBEYDE OCAKBAŞI — Design System

Sıcak, köz, kömür, el yapımı. Krem kâğıt zemin, derin kömür mürekkebi, tek köz kırmızısı vurgu.

## Renk Tokenları
| Token | Değer | Kullanım |
|---|---|---|
| `paper` / `--background` | `#F6F1E9` | Sayfa zemini (krem) |
| `ink` / `--foreground` | `#1C1714` | Ana metin (kömür) |
| `line` / `--border` | `#E3D8C8` | 1px ayraçlar ve kenarlıklar |
| `stone` / `--secondary` | `#EDE3D3` | Hafif dolgular, hover yüzeyi |
| `muted-foreground` | `#6B6158` | İkincil metin (≥4.5:1 kontrast) |
| `brand` / `--primary` | `#B3361E` | Köz kırmızısı — tek vurgu rengi (ana CTA, puan yıldızı, odak halkası) |

Yasaklar: mor/indigo gradyanlar, neon renkler, parlama/cam efektleri, sahte sayaçlar.
Not: Resmî logo yüklendikten sonra `--color-brand` tonu logo paletine göre revize edilebilir.

## Tipografi
- Başlıklar: **Fraunces** (`latin`, `latin-ext`), sıkı harf aralığı.
- Arayüz, gövde, fiyat ve sayılar: **Plus Jakarta Sans** (`latin`, `latin-ext`); sayısal sütunlarda `tabular-nums`.
- Türkçe karakterler (`ğ ş ı İ ö ü ç`) tüm ağırlıklarda doğrulanır.

## Şekil ve Yüzey
- Köşe yarıçapı (`--radius`): `6px` (`--radius-sm: 4px`, `--radius-md: 6px`, `--radius-lg: 8px`).
- Gölge kullanılmaz; ayrım 1px `line` kenarlıkları ve hafif `stone` yüzeyleriyle sağlanır.
- Yerleşim: 12 sütun, maksimum genişlik 1440px, yatay iç boşluk 24px (mobil) / 48px (masaüstü).

## Bileşenler ve Erişilebilirlik
- **Butonlar ve dokunma hedefleri:** Minimum 44px yükseklik/genişlik.
- **QR menü:** 390px mobil öncelikli, sayfa genişliği max 900px, iki parmakla yakınlaştırma (`pinch-zoom`) her zaman açık.
- **Puanlama:** 5 yıldız / köz ikonu `radiogroup` olarak klavye ve ekran okuyucu uyumlu.
- **Durum ekranları:** Her liste ve sayfada `loading` iskeleti, `EmptyState` ("İçerik henüz eklenmedi" / "Menü yakında") ve `ErrorFallback`.
- **Hareket:** ≤200ms, yalnızca `opacity`/`transform`, `prefers-reduced-motion` destekli.
- **Odak:** 2px `brand` odak halkası, minimum 4.5:1 metin kontrastı.

## Dil ve Biçim
Türkçe, samimi ama özenli ocakbaşı dili. Tarih/saatler `Europe/Istanbul` (UTC+3), para birimi `tr-TR` (`TRY`).
