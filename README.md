# JasDor Template — Starter Kit Website Jasa Order Indonesia

[![CI](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/ci.yml/badge.svg)](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/ci.yml) [![Browser Smoke](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/browser-smoke.yml/badge.svg)](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/browser-smoke.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

JasDor adalah **starter kit open-source website jasa order** untuk membangun katalog multi-brand dan multi-outlet, pencarian lokasi, keranjang, checkout WhatsApp, dan pengelolaan katalog melalui dashboard admin.

> **Status:** fondasi SvelteKit + Supabase. Integrasi backend untuk pembuatan pesanan membutuhkan konfigurasi Supabase sendiri. Dataset fallback hanyalah contoh lokal, bukan daftar outlet, harga, stok, atau foto resmi/real-time.

## Fitur

- UI mobile-first dengan tema terang/gelap.
- Pilihan brand dan pencarian/filter outlet berdasarkan wilayah.
- Foto outlet dan gambar menu dari URL yang dapat dikustomisasi.
- Katalog menu, keranjang, pickup/delivery.
- Pembuatan order server-side dengan harga diverifikasi ulang dari database.
- Kode pesanan dan pengiriman ringkasan ke WhatsApp outlet.
- Login admin Supabase dan form penambahan outlet/menu.
- PostgreSQL schema dengan Row Level Security (RLS).

## Teknologi

Svelte 5 · SvelteKit 2 · TypeScript · Vite 6 · Supabase PostgreSQL/Auth · Supabase SSR · Lucide Svelte.

## Mulai lokal

Persyaratan: Node.js 20 atau 22 dan npm.

```bash
git clone https://github.com/Bagaas-ind/Jasdor-Template.git
cd Jasdor-Template
npm install
cp .env.example .env
npm run dev
```

Buka http://localhost:5173. Di Windows CMD, salin `.env.example` menjadi `.env` menggunakan `copy .env.example .env`.

## Konfigurasi Supabase

1. Buat project Supabase.
2. Isi `PUBLIC_SUPABASE_URL` dan `PUBLIC_SUPABASE_ANON_KEY` di `.env`.
3. Isi `SUPABASE_SERVICE_ROLE_KEY` hanya di environment server. Jangan pernah gunakan prefix `PUBLIC_` atau `VITE_` untuk service-role key.
4. Isi `PUBLIC_DEFAULT_WHATSAPP_NUMBER` sebagai fallback nomor admin dengan kode negara tanpa tanda plus, misalnya format Indonesia diawali 62.
5. Jalankan migration berurutan melalui Supabase SQL Editor: `supabase/migrations/0001_initial_schema.sql`, lalu `0002_atomic_order_checkout.sql`.
6. Tambahkan tiga brand dan data outlet/menu yang telah diverifikasi ke database. Pastikan setiap outlet memiliki nomor WhatsApp sendiri jika berbeda.
7. Buat user melalui Supabase Auth, lalu masukkan UUID user tersebut ke `public.admin_users` menggunakan SQL Editor tepercaya.

Service-role key hanya dipakai server untuk memanggil fungsi checkout. Fungsi database membatasi eksekusi ke role `service_role`, menghitung harga dari tabel produk, memeriksa outlet aktif dan kecocokan brand, lalu menyimpan order beserta item secara atomik. Jangan membuka key atau kredensial di frontend.

## Alur pelanggan

1. Pilih brand.
2. Cari dan pilih outlet.
3. Pilih menu dan masukkan ke keranjang.
4. Isi nama, nomor WhatsApp, metode pickup/delivery, dan catatan.
5. Server memvalidasi ulang harga serta ketersediaan menu dari database.
6. Order disimpan di database dan pelanggan diarahkan ke WhatsApp outlet untuk konfirmasi manual.

Tidak ada payment gateway, integrasi supplier, atau sinkronisasi harga otomatis. Admin tetap mengonfirmasi stok, biaya pengiriman, dan instruksi pembayaran.

## Dashboard admin

Buka `/admin`, login dengan user Supabase yang terdaftar di tabel `admin_users`. Saat ini tersedia form penambahan outlet dan produk serta daftar data terbaru. Fitur edit/hapus, manajemen pesanan, upload gambar ke Supabase Storage, dan role admin bertingkat belum tersedia.

## Data dan gambar

Outlet, harga, dan menu harus dimasukkan serta diverifikasi oleh pengelola. Foto contoh tidak boleh dianggap sebagai foto resmi lokasi. Gunakan aset milik sendiri atau gambar yang memiliki izin. Tidak ada direktori outlet nasional otomatis dan tidak ada API resmi brand yang diasumsikan tersedia.

## Pemeriksaan

```bash
npm run check
npm run build
```

GitHub Actions menjalankan check/build pada Node.js 20 dan 22 serta browser smoke test. Periksa tab Actions untuk hasil terbaru. Untuk pengembangan selanjutnya, lihat `docs/RELEASE-CHECKLIST.md` dan `CONTRIBUTING.md`.

## Lisensi

MIT untuk kode di repository ini. Merek, logo, foto, dan konten pihak ketiga tetap milik pemilik masing-masing.

Dibuat oleh [Bagaas-ind](https://github.com/Bagaas-ind).
