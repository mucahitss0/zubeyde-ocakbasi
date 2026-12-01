# Dış Servis Kurulumu (Supabase, GitHub, Vercel)

Bu proje diğer projelerden (`atelier-vera`, `restoran-qr-menu`, `jztnpumssnhnirwkfhfw`) tamamen izole çalışır.

## 1. Supabase Kurulumu
1. Supabase Dashboard'da **zubeyde-ocakbasi** adıyla **Frankfurt (`eu-central-1`)** bölgesinde yeni bir proje oluşturun.
2. SQL Editor'de şu dosyaları sırayla çalıştırın:
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_public_rpc.sql`
   - `supabase/migrations/0004_reports.sql`
   - `supabase/migrations/0005_storage.sql`
   - `supabase/seed.sql`
3. Rastgele 32+ byte iki gizli anahtar üretin (`openssl rand -hex 32`) ve ilkini (`SUPABASE_RPC_SECRET`) veritabanına hash olarak ekleyin:
   ```sql
   insert into private.app_secrets (name, secret_hash)
   values ('rpc', encode(extensions.digest('<SUPABASE_RPC_SECRET_BURAYA>', 'sha256'), 'hex'))
   on conflict (name) do update set secret_hash = excluded.secret_hash;
   ```
4. **Authentication → Sign In / Providers → Allow new users to sign up** ayarını kapatın.
5. **Authentication → Users → Add user** ile yönetici hesabını oluşturun, ardından SQL Editor'de admin rolünü verin:
   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin' from auth.users where email = '<YONETICI_EPOSTA>';
   ```
6. `.env.local` dosyasını `.env.example` şablonuna göre doldurun.
7. TypeScript tiplerini yenileyin (Supabase CLI veya MCP `generate_typescript_types` ile `src/types/database.ts`).

## 2. GitHub Kurulumu
1. GitHub'da **private** `zubeyde-ocakbasi` deposunu oluşturun.
2. Proje klasöründe:
   ```bash
   git remote add origin git@github.com:mucahitss0/zubeyde-ocakbasi.git
   git push -u origin main
   ```

## 3. Vercel Kurulumu
1. Vercel Dashboard'da `Add New → Project` ile `zubeyde-ocakbasi` GitHub deposunu içe aktarın (yeni bir Vercel projesi oluşturun).
2. `Environment Variables` alanına şu değişkenleri ekleyin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (deploy sonrası oluşan `https://zubeyde-ocakbasi.vercel.app` veya alan adınız)
   - `SUPABASE_RPC_SECRET`
   - `CLIENT_HASH_SALT`
   - (Opsiyonel) `RESEND_API_KEY`, `RESEND_FROM`
3. Deploy tamamlandıktan sonra `/admin/giris` üzerinden panele girip içerik, logo, PDF menü ve saatleri düzenleyebilirsiniz.
