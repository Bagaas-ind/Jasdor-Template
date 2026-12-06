# Release Checklist

Gunakan daftar ini sebelum deploy atau menjalankan instance JasDor untuk transaksi sungguhan.

## Demo dan pengalaman pengguna
- [x] UI responsif dan tema terang/gelap.
- [x] Alur outlet terlebih dahulu, lalu katalog tiga brand.
- [x] Keranjang lintas brand dan form identitas pemesan.
- [x] Mode demo dapat dijalankan tanpa Supabase; checkout dinonaktifkan dengan sengaja.
- [ ] Uji tampilan dan interaksi pada perangkat Android/iOS dan desktop nyata.
- [ ] Verifikasi semua gambar, teks, dan tata letak pada koneksi lambat.

## Repository dan build
- [x] SvelteKit + TypeScript; README mengikuti stack aktif.
- [x] CI menjalankan pemeriksaan kode dan build.
- [x] File environment contoh tersedia; secret tidak boleh masuk repository.
- [ ] Jalankan clean install, test, dan build pada mesin lokal sebelum rilis.
- [ ] Audit lisensi semua foto, logo, dan aset pihak ketiga.

## Supabase dan keamanan
- [ ] Project Supabase dibuat dan empat migration dijalankan berurutan.
- [ ] `PUBLIC_SUPABASE_URL` dan `PUBLIC_SUPABASE_ANON_KEY` diatur.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` hanya diatur sebagai server secret.
- [ ] Akun admin dibuat melalui Supabase Auth dan UUID dimasukkan ke `admin_users`.
- [ ] RLS diuji dengan anon, authenticated non-admin, admin, dan service_role.
- [ ] Upload Storage diuji untuk admin dan non-admin.
- [ ] Kebijakan privasi, retensi data pelanggan, syarat layanan, dan refund tersedia.

## Data katalog dan outlet
- [ ] Brand, outlet, dan produk aktif sudah diverifikasi.
- [ ] Nomor WhatsApp per outlet sudah diuji.
- [ ] Alamat, kota, kecamatan, koordinat, jam buka, dan status outlet diperiksa.
- [ ] Foto outlet dan gambar produk memiliki izin penggunaan.
- [ ] Harga, ketersediaan, varian, dan sumber harga diverifikasi.
- [ ] Ketersediaan menu dan harga khusus setiap outlet dipastikan; fitur override harga/stok per outlet belum tersedia.

## Alur pesanan
- [x] Server-side checkout menghitung harga dari database.
- [x] Penyimpanan order dan item dilakukan dalam satu transaksi database.
- [x] Keranjang frontend dapat berisi produk dari tiga brand.
- [ ] Uji checkout lintas brand pada Supabase staging setelah migration 0004.
- [ ] Uji order pickup dan delivery pada project staging.
- [ ] Uji produk tidak tersedia, outlet nonaktif, keranjang kosong, jumlah tidak valid, dan nomor WhatsApp belum dikonfigurasi.
- [ ] Uji isi pesan dan tujuan WhatsApp pada perangkat nyata.
- [ ] Tentukan ongkir dan service fee bila bisnis menggunakannya.

## Batas fitur saat ini
- Tidak ada API supplier resmi, direktori outlet nasional live, sinkronisasi stok/harga otomatis, jadwal bioskop live, atau payment gateway.
- Data fallback lokal adalah ilustrasi/kurasi dan bukan daftar outlet nasional terverifikasi.
- GPS hanya akurat untuk outlet yang memiliki koordinat benar.
- Foto demo bukan foto resmi outlet.
- Harga dan stok demo bukan penawaran transaksi yang dijamin.
