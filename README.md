# JasDor Template — Starter Kit Website Jasa Order Indonesia

[![CI](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/ci.yml/badge.svg)](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/ci.yml) [![Browser Smoke](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/browser-smoke.yml/badge.svg)](https://github.com/Bagaas-ind/Jasdor-Template/actions/workflows/browser-smoke.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

JasDor adalah **starter kit open-source website jasa order** untuk membangun katalog multi-brand dan multi-outlet, pencarian outlet, keranjang, checkout WhatsApp, serta dashboard pengelolaan.

> **Status:** aplikasi SvelteKit + Supabase siap dikonfigurasi. Dataset demo saat ini memuat **99 item katalog kurasi** (Kopi Kenangan 30, Fore Coffee 50, TOMORO Coffee 19) dan **39 contoh outlet** (Kopi Kenangan 18, Fore Coffee 17, TOMORO Coffee 4). Setiap outlet menampilkan katalog penuh sesuai brand yang dipilih. Dataset outlet masih contoh terbatas, bukan direktori nasional; harga, ketersediaan, foto outlet, dan jam operasional wajib diverifikasi. Checkout, dashboard, dan upload media membutuhkan project Supabase milik pengguna.

## Fitur

- UI mobile-first, tema terang/gelap, brand dan outlet.
- Pencarian/filter outlet dan katalog produk.
- Keranjang dengan pickup/delivery.
- Checkout server-side: harga diverifikasi ulang, order dan item disimpan atomik, lalu diarahkan ke WhatsApp outlet.
- Dashboard admin Supabase Auth.
- CRUD outlet dan produk: tambah, edit, hapus, aktif/nonaktif, verifikasi outlet.
- Upload foto outlet/menu ke Supabase Storage (JPG/PNG/WebP, maks. 5 MB).
- Daftar pesanan masuk dan pembaruan status pesanan.
- PostgreSQL schema dan Row Level Security (RLS).

## Teknologi

Svelte 5 · SvelteKit 2 · TypeScript · Vite 6 · Supabase PostgreSQL/Auth/Storage · Supabase SSR · Lucide Svelte.

## Mulai lokal

Persyaratan: Node.js 20 atau 22 dan npm.

```bash
git clone https://github.com/Bagaas-ind/Jasdor-Template.git
cd Jasdor-Template
npm install
cp .env.example .env
npm run dev
```

Buka http://localhost:5173. Di Windows CMD, gunakan `copy .env.example .env`.

## Konfigurasi Supabase

1. Buat project Supabase.
2. Isi `PUBLIC_SUPABASE_URL` dan `PUBLIC_SUPABASE_ANON_KEY` di `.env`.
3. Isi `SUPABASE_SERVICE_ROLE_KEY` hanya pada environment server. Jangan gunakan prefix `PUBLIC_` atau `VITE_` untuk service-role key.
4. Isi `PUBLIC_DEFAULT_WHATSAPP_NUMBER` sebagai nomor fallback format internasional tanpa tanda plus (Indonesia diawali 62). Sebaiknya atur nomor WhatsApp pada setiap outlet.
5. Jalankan migration secara berurutan melalui Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_atomic_order_checkout.sql`
   - `supabase/migrations/0003_admin_media_storage.sql`
6. Tambahkan brand, outlet, dan produk yang telah diverifikasi. Setiap outlet perlu nomor WhatsApp tujuan yang benar.
7. Buat user melalui Supabase Auth, lalu masukkan UUID user tersebut ke `public.admin_users` menggunakan SQL Editor tepercaya.

Service-role key hanya digunakan server untuk checkout. Fungsi database checkout membatasi eksekusi ke role `service_role`, memeriksa outlet dan produk, menghitung ulang harga dari database, lalu menyimpan order dan item secara atomik. Jangan mengekspos key atau kredensial di frontend.

Migration ketiga membuat bucket publik `jasdor-media` untuk membaca gambar dan membatasi upload, update, serta delete hanya kepada admin terdaftar. Hanya unggah aset yang memang berhak digunakan.

## Alur pelanggan

1. Pilih brand.
2. Cari dan pilih outlet.
3. Pilih menu dan masukkan ke keranjang.
4. Isi nama, nomor WhatsApp, pickup/delivery, dan catatan.
5. Server memvalidasi ulang harga dan ketersediaan menu.
6. Order tersimpan dan pelanggan diarahkan ke WhatsApp outlet untuk konfirmasi manual.

Tidak ada payment gateway, integrasi supplier, atau sinkronisasi harga otomatis. Admin tetap mengonfirmasi stok, biaya pengiriman, dan instruksi pembayaran.

## Dashboard admin

Buka `/admin` dan login menggunakan user Supabase yang terdaftar di `admin_users`. Dashboard menyediakan:
- Tambah, edit, dan hapus outlet; status aktif; status verifikasi; jam buka/tutup; nomor WhatsApp.
- Tambah, edit, dan hapus produk; harga; deskripsi; ketersediaan.
- Upload foto outlet dan produk ke Supabase Storage.
- Melihat 50 pesanan terbaru, detail item, serta memperbarui status pesanan.

Penghapusan outlet mempertahankan riwayat pesanan dengan relasi outlet menjadi null. Penghapusan produk mempertahankan snapshot nama dan harga pada item pesanan.

## Data dan gambar

Data outlet, harga, menu, dan foto harus dimasukkan serta diverifikasi oleh pengelola. Tidak ada direktori outlet nasional otomatis dan tidak ada API resmi brand yang diasumsikan tersedia. Gambar contoh bukan bukti foto resmi outlet.

## Pemeriksaan

```bash
node scripts/test-data.mjs
node scripts/test-pricing.mjs
node scripts/test-whatsapp.mjs
npm run check
npm run build
```

Dataset fallback: 99 item katalog kurasi dari tiga brand dan 39 contoh outlet. Saat brand dipilih, pelanggan melihat outlet brand tersebut; setelah outlet dipilih, katalog penuh brand itu ditampilkan untuk outlet pilihan. Data ini bukan API supplier, bukan daftar outlet nasional, dan tidak menjamin harga/stok real-time.

GitHub Actions menjalankan check/build pada Node.js 20 dan 22 serta browser smoke test. Periksa tab Actions untuk hasil terbaru. Gunakan `docs/RELEASE-CHECKLIST.md` sebelum deploy.

## Lisensi

MIT untuk kode di repository ini. Merek, logo, foto, dan konten pihak ketiga tetap milik pemilik masing-masing.

Dibuat oleh [Bagaas-ind](https://github.com/Bagaas-ind).


## Model layanan multi-brand

Pelanggan memilih outlet/titik layanan JasDor terlebih dahulu (dapat diurutkan berdasarkan GPS), lalu dapat membuka katalog Kopi Kenangan, Fore Coffee, dan TOMORO Coffee dari outlet yang sama. Outlet tidak lagi dibatasi hanya untuk produk dari satu brand. Migrasi `0004_multi_brand_outlets.sql` membuat relasi brand outlet opsional dan memperbarui validasi checkout agar produk lintas brand dapat masuk dalam pesanan yang sama.

Data bawaan tetap merupakan dataset contoh/kurasi, bukan direktori nasional yang dijamin lengkap atau sinkronisasi supplier resmi. Admin wajib memverifikasi lokasi, koordinat, nomor WhatsApp, harga, ketersediaan, serta ketentuan operasional sebelum mengaktifkan transaksi.
