# Blackstone Barbershop — Customer App, Barber Partner & Laporan Penjualan (TiDB Cloud + Vercel)

Aplikasi web operasional **Blackstone Barbershop** dengan tampilan, palet warna (`#0F0F12`, `#1A1A1F`, `#22222A`, `#E5A93C`), dan alur peran yang mengikuti desain Flutter proyek utama: dimulai dari **Login** (`Pelanggan` vs `Mitra Barber`), dilanjutkan tampilan **Sidebar Responsif (Desktop)** / **Bottom Bar (Mobile)** yang terpisah per peran, serta terhubung secara permanen ke database cloud **TiDB Cloud (MySQL-compatible)**.

## Akun Demo Otomatis (`users` di TiDB Cloud)

Saat server/API pertama kali berjalan, tabel `users`, `bookings`, dan `barber_closed_slots` dibuat otomatis beserta akun demo bawaan:
- **Pelanggan (`user`)**: `demo.penilai@blackstone.test` / `Blackstone2026!`
- **Mitra Barber / Admin (`admin`)**: `admin@blackstone.test` / `Blackstone2026!`

## Konfigurasi Environment Variables (`.env` & Vercel)

Salin `.env.example` menjadi `.env` untuk penggunaan lokal, atau tambahkan di **Vercel → Settings → Environment Variables**:
- `DB_HOST` — Host cluster TiDB Cloud (mis. `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`)
- `DB_PORT` — `4000`
- `DB_USER` — Username SQL TiDB Cloud (mis. `<prefix>.root`)
- `DB_PASSWORD` — Password user SQL TiDB Cloud
- `DB_NAME` — Nama database (mis. `blackstone_barbershop`)
- `AUTH_SECRET` — Kunci acak panjang untuk token autentikasi

## Perintah Lokal & Build

```bash
npm install
npm run migrate   # uji koneksi SSL TiDB Cloud & auto-init tabel + akun demo
npm run dev       # jalankan frontend + Vercel API lokal di http://127.0.0.1:3000
npm run build     # verifikasi seluruh file JS dan konfigurasi vercel.json
```
