# Release Checklist

Gunakan daftar ini sebelum deploy atau merilis instance bisnis yang sudah dikustomisasi.

## Repository
- [x] SvelteKit + TypeScript; README mengikuti stack yang aktif.
- [x] CI menjalankan `npm run check` dan `npm run build` pada Node.js 20 dan 22.
- [ ] Uji clean install dan build pada mesin lokal sebelum rilis.
- [x] File environment contoh tersedia; tidak ada secret yang boleh masuk repository.
- [ ] Audit lisensi semua foto, logo, dan aset brand pihak ketiga.

## Supabase dan keamanan
- [ ] Project Supabase dibuat dan kedua migration dijalankan berurutan.
- [ ] `PUBLIC_SUPABASE_URL` dan `PUBLIC_SUPABASE_ANON_KEY` diatur.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` hanya diatur pada server/hosting secret.
- [ ] Akun admin dibuat melalui Supabase Auth dan UUID dimasukkan ke `admin_users`.
- [ ] RLS diuji dengan anon, authenticated non-admin, admin, dan service_role.
- [ ] Kebijakan privasi, retensi data pelanggan, syarat layanan, dan refund tersedia.

## Data katalog
- [ ] Brand dan outlet aktif sudah diverifikasi.
- [ ] Nomor WhatsApp per outlet sudah diuji; fallback global hanya digunakan bila memang sesuai.
- [ ] Alamat, kota, kecamatan, koordinat, jam buka, dan status verifikasi sudah diperiksa.
- [ ] Foto outlet dan gambar produk memiliki izin penggunaan dan alt text.
- [ ] Harga, ketersediaan, varian, dan sumber harga sudah diverifikasi.

## Alur pesanan
- [x] Server-side RPC menghitung harga dari database dan memeriksa outlet/brand/menu.
- [x] Penyimpanan order dan item dilakukan dalam satu transaksi database.
- [ ] Uji order pickup dan delivery pada project staging.
- [ ] Uji order dengan produk tidak tersedia, outlet nonaktif, keranjang kosong, jumlah tidak valid, dan nomor WhatsApp belum dikonfigurasi.
- [ ] Uji isi pesan dan tujuan WhatsApp pada perangkat nyata.
- [ ] Tambahkan proses admin untuk konfirmasi, pembatalan, dan perubahan status pesanan.
- [ ] Tentukan ongkir dan service fee bila bisnis menggunakannya.

## Batas fitur saat ini
- Dashboard admin saat ini mendukung login dan penambahan outlet/menu; edit/hapus, upload Storage, serta manajemen pesanan belum tersedia.
- Tidak ada API supplier, direktori outlet nasional live, sinkronisasi stok/harga otomatis, atau payment gateway.
- Data fallback lokal adalah ilustrasi. Saat Supabase dikonfigurasi tetapi gagal dibaca, data contoh tidak ditampilkan.
