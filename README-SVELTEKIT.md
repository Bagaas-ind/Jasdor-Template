# JasDor SvelteKit rebuild

Rebuild pada branch feat/sveltekit-fullstack-rebuild. Branch main tetap menjadi versi React sebelumnya.

## Jalankan lokal
```bash
npm install
npm run dev
```
Buka http://localhost:5173

## Supabase
Salin .env.example menjadi .env dan isi PUBLIC_SUPABASE_URL serta PUBLIC_SUPABASE_ANON_KEY. Jalankan SQL di supabase/migrations/0001_initial_schema.sql.

Jika Supabase belum dikonfigurasi, aplikasi menggunakan data demonstrasi. Outlet, harga, dan gambar demo bukan data resmi atau real-time. Foto ilustrasi perlu diganti dengan aset yang memiliki izin sebelum produksi.

## Status
- [x] Fondasi SvelteKit + TypeScript
- [x] UI pelanggan responsif: layanan, brand, outlet, katalog
- [x] Filter wilayah dan pencarian outlet
- [x] Keranjang dan pembentukan pesan WhatsApp
- [x] Loader data publik Supabase dengan fallback demo
- [x] Halaman awal panel admin
- [ ] Supabase Auth admin
- [ ] CRUD outlet, produk, harga, pesanan dan upload Storage
- [ ] Penyimpanan order melalui server-side action
- [ ] Test otomatis dan deployment production
