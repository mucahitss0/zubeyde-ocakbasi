# Alan Adı Bağlama ve Canlıya Alma Rehberi

QR kodların yönlendireceği adres kalıcı alan adınız olacağı için, baskı öncesinde aşağıdaki sırayı eksiksiz uygulayın.

## 1. Vercel'e Alan Adı Ekleme
1. Vercel panelinde yalnızca **zubeyde-ocakbasi** projesini açın (`Settings → Domains`).
2. Alan adınızı ekleyin (ör. `zubeydeocakbasi.com` ve `www.zubeydeocakbasi.com`).
3. DNS sağlayıcınızda (veya Vercel Nameserver'a geçerek):
   - Apex (`@`) için: `A` kaydı `76.76.21.21`
   - `www` için: `CNAME` kaydı `cname.vercel-dns.com`
4. Vercel Domains ekranında `www.alanadiniz.com` adresini apex'e (`308 Redirect`) yönlendirin.

## 2. Ortam Değişkenini Güncelleme
1. Vercel projesinde `Settings → Environment Variables` bölümünden `NEXT_PUBLIC_SITE_URL` değerini `https://alanadiniz.com` olarak güncelleyin (sonda `/` olmadan).
2. Yeni bir **Production Deploy** tetikleyin (böylece `sitemap.xml`, `robots.txt` ve QR URL'leri yeni alan adını kullanır).

## 3. Supabase Auth Ayarları
1. Supabase Dashboard → **Authentication → URL Configuration**:
   - **Site URL:** `https://alanadiniz.com`
   - **Redirect URLs:** `https://alanadiniz.com/**`
2. **Authentication → Providers → Email** altında yeni kullanıcı kayıtlarının (**Allow new users to sign up**) kapalı olduğunu doğrulayın.

## 4. Resend ile Bildirim E-postaları
1. Resend panelinde alan adınızı doğrulayın (DKIM ve SPF DNS kayıtlarını ekleyin).
2. Vercel ortam değişkenlerine ekleyin:
   - `RESEND_API_KEY`
   - `RESEND_FROM="Zübeyde Ocakbaşı <bildirim@alanadiniz.com>"`
3. İsteğe bağlı: Supabase Dashboard → **Authentication → SMTP Settings** bölümünden Custom SMTP olarak Resend bilgilerini girerek yönetici şifre sıfırlama e-postalarının da kendi alan adınızdan gitmesini sağlayabilirsiniz.
4. `/admin/ayarlar/bildirimler` sayfasından **Test Gönder** butonuyla doğrulayın.

## 5. QR Kodları Basma
Yukarıdaki 4 adım tamamlandıktan sonra `/admin/qr` ve `/admin/qr/yazdir` ekranlarındaki uyarı kalkacaktır. Şimdi SVG/PNG veya A6 çıktı alıp masalara yerleştirebilirsiniz.
