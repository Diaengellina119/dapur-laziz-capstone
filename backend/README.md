# Dapur Ladziz - Frontend Aplikasi Kasir & Rekap Keuangan UMKM

Aplikasi antarmuka web (Frontend) responsif untuk UMKM **Ayam Geprek dan Celup Dapur Laziz** (Pemilik: Ibu Titin Sofia, PIC: Abdulloh Zakiy).  
Proyek ini dikembangkan oleh **Dia Engellina Putri (Frontend Developer - FS284B6X0445)** dari **Tim Capstone A26-CS240 (Asah 2026)** berdasarkan kesepakatan bersama:
- `[A26-CS240] Dokumen Kesepakatan Minggu 1 - Acuan Fitur, Rumus & UI.docx`
- `[Asah 2026] Project Plan - A26-CS240.pdf`
- Desain Mockup Figma: `https://www.figma.com/design/5LVCGInOHoQQMAGQnMJLwu/Mockup-Dapur-Laziz`

---

## 🚀 Pilihan Cara Menjalankan Aplikasi

Aplikasi ini disediakan dalam **2 mode** yang siap digunakan:

### Cara 1: Standalone Langsung (Tanpa Build / Tanpa Install)
Cukup buka file `standalone.html` langsung di peramban web (Google Chrome / Edge) atau jalankan ekstensi **Live Server**.  
Semua aset telah dipisahkan rapi:
* 🖼️ Gambar di `assets/images/` (logo, background watermark, foto menu, avatar profil)
* 🔘 Icon & Tombol di `assets/icons/` (bill, trash, plus/minus, filter, hamburger, calendar)
sehingga aplikasi dapat berjalan offline dengan cepat dan interaktif.

### Cara 2: Vite + React (Standar Proyek Capstone)
1. Buka terminal di folder `c:\Users\ASUS\Downloads\Dapur Ladziz`
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembang lokal:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` pada peramban web.

---

## 🎨 Pemetaan Layar UI Mockup Figma ke Kode

| Halaman / Fitur | Node ID Figma | Implementasi Kode | Keterangan & Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| **Login Pengguna** | `185:7291` & `216:489` | `src/pages/Login.jsx` / `index.html#page-login` | Form login dengan logo Dapur Laziz, toggle show/hide password, autentikasi terproteksi, modal login gagal/berhasil. |
| **Kasir (POS)** | `109:210` | `src/pages/Cashier.jsx` / `index.html#view-kasir` | Katalog menu, filter kategori, drawer pesanan, subtotal otomatis, promo & diskon, bill `#0001`. |
| **Modal Pembayaran** | `109:210` & `155:489` | `PaymentModal` | Metode **Tunai** (hitung kembalian otomatis & tolak jika uang kurang) & **QRIS** (tampilan kode QRIS statis & konfirmasi manual). |
| **Rekap Penjualan** | `2311:1475` ("Penjualan") | `src/pages/Rekapan.jsx` / `index.html#view-rekapan` | 3 Kartu Metrik (Total Omzet, Total Transaksi, Estimasi Laba), Stok Tersisa (<20), Metode Pembayaran, Menu Terlaris. |
| **Riwayat Transaksi** | `2329:1734` ("Riwayat Penjuala") | `src/pages/Riwayat.jsx` / `index.html#view-riwayat` | Tabel log transaksi penjualan lengkap, filter pencarian, status selesai, unduh CSV, pagination. |
| **Pengeluaran Usaha** | `2334:4630` ("Pengaturan") | `src/pages/Pengeluaran.jsx` / `index.html#view-pengeluaran` | Form catat biaya usaha (4 kategori baku), tabel log pengeluaran, ringkasan total biaya. |
| **Rekomendasi Bundling AI** | `2332:4246` ("Rekomendasi AI") | `src/pages/AIAnalytics.jsx` / `index.html#view-ai-analytics` | Filter periode & ukuran paket, kartu bundling dengan badge mahkota (`bxs:crown`), tombol *Terapkan ke Kasir*, serta **Fallback UI** jika AI offline. |
| **Akun & Pengaturan Kedai** | `2329:995` | `src/pages/Pengaturan.jsx` / `index.html#view-pengaturan` | Informasi profil UMKM Dapur Laziz (Ibu Titin Sofia & Abdulloh Zakiy), konfigurasi endpoint Backend `/api/v1/`. |

---

## 📐 Rumus Baku Perhitungan Sesuai Dokumen Kesepakatan

Semua formula matematika diimplementasikan secara baku:
1. **Subtotal per Item** = `Harga Jual Menu × Jumlah Pesanan`
2. **Total Transaksi** = `Sum(Seluruh Subtotal Item dalam Satu Pesanan) - Diskon`
3. **Kembalian Tunai** = `Uang Diterima dari Pembeli − Total Transaksi` *(Sistem menolak transaksi jika Uang Diterima < Total Transaksi)*
4. **Total Omzet** = `Sum(Seluruh Total Transaksi pada Periode Terpilih)`
5. **Total Biaya Tercatat** = `Sum(Seluruh Nominal Pengeluaran Usaha pada Periode Terpilih)`
6. **Estimasi Laba Sederhana** = `Total Omzet − Total Biaya Tercatat`

---

## 🔌 Kontrak Integrasi API (`/api/v1/`)

Arsitektur sistem yang disepakati:
```
[ Frontend (React/Vite) ] <---> [ Backend (Express API) ] <---> [ Service AI (FastAPI/Gemini) ]
```

| Fitur | Method | Endpoint | Request Body / Query | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| **Login** | `POST` | `/api/v1/auth/login` | `{ username, password }` | Mengembalikan JWT token & profil pengguna |
| **Daftar Menu** | `GET` | `/api/v1/menus` | - | Mengambil seluruh katalog makanan & minuman |
| **Simpan Transaksi** | `POST` | `/api/v1/transactions` | `{ tanggal, items, total_bayar, metode_bayar, uang_diterima }` | Menyimpan transaksi baru & menghitung kembalian |
| **Simpan Pengeluaran**| `POST` | `/api/v1/expenses` | `{ tanggal, kategori, keterangan, nominal }` | Mencatat biaya operasional kedai |
| **Rekap Keuangan** | `GET` | `/api/v1/reports/summary`| `?type=hari&start_date=...&end_date=...` | Mengambil total omzet, biaya, dan estimasi laba |
| **Saran Bundling AI** | `GET` | `/api/v1/recommendations/bundling` | `?period=30` | Rekomendasi kombinasi menu beserta narasi alasan |

File `src/services/api.js` sudah dilengkapi **Mock Fallback otomatis**: saat backend Express Stevan belum aktif, frontend tetap berfungsi 100% menggunakan mock data. Saat backend aktif, tinggal arahkan `VITE_API_URL` ke server Express.

---

## 👥 Tim Capstone A26-CS240
- **Dia Engellina Putri** - Full-Stack (Frontend Developer)
- **Stevan Agustin Purba** - Full-Stack (Backend Developer)
- **Tata Ivanka** - Data Science
- **Fatur Rachman Putra Nanta Efendi** - Data Science
- **Abdur Rahman Jibrin** - AI Engineer
- **Achmad Amirul Mu’minin** - AI Engineer
