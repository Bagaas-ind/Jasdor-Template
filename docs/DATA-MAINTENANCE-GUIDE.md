# Panduan Pemeliharaan Data Outlet dan Katalog

Dokumen ini menjelaskan cara menjaga data outlet dan menu JasDor tetap konsisten. Panduan berlaku untuk dataset demo maupun data operasional yang dikelola melalui dashboard admin.

## Prinsip data

1. **Jangan menganggap data demo sebagai data resmi.** Nama brand, harga, foto, jam operasional, dan ketersediaan harus diverifikasi sebelum dipublikasikan untuk transaksi.
2. **Satu outlet adalah satu titik layanan.** Simpan alamat, koordinat, jam operasional, dan nomor WhatsApp sesuai lokasi outlet tersebut.
3. **Harga dan ketersediaan perlu diperiksa per outlet.** Harga dari outlet lain atau sumber lama tidak boleh otomatis dianggap berlaku.
4. **Jangan mengklaim sinkronisasi otomatis.** Template ini belum terhubung ke API supplier resmi; perubahan katalog dilakukan melalui admin sampai integrasi resmi tersedia.
5. **Simpan sumber dan waktu verifikasi.** Catat dari mana informasi diperoleh dan kapan terakhir dikonfirmasi.

## Checklist sebelum menambahkan outlet

- [ ] Nama outlet dan brand sudah diperiksa.
- [ ] Alamat lengkap dan patokan lokasi sudah benar.
- [ ] Koordinat peta mengarah ke outlet yang tepat, bukan titik pusat kota.
- [ ] Jam buka dan tutup dikonfirmasi, termasuk aturan hari libur bila tersedia.
- [ ] Nomor WhatsApp merupakan nomor yang memang menerima pesanan outlet tersebut.
- [ ] Metode layanan (pickup/delivery) sudah dikonfirmasi.
- [ ] Foto memiliki izin penggunaan dan sesuai dengan outlet.
- [ ] Status verifikasi hanya diaktifkan setelah pemeriksaan selesai.

## Checklist sebelum menambahkan atau mengubah menu

- [ ] Nama produk dan brand sesuai katalog yang berlaku.
- [ ] Harga dikonfirmasi ke outlet yang bersangkutan.
- [ ] Varian, ukuran, topping, dan opsi tambahan ditulis jelas.
- [ ] Ketersediaan produk dikonfirmasi.
- [ ] Foto produk memiliki izin penggunaan dan tidak menyesatkan.
- [ ] Produk yang tidak lagi dijual dinonaktifkan, bukan dibiarkan seolah masih tersedia.

## Alur pembaruan data yang disarankan

1. Kumpulkan informasi dari sumber yang dapat dipertanggungjawabkan, idealnya konfirmasi langsung ke outlet.
2. Catat tanggal verifikasi dan identitas petugas yang melakukan pemeriksaan pada catatan operasional tim.
3. Bandingkan data baru dengan data yang sudah ada untuk menghindari duplikasi outlet atau produk.
4. Perbarui data melalui dashboard admin.
5. Periksa kembali halaman pelanggan: outlet, katalog, harga, foto, dan nomor WhatsApp.
6. Lakukan uji checkout menggunakan data uji sebelum membuka perubahan untuk pelanggan.
7. Jadwalkan verifikasi ulang secara berkala dan ketika ada laporan harga atau informasi yang tidak sesuai.

## Format lembar kerja untuk pengumpulan data

Gunakan kolom berikut saat mengumpulkan data di spreadsheet sebelum memasukkannya ke dashboard:

### Outlet

| Kolom | Keterangan |
| --- | --- |
| brand | Identitas brand pada katalog |
| outlet_name | Nama lokasi outlet |
| address | Alamat lengkap |
| latitude | Koordinat lintang dalam desimal |
| longitude | Koordinat bujur dalam desimal |
| opening_time | Jam buka lokal |
| closing_time | Jam tutup lokal |
| whatsapp_number | Nomor tujuan pesanan format internasional, tanpa tanda plus |
| service_modes | Pickup, delivery, atau keduanya |
| source | Sumber konfirmasi data |
| verified_at | Tanggal verifikasi (YYYY-MM-DD) |
| verification_status | pending atau verified |

### Produk

| Kolom | Keterangan |
| --- | --- |
| brand | Brand pemilik katalog |
| product_name | Nama produk |
| category | Kategori produk |
| description | Deskripsi singkat |
| price_idr | Harga dalam rupiah, bilangan bulat |
| variants | Ukuran atau varian yang tersedia |
| availability | available atau unavailable |
| image_source | Sumber dan izin penggunaan foto |
| source | Sumber konfirmasi harga/katalog |
| verified_at | Tanggal verifikasi (YYYY-MM-DD) |

Kolom di atas adalah format kerja untuk pengumpulan dan pemeriksaan, bukan perintah SQL atau jaminan bahwa semua kolom tersedia sebagai field database.

## Pemeriksaan setelah perubahan

- Buka aplikasi dalam mode pelanggan dan pilih outlet yang diperbarui.
- Pastikan hanya katalog yang sesuai dengan outlet terpilih yang ditampilkan.
- Periksa nama, varian, dan harga produk.
- Uji keranjang dengan beberapa produk dan, bila didukung, lintas brand.
- Pastikan ringkasan checkout menghitung total dengan benar.
- Untuk checkout operasional, pastikan nomor WhatsApp tujuan benar dan lakukan transaksi uji yang disepakati.
- Periksa dashboard admin untuk memastikan perubahan tersimpan.

## Penanganan data yang keliru

Jika ditemukan harga, nomor WhatsApp, lokasi, atau menu yang tidak sesuai:

1. Nonaktifkan sementara outlet atau produk yang terdampak bila berisiko menimbulkan pesanan salah.
2. Verifikasi ulang informasi dengan sumber yang benar.
3. Koreksi data melalui admin.
4. Uji ulang tampilan pelanggan dan alur checkout.
5. Catat masalah dan tanggal koreksi agar dapat ditelusuri.

## Batasan dan keamanan

- Jangan memasukkan kredensial, service-role key, token, atau data pribadi pelanggan ke spreadsheet publik maupun issue GitHub.
- Jangan mengunggah daftar nomor pelanggan atau riwayat pesanan sebagai dataset contoh.
- Gunakan data sintetis untuk pengujian dan dokumentasi.
- Jangan mengambil logo, foto, atau materi brand tanpa izin penggunaan yang sesuai.
- Jika suatu saat API supplier resmi tersedia, integrasi harus mengikuti dokumentasi dan izin akses dari penyedia; jangan melakukan scraping atau mengasumsikan endpoint privat sebagai API publik.
