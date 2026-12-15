# JasDor Template — Starter Kit Website Jasa Order Indonesia

[![CI](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/ci.yml/badge.svg)](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/ci.yml) [![Browser Smoke](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/browser-smoke.yml/badge.svg)](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/browser-smoke.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**JasDor** adalah starter kit open-source untuk website jasa order Indonesia. Pelanggan memilih outlet/titik layanan terlebih dahulu, lalu dapat memesan katalog dari **Kopi Kenangan, Fore Coffee, dan TOMORO Coffee** melalui satu keranjang dan checkout WhatsApp.

> **Status pengembangan:** sekitar tahap demo/MVP. UI, alur outlet → katalog tiga brand → keranjang, mode demo, dashboard admin, dan integrasi Supabase sudah disiapkan. Dataset bawaan berisi 99 item katalog kurasi dan 39 contoh outlet. Data contoh bukan direktori nasional lengkap, bukan API resmi brand, dan tidak menjamin harga, stok, maupun jam operasional terkini.

## Fitur utama

- UI responsif mobile dan desktop, tema terang/gelap.
- Pilih outlet terlebih dahulu; GPS mengurutkan outlet berkoordinat berdasarkan jarak.
- Tiga katalog brand tersedia setelah outlet dipilih.
- Pencarian menu, kategori, opsi varian, keranjang lintas brand.
- Form checkout: nama, nomor WhatsApp, pickup/delivery, alamat, dan catatan.
- Checkout WhatsApp melalui backend Supabase; harga diverifikasi ulang dari database.
- Dashboard admin untuk mengelola outlet, menu, foto, dan pesanan.
- Supabase PostgreSQL, Auth, Storage, dan Row Level Security (RLS).

## Teknologi

Svelte 5 · SvelteKit 2 · TypeScript · Vite 6 · Supabase PostgreSQL/Auth/Storage · Supabase SSR · Lucide Svelte.

## Jalankan demo lokal

Persyaratan: Node.js 20 atau 22 dan npm.

```bash
git clone https://github.com/Bagaas-ind/Jasdor-Template.git
cd Jasdor-Template
npm install
npm run dev
```

Buka `http://localhost:5173`. **Untuk melihat tampilan demo, Supabase belum wajib dikonfigurasi.** Tanpa environment Supabase, aplikasi memakai dataset contoh dan checkout sengaja nonaktif.

Di Windows CMD/PowerShell, perintah di atas dapat dijalankan satu per satu. Jika ingin menyiapkan konfigurasi database, salin `.env.example` menjadi `.env` (CMD: `copy .env.example .env`).

## Jalankan pemeriksaan domain

Jalankan pemeriksaan helper harga dan tautan WhatsApp tanpa membuka browser:

```bash
npm test
```

Atau jalankan terpisah dengan `npm run test:pricing` dan `npm run test:whatsapp`.

## Alur pelanggan

1. Pilih outlet JasDor atau gunakan GPS untuk mengurutkan outlet yang memiliki koordinat.
2. Buka katalog Kopi Kenangan, Fore Coffee, atau TOMORO Coffee pada outlet terpilih.
3. Pilih menu dan varian, lalu masukkan ke keranjang. Keranjang dapat berisi menu dari beberapa brand.
4. Isi nama, nomor WhatsApp, metode pickup/delivery, alamat jika delivery, dan catatan.
5. Setelah Supabase dan nomor WhatsApp outlet dikonfigurasi, server menyimpan pesanan lalu membuka WhatsApp untuk konfirmasi manual.

## Konfigurasi Supabase untuk checkout dan admin

1. Buat project Supabase.
2. Isi `PUBLIC_SUPABASE_URL` dan `PUBLIC_SUPABASE_ANON_KEY` di `.env`.
3. Isi `SUPABASE_SERVICE_ROLE_KEY` hanya pada environment server. Jangan gunakan prefix `PUBLIC_` atau `VITE_` untuk service-role key.
4. Isi `PUBLIC_DEFAULT_WHATSAPP_NUMBER` sebagai nomor fallback format internasional tanpa tanda plus (Indonesia diawali 62). Utamakan nomor WhatsApp berbeda pada setiap outlet.
5. Jalankan migration secara berurutan melalui Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_atomic_order_checkout.sql`
   - `supabase/migrations/0003_admin_media_storage.sql`
   - `supabase/migrations/0004_multi_brand_outlets.sql`
6. Tambahkan brand, outlet, dan produk yang sudah diverifikasi. Pastikan setiap outlet memiliki nomor WhatsApp tujuan yang benar.
7. Buat user melalui Supabase Auth, lalu masukkan UUID user tersebut ke `public.admin_users` menggunakan SQL Editor tepercaya.

Service-role key hanya digunakan server untuk checkout. Fungsi database checkout membatasi eksekusi ke role `service_role`, memeriksa outlet dan produk, menghitung ulang harga dari database, lalu menyimpan order dan item secara atomik. Jangan mengekspos key atau kredensial di frontend.

Migration 0004 mengizinkan satu outlet JasDor menyediakan produk dari ketiga brand. Migration ini wajib diterapkan setelah migration sebelumnya agar checkout lintas brand didukung oleh database.

## Dashboard admin

Buka `/admin` dan login menggunakan user Supabase yang terdaftar di `admin_users`. Dashboard menyediakan:
- Tambah, edit, hapus, dan aktif/nonaktifkan outlet.
- Atur alamat, koordinat, jam buka/tutup, nomor WhatsApp, foto, dan status verifikasi outlet.
- Tambah, edit, hapus, dan atur ketersediaan produk serta harga.
- Upload foto outlet dan produk ke Supabase Storage.
- Melihat pesanan terbaru dan memperbarui status pesanan.

## Data, GPS, dan batasan

- Dataset demo saat ini: 99 menu (Kopi Kenangan 30, Fore Coffee 50, TOMORO Coffee 19) dan 39 contoh outlet.
- Dataset outlet masih terbatas dan perlu diverifikasi; ini bukan direktori seluruh outlet Indonesia.
- GPS menggunakan koordinat outlet yang tersedia. Outlet tanpa koordinat tidak dapat dihitung jaraknya.
- Harga demo hanya referensi dan dapat berbeda antarwilayah/outlet.
- Foto demo bersifat ilustratif. Ganti dengan foto yang memiliki izin penggunaan.
- Belum ada API supplier resmi, sinkronisasi harga/stok otomatis, jadwal bioskop live, atau payment gateway.
- Harga dan ketersediaan per outlet belum memiliki override khusus; verifikasi ke outlet sebelum transaksi.

## Pemeriksaan

```bash
node scripts/test-data.mjs
node scripts/test-pricing.mjs
node scripts/test-whatsapp.mjs
npm run check
npm run build
```

GitHub Actions menjalankan pemeriksaan kode/build dan browser smoke test. Lihat tab Actions untuk status commit terbaru. Sebelum deploy atau dipakai bisnis sungguhan, ikuti [Release Checklist](docs/RELEASE-CHECKLIST.md).

## Lisensi

Kode repository menggunakan MIT. Merek, logo, foto, dan konten pihak ketiga tetap milik pemilik masing-masing.

Dibuat oleh [Bagaas-ind](https://github.com/Bagaas-ind).
