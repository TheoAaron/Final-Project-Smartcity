# Ruang Pilah — Smart Waste Flow Bandung

Purwarupa frontend untuk menggambarkan pemantauan fasilitas, pencatatan material, ritase armada, dan insentif pemilahan warga.

> **Mode Simulasi — data dummy.** Semua sensor, angka, lokasi, kendaraan, nasabah, serta transaksi dalam aplikasi adalah data demonstrasi. Bukan data operasional atau data resmi DLH Kota Bandung.

## Menjalankan aplikasi

Persyaratan: Node.js 20.19+ atau 22.12+.

```bash
npm install
npm run dev
```

Pemeriksaan dan build situs statis:

```bash
npm run lint
npm run build
npm run preview
```

Build dapat dipublikasikan sebagai situs statis. Vite menggunakan `base: './'` dan aplikasi memakai `HashRouter`, sehingga rute dapat digunakan di GitHub Pages, Netlify, atau Vercel.

## Ringkasan arsitektur

- `src/config/`: ambang simulasi, data awal, serta angka dan identitas placeholder.
- `src/platform/store.ts`: store Zustand, simulasi lokal, riwayat audit, dan persistensi browser berversi.
- `src/services/dataService.ts`: satu pintu baca/tulis data untuk UI, termasuk ekspor CSV dan JSON.
- `src/App.tsx`: layar dan rute dikelompokkan berdasarkan peran; grafik dimuat terpisah saat diperlukan.
- `src/App.css`: token warna pastel, tata letak, responsivitas, mode gelap, dan gaya cetak.

Peran dalam pemilih peran header hanya simulasi, bukan autentikasi. Data disimpan lokal di browser dan dapat dihapus menggunakan **Reset data demo** pada halaman Skenario. Peta bergaya ilustrasi memakai lokasi placeholder dan tidak mengirim permintaan jaringan.

## Demo walkthrough

### Krisis TPA

1. Buka **Skenario demo** dari navigasi peran Dinas Lingkungan Hidup.
2. Pilih skenario **Krisis TPA** dan amati label skenario di dashboard.
3. Buka **Armada**, **Peringatan**, dan **Neraca massa** untuk melihat ringkasan demo.
4. Pilih **Sensor offline** atau **Lonjakan timbulan** untuk melihat perubahan pembacaan simulasi.

### Setoran warga dan verifikasi

1. Ganti peran header menjadi **Warga Bandung**, buka **Beranda saya**, dan lihat QR dummy.
2. Ganti peran menjadi **Operator TPS3R**, buka **Meja operator**.
3. Ikuti alur tiga langkah: pindai simulasi, input kategori dan berat, lalu konfirmasi.
4. Setoran muncul dengan status menunggu verifikasi. Tekan **Verifikasi**; poin baru dikreditkan setelah tindakan ini.
5. Ganti kembali ke peran warga untuk melihat saldo dan riwayat demo.

## Catatan placeholder

Lokasi, koordinat, kuota ritase, laju timbulan, bobot kategori, serta nilai poin dan contoh hadiah bukan angka faktual. Definisi final “terolah”, hak akses kader/UPTD, dan data lapangan harus dikonfirmasi sebelum prototipe digunakan di luar demonstrasi.
