# Blackstone Barbershop — Sistem Reservasi, Home Service & Manajemen Operasional

Aplikasi web komersial **Blackstone Barbershop** dengan tampilan responsif (desktop & mobile) yang terhubung ke database cloud **TiDB Cloud (MySQL-compatible)** dan **Vercel Serverless Functions**.

## Fitur Utama

- **Portal Pelanggan**:
  - Registrasi & masuk akun dengan autentikasi terenkripsi (`scrypt` + token HMAC-SHA256).
  - Katalog layanan barbershop dengan pencarian, filter kategori, durasi, dan pemilihan kapster.
  - **Reservasi In-Store & Home Service**: pengecekan slot jam real-time, kalkulasi biaya transparan, pembayaran (`QRIS`, `Transfer VA`, `E-Wallet`, `Tunai`, `COD`), bukti transaksi printable, dan fitur pesan ulang (`Pesan Lagi`).
  - **Konsultan Gaya AI**: analisis proporsi wajah lokal dengan rekomendasi gaya rambut yang langsung terhubung ke reservasi.
- **Portal Mitra Kapster & Manajemen**:
  - **Dasbor Operasional**: status ketersediaan kapster, ringkasan omzet, dan antrean pesanan aktif.
  - **Pengaturan Jadwal**: buka/tutup slot waktu kapster secara real-time.
  - **Antrean & Kasir Walk-In (POS)**: pencatatan transaksi di tempat dan pembaruan progres pesanan.
  - **Laporan Keuangan & Penjualan**: KPI pendapatan, filter periode & metode bayar, grafik omzet harian, buku besar transaksi, ekspor **CSV (Excel)**, dan cetak laporan **PDF**.

## Konfigurasi Environment Variables (`.env` & Vercel)

Salin `.env.example` menjadi `.env` untuk penggunaan lokal, atau isi di **Vercel → Settings → Environment Variables**:

- `DB_HOST` — Host cluster TiDB Cloud
- `DB_PORT` — `4000`
- `DB_USER` — Username SQL TiDB Cloud
- `DB_PASSWORD` — Password SQL TiDB Cloud
- `DB_NAME` — Nama database (mis. `blackstone_db`)
- `AUTH_SECRET` — Kunci acak panjang untuk menandatangani token sesi autentikasi

## Perintah Lokal & Build

```bash
npm install
npm run migrate   # inisialisasi skema tabel & verifikasi koneksi SSL TiDB Cloud
npm run dev       # jalankan aplikasi & API lokal di http://127.0.0.1:3000
npm run build     # verifikasi seluruh file JS dan konfigurasi vercel.json
```
