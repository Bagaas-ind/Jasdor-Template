# JasDor Full-Stack Rebuild

## Tujuan

Membangun JasDor sebagai starter kit pemesanan multi-brand dan multi-outlet yang jelas dipakai pelanggan dan dapat dikelola admin. Rebuild dikerjakan pada branch terpisah agar aplikasi React yang ada tetap aman.

## Stack yang disepakati

- SvelteKit + TypeScript untuk UI, routing, server load dan server actions.
- Supabase PostgreSQL untuk data bisnis.
- Supabase Auth untuk akun admin.
- Supabase Storage untuk foto outlet, produk, banner, dan aset.
- Tailwind CSS untuk design system.
- Deploy ke Vercel setelah environment dan migrasi database disiapkan.

## Prinsip UI/UX

Referensi visual: screenshot JasDor yang dikirim pengguna dan pola alur situs pembandingnya. Implementasi harus mengambil pola pengalaman, bukan menyalin aset atau identitas situs lain.

1. Mobile-first, layout lebar terkontrol, navigasi bawah pada layar kecil.
2. Header navy dengan logo, tombol tema, dan aksi pilih outlet.
3. Hero biru yang ringkas, headline terbaca, CTA langsung ke pemilihan layanan.
4. Dua layanan utama: Minuman/Makanan dan Tiket Bioskop.
5. Alur pemesanan dibuat eksplisit dengan penanda langkah: pilih brand → pilih outlet → pilih menu → keranjang → checkout.
6. Kartu brand memakai logo/identitas yang benar, bukan logo placeholder yang sama.
7. Outlet ditampilkan sebagai kartu visual: foto tempat, nama, alamat, wilayah, jam, status data, jarak jika GPS tersedia, tombol detail dan pilih outlet.
8. Peta menjadi pelengkap; jangan menggantikan foto outlet atau menjadi satu-satunya visual.
9. Katalog menampilkan foto produk cup, harga, deskripsi, label populer, varian dan add-on.
10. Keranjang dan checkout memperlihatkan outlet terpilih, rincian harga, metode pickup/delivery, catatan, serta tujuan WhatsApp.
11. Tema terang dan gelap harus menjaga kontras dan keterbacaan.
12. Loading, empty state, error state, skeleton, dan image fallback wajib dirancang.
13. Hindari data palsu yang diberi label seolah-olah real-time atau terverifikasi.

## Area aplikasi

### Pelanggan
- Beranda dan pemilihan layanan.
- Daftar brand.
- Pencarian/filter wilayah dan outlet terdekat.
- Detail outlet.
- Katalog, kategori, pencarian, varian, add-on.
- Keranjang yang tersimpan lokal.
- Checkout dan pembentukan pesan WhatsApp.
- Halaman panduan dan status informasi pesanan.

### Admin
- Login admin.
- Dashboard ringkasan.
- CRUD brand dan kategori.
- CRUD outlet, koordinat, jam operasional, status, foto dan galeri.
- CRUD produk, harga, deskripsi, varian, add-on, foto, ketersediaan.
- Pengelolaan pesanan dan perubahan status internal.
- Pengaturan nomor WhatsApp dan konfigurasi toko.
- Upload dan pengelolaan media melalui Supabase Storage.

## Data dan integritas

- Outlet, harga, foto, dan ketersediaan disimpan di database, bukan hard-coded di komponen.
- Data contoh wajib diberi penanda demo / perlu verifikasi.
- Jangan mengklaim cakupan outlet nasional sebelum data setiap lokasi dikurasi dan diperiksa.
- Tidak ada integrasi API supplier tanpa akses resmi.
- WhatsApp adalah kanal konfirmasi manual, bukan bukti pembayaran atau order otomatis ke aplikasi brand.
- Tidak ada payment gateway pada tahap awal.
- Kredensial service role hanya boleh dipakai di server dan tidak boleh memakai prefix publik.

## Urutan implementasi

1. Fondasi SvelteKit dan design system.
2. Schema Supabase, RLS, seed data contoh, dan storage buckets.
3. Halaman pelanggan dan alur order.
4. Auth dan dashboard admin.
5. Upload gambar dan pengelolaan data.
6. Test unit, integrasi, browser, aksesibilitas, dan build.
7. Dokumentasi setup lokal, Supabase, admin pertama, dan deployment.

## Batasan awal

Akses Supabase milik pemilik repository, project URL, anon key, dan keputusan kredensial admin belum diberikan. Karena itu migrasi schema dapat disiapkan di repository, tetapi koneksi database, akun admin, upload nyata, dan deployment memerlukan konfigurasi project oleh pemilik.
