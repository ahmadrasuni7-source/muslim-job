# Muslim Job

## 1. Supabase
1. Buat proyek di supabase.com.
2. SQL Editor > New query > jalankan satu per satu, berurutan: `supabase/schema.sql`, lalu `migrasi-v2.sql` sampai `migrasi-v17.sql` (v2, v3, ... v9, v10, ... v17). Jika ada yang error, berhenti dan perbaiki dulu.
   Database yang sudah berjalan (sampai v16) cukup menjalankan `migrasi-v17.sql`.
3. Settings > API: salin Project URL dan anon key.
4. Authentication > Providers > Email. Untuk uji coba, matikan "Confirm email".

## 2. Jalankan lokal (opsional)
    cp .env.example .env.local   # isi URL dan anon key
    npm install && npm run dev

## 3. Deploy ke Hostinger
1. Unggah folder ini ke repositori GitHub (jangan unggah .env.local).
2. hPanel > Website > Buat website > Aplikasi Web Node.js > pilih repositori GitHub.
3. Framework: Next.js. Build: `npm run build`. Start: `npm start`.
4. Tambahkan Environment Variables: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.
5. Deploy, lalu sambungkan domain.

## Isi koin manual (sementara)
Di SQL Editor: `update profiles set koin = koin + 50 where id = 'UUID-USER';`
Centang verifikasi yayasan: `update profiles set verified = true where id = 'UUID-YAYASAN';`
