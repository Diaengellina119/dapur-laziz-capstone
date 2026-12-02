# Identifikasi masalah — Tata Ivanka
Tim A26-CS240 · dokumen Minggu 1, diperbarui 2 Desember 2026.

## Masalah dan konteks
Project Plan menetapkan fokus pencatatan penjualan dan biaya usaha untuk memantau omzet serta estimasi laba sederhana pada UMKM Dapur Ladziz. Pencatatan manual dan rekap yang belum terintegrasi menyulitkan penelusuran pemasukan serta pengeluaran. Temuan ini bersumber dari dokumen proyek, bukan survei baru yang dilakukan pada saat audit.

Pemilik membutuhkan pencatatan transaksi yang konsisten, catatan biaya dengan tanggal dan kategori, serta ringkasan berdasarkan periode. Dataset yang tersedia membantu menyusun struktur tersebut dan menyediakan dasar analisis menu terlaris. Untuk kombinasi menu, diperlukan satu ID yang menghubungkan seluruh item dalam pesanan yang sama.

## Bukti data dan kesenjangan
Workbook awal lima sheet memuat 16 menu master, 104 baris rekap penjualan aktual, 540 baris alokasi pesanan dummy, dan 71 catatan pengeluaran. Rekap aktual mencakup 13 menu, 652 unit dan omzet Rp5.490.000 pada delapan tanggal 14–23 November 2026. Pengeluaran tercatat berjumlah Rp3.144.890. Dokumen lama yang menyebut pengeluaran belum tersedia sudah tidak menggambarkan kondisi sekarang.

Rekap aktual tidak memiliki bukti pembagian item per pesanan. Sebanyak 257 ID pada tabel alokasi lama merupakan dummy. Data tersebut tidak dapat digunakan untuk membuktikan pola pembelian bersama pelanggan. Dataset baru menyediakan 11.112 pesanan sintetis untuk eksperimen teknis, tanpa menambah bukti transaksi aktual.

## Tujuan dan ruang lingkup
1. Menyediakan data yang dapat ditelusuri untuk menu terlaris dan omzet.
2. Menyediakan data transaksi sintetis berlabel untuk pengujian bundling.
3. Memungkinkan rekap omzet dikurangi pengeluaran tercatat pada periode yang sama.

Ukuran keberhasilan pekerjaan Tata adalah tersedianya dataset, kolom dan hubungan ID yang konsisten, CSV tanpa nilai wajib kosong atau duplikat kunci, dokumentasi pengolahan, serta hasil validasi. Keberhasilan bisnis setelah penggunaan aplikasi belum diukur. Estimasi laba sederhana bukan laporan laba bersih akuntansi; HPP dan stok menyeluruh tidak dihitung dalam paket ini.

## Sumber
- [Project Plan A26-CS240](../../docs/project_plan.pdf), halaman PDF 6, 11–12 dan 15–16.
- [Workbook awal](../input/Dataset_Awal_Berlabel_Final_Fix.xlsx), lima sheet sumber.
- Dokumen identifikasi masalah Tata tanggal 24 November 2026 yang disediakan dalam percakapan; diperbarui dengan dataset terbaru.
