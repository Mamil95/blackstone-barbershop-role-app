# Blackstone Barbershop — Sistem Reservasi, Home Service & Manajemen Operasional

Aplikasi web komersial **Blackstone Barbershop (Cabang Potrobangsan, Magelang Utara)** dengan tampilan responsif (desktop & mobile) yang terhubung ke database cloud **TiDB Cloud (MySQL-compatible)** dan **Vercel Serverless Functions**.

## Fitur Utama

- **Portal Pelanggan**:
  - Registrasi & masuk akun dengan autentikasi terenkripsi (`scrypt` + token HMAC-SHA256) serta persetujuan Kebijakan Privasi (UU PDP) & Syarat Ketentuan.
  - Katalog layanan barbershop tarif mahasiswa Magelang (`Potong Rambut Reguler` On-Site Rp 35.000 / Home Service Rp 50.000) dengan pencarian, filter kategori, dan pemilihan kapster (`Bima Pratama`, `Dimas Saputra`, `Raka Wijaya`).
  - **Reservasi In-Store & Home Service**: pengecekan slot jam real-time, biaya kunjungan Home Service Rp 15.000 (bebas biaya layanan tambahan), pembayaran (`QRIS`, `Transfer VA`, `E-Wallet`, `Tunai`, `COD`), bukti transaksi printable, dan fitur pesan ulang.
  - **Konsultan Gaya AI**: analisis 6 karakter bentuk wajah (`Oval`, `Square`, `Round`, `Diamond`, `Heart`, `Oblong`) dengan rekomendasi gaya yang tersinkron langsung ke harga layanan terbaru.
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
- `DB_NAME` — Nama database (`blackstone_db`)
- `AUTH_SECRET` — Kunci acak panjang untuk menandatangani token sesi autentikasi

## Perintah Lokal & Build

```bash
npm install
npm run migrate   # inisialisasi skema tabel & verifikasi koneksi SSL TiDB Cloud
npm run dev       # jalankan aplikasi & API lokal di http://127.0.0.1:3000
npm run build     # verifikasi seluruh file JS dan konfigurasi vercel.json
```
