# Blackstone Barbershop — Customer App, Barber Partner & Laporan Penjualan

Aplikasi web operasional **Blackstone Barbershop** dengan tampilan, palet warna (`#0F0F12`, `#1A1A1F`, `#22222A`, `#E5A93C`), dan alur login/peran yang mengikuti desain Flutter proyek utama: dimulai dari **Login** (`Pelanggan` vs `Mitra Barber`), dilanjutkan tampilan **Sidebar Responsif (Desktop)** / **Bottom Bar (Mobile)** yang terpisah per peran.

## Alur & Fitur

### 1. Halaman Login & Registrasi
- Memilih peran **Pelanggan** atau **Mitra Barber**.
- Tombol bantu **Isi otomatis akun demo** (`Pelanggan: +628123456789`, `Mitra Barber: +628119876543`, kata sandi `Blackstone123`), serta pendaftaran akun pelanggan baru.

### 2. Customer App (4 Menu: `Home`, `Booking`, `AI Scan`, `Profile`)
- **Home**: info cabang Sudirman Tower, katalog layanan dengan filter kategori, serta pilihan barber.
- **Booking & Checkout**: pilih mode `In-Store` atau `Home Service` (+Rp 25.000), pilih layanan, barber, tanggal & slot jam yang tersedia, lalu bayar (`QRIS`, `Transfer VA`, `E-Wallet`, `Tunai`, `COD`) dan terima e-receipt.
- **AI Scan**: unggah foto lokal atau pilih bentuk wajah (`OVAL`, `SQUARE`, `ROUND`, `DIAMOND`) untuk rekomendasi gaya rambut dan penerapan langsung ke Booking.
- **Profile**: riwayat & status pesanan milik pelanggan yang sedang login (terpisah dari data operasional toko/barber).

### 3. Barber Partner & Laporan Penjualan (5 Menu: `Dash`, `Jadwal`, `Job`, `Dompet & Laporan`, `Profil`)
- **Dash**: status Online/Offline barber, ringkasan total pendapatan selesai, total job selesai, dan daftar pesanan aktif.
- **Jadwal**: buka/tutup slot jam barber per tanggal.
- **Job & Kasir Walk-In (POS)**: progres status pesanan pelanggan (`Konfirmasi Bayar` -> `Berangkat / Siap` -> `Tiba / Mulai Cut` -> `Selesaikan Order`) serta form catat transaksi walk-in langsung di toko.
- **Dompet & Laporan Penjualan**:
  - 4 KPI Ringkasan (Total Omzet Selesai, Pendapatan Bersih Barber & Toko, Volume Transaksi, Rata-Rata Nilai Order).
  - Filter rentang tanggal cepat/custom, metode pembayaran, tipe layanan, barber, serta pencarian nama/kode.
  - Grafik SVG Tren Omzet Harian & komposisi layanan/pembayaran.
  - Buku Besar Transaksi Penjualan + **Export CSV (Excel)** & **Cetak / Simpan PDF** (`@media print`).
- **Profil**: info akun barber, Reset Data Demo Awal, dan tombol Keluar.

## Menjalankan & Deploy

Cukup sajikan folder ini sebagai static site (`vercel.json` sudah siap untuk deployment gratis 24/7 di Vercel).
