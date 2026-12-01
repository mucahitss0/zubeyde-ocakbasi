# Zübeyde Ocakbaşı

Zübeyde Ocakbaşı kurumsal web sitesi, masaya özel QR menü (PDF tabanlı), online masa rezervasyonu ve yalnızca işletme yönetimine özel müşteri değerlendirme & raporlama uygulaması.

## Teknoloji Yığını

- **Framework:** Next.js 16.4 (App Router, `cacheComponents`, `partialPrefetching`) + React 19
- **Veritabanı, Yetkilendirme & Depolama:** Supabase (PostgreSQL + RLS + Security Definer RPC + Storage)
- **Doğrulama:** Zod v4
- **Arayüz:** Tailwind CSS v4 + shadcn/ui (`@base-ui/react`) + Recharts
- **PDF & QR:** `pdfjs-dist` (tarayıcıda WebP dönüştürme) + `qrcode` (SVG/PNG)
- **E-posta:** Resend (opsiyonel; `RESEND_API_KEY` yoksa sessizce atlanır)
- **Test:** Playwright (`desktop` 1440×900, `mobile` 390×844)

## Portlar ve Komutlar

- Geliştirme sunucusu: **http://localhost:3200** (`npm run dev`)
- Production sunucusu: `npm run start` (port **3200**)
- E2E test portu: **3299** (`npm run test:e2e`)
- Lint: `npm run lint`
- Build: `npm run build`

## Ortam Değişkenleri (`.env.local`)

| Değişken | Zorunlu | Açıklama |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Evet | Zübeyde Ocakbaşı Supabase proje URL'i |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Evet | Supabase publishable (`sb_publishable_...`) anahtarı |
| `NEXT_PUBLIC_SITE_URL` | Evet | Sitenin tam URL'i (QR kodlar ve SEO için) |
| `SUPABASE_RPC_SECRET` | Evet | Sunucu RPC doğrulama gizli anahtarı (`private.app_secrets` ile eşleşmeli) |
| `CLIENT_HASH_SALT` | Evet | IP + User-Agent oran sınırı için sunucu tuzu |
| `RESEND_API_KEY` | Hayır | E-posta bildirimleri için Resend API anahtarı |
| `RESEND_FROM` | Hayır | Gönderici adresi (ör. `Zübeyde Ocakbaşı <bildirim@alanadi.com>`) |
| `E2E_ADMIN_EMAIL` | Hayır | Yalnızca lokal E2E yönetici testleri için |
| `E2E_ADMIN_PASSWORD` | Hayır | Yalnızca lokal E2E yönetici testleri için |

> `SUPABASE_SERVICE_ROLE_KEY` kesinlikle eklenmez; uygulama bu anahtarı kullanmaz.

## Yönetim Paneli Kullanım Rehberi

- **Giriş:** `/admin/giris`
- **PDF Menü Yükleme (`/admin/menu`):** Önce menü başlığı (ör. *Yemek Menüsü*, *İçecekler*) ekleyin, ardından PDF seçin. Her sayfa tarayıcıda WebP görsele çevrilir ve metin içeriği çıkarılır; eski sürümlere tek tıkla geri dönebilirsiniz.
- **Çalışma Saatleri & Rezervasyon (`/admin/ayarlar/sube`):** Haftalık saatleri, gece yarısını geçen kapanışları (ör. `12:00` – `01:00`), özel kapalı günleri, slot aralığını ve otomatik onay seçeneğini yönetin.
- **Bildirim E-postaları (`/admin/ayarlar/bildirimler`):** Yeni rezervasyon ve düşük puan uyarılarının gideceği en fazla 5 alıcı e-posta adresini tanımlayın.
- **QR Kodlar (`/admin/qr`):** Genel menü QR'ını (`/q/menu`) ve masa QR'larını (`/q/m01`) SVG/PNG indirin veya `/admin/qr/yazdir` sayfasından A6 kart olarak yazdırın. **Kalıcı alan adınız bağlanmadan QR kod bastırmayın.**

## Ek Dokümanlar

- [Dış Servis Kurulumu (Supabase, GitHub, Vercel)](file:///Users/mucahitsaritas/.gemini/antigravity/scratch/zubeyde-ocakbasi/docs/kurulum-dis-servisler.md)
- [Alan Adı Bağlama Rehberi](file:///Users/mucahitsaritas/.gemini/antigravity/scratch/zubeyde-ocakbasi/docs/alan-adi.md)
