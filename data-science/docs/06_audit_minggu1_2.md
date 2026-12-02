# Audit tugas Tata — Minggu 1 dan 2

Tanggal pemeriksaan: 2 Desember 2026. Penilaian berdasarkan artefak yang tersedia, bukan catatan kehadiran atau penilaian mentor. Periode Project Plan: Minggu 1 tanggal 20–26 November; Minggu 2 tanggal 27 November–3 Desember 2026.

**Kesimpulan: output teknis utama Tata untuk Minggu 1–2 lengkap setelah perbaikan dan pelengkapan paket ini.** Sebelumnya mayoritas output sudah ada, tetapi hasil CSV belum sepenuhnya bersih karena tanggal referensi aktual kosong. Dokumen Minggu 1 juga masih menyebut biaya belum tersedia dan skenario 1.000 transaksi.

## Pemetaan tugas dan bukti

| Tugas Tata | Acuan halaman PDF | Kondisi sebelum audit | Hasil dalam paket |
|---|---|---|---|
| Identifikasi masalah UMKM | 6 | Dokumen A tersedia, sebagian status data usang | [Identifikasi masalah terbaru](01_identifikasi_masalah.md) |
| Penjelasan peran data | 6 | Dokumen B tersedia, masih skenario lama | [Peran data terbaru](02_peran_data.md) |
| Business questions | 6, 11 | Dokumen C tersedia, status BQ3 belum diperbarui | [Tiga BQ dan kesiapan data](03_business_questions.md) |
| Dataset awal berlabel | 6, 11 | Workbook awal lima sheet tersedia | [Workbook sumber](../input/Dataset_Awal_Berlabel_Final_Fix.xlsx), disalin utuh |
| Data wrangling dan catatan langkah | 6, 12 | Notebook Colab dan log tersedia | [Notebook perbaikan](../notebooks/generator_colab.ipynb), [skrip](../scripts/generate_dataset.py), [panduan](05_wrangling_dan_cara_pakai.md) |
| Dataset CSV bersih | 6, 12 | Sintetis lengkap; tanggal pada kedua referensi aktual kosong | [Dataset rilis](../dataset/), tanggal aktual dipulihkan dari workbook melalui ID |
| Data dictionary | 8, 12 | 82 entri tersedia; dua contoh tanggal kosong | [Kamus data 82 entri](../dataset/dokumentasi/data_dictionary.csv), seluruh contoh terisi |
| Format pertukaran DS–AE dan batasan | 8 | Kebutuhan dinyatakan pengguna dalam percakapan, belum menjadi dokumen ringkas | [Kontrak Tata–Rahman](04_kontrak_data_ds_ae.md) |
| Pemeriksaan nilai kosong, duplikasi, skema dan label | 25 | 39 pemeriksaan Colab lulus, tetapi tidak mencakup seluruh referensi | [55 pemeriksaan generator](../dataset/dokumentasi/hasil_validasi.csv), [80 audit independen](../dataset/dokumentasi/audit_independen.csv) |

Data dictionary tercantum sebagai tambahan pada daftar fitur halaman PDF 8, tetapi juga menjadi target Minggu 2 pada halaman PDF 12; karena itu disertakan dalam paket ini.

## Hasil validasi

- 11.112 ID pesanan unik, 22.289 item, 66.742 unit sintetis, nominal simulasi Rp526.382.000.
- Rentang 1 Januari–30 November 2026; 334 tanggal; 1–3 jenis menu dan quantity 1–5 per menu.
- 4.520 pesanan dengan minuman (40,68%), sesuai toleransi sampling peluang 0,400.
- Semua nilai tabel header, detail, raw, basket, rekap sintetis dan kalender cocok dengan hasil Colab pengguna, setelah dibaca sebagai tabel.
- 104 tanggal penjualan aktual dan 71 tanggal pengeluaran dipulihkan berdasarkan ID sumber. Semua kolom non-tanggal pada kedua tabel cocok dengan hasil lama.
- Rekap aktual tetap 652 unit dan Rp5.490.000; pengeluaran Rp3.144.890; selisih sederhana Rp2.345.110 untuk delapan tanggal tercatat.
- Tidak ada nilai wajib kosong, duplikat kunci atau relasi menu/pesanan yang terputus pada CSV rilis.
- Uji negatif pada salinan sementara: tanggal aktual sengaja dikosongkan dan satu sel basket sengaja dibalik; validator menandai keduanya gagal. Salinan rusak tidak disertakan dalam dataset.

## Catatan keterlacakan

Hasil Colab asli dan manifestnya disimpan di evidence/. Workbook awal yang tersedia saat audit berbeda SHA256 dari workbook yang tercatat di sesi Colab. Rilis menggunakan workbook yang tersedia dengan tanggal lengkap; tidak mengklaim workbook lama identik. Satu perbedaan master adalah label ukuran es teh: `Reguler` pada ekspor lama, `Reguler (ASUMSI_DUMMY)` pada workbook dan rilis.

Angka 10.000 pada judul notebook lama tidak sama dengan konfigurasi terakhir: kode dan hasil pengguna memakai 11.112. Versi lama 10.000 tidak menjadi dataset rilis.

Notebook perbaikan belum diklaim dijalankan ulang di akun Google Colab pengguna. Kode perbaikannya dijalankan pada Python lokal, menghasilkan kembali tabel sintetis yang sama; lingkungan tersebut tercantum jujur dalam manifest. Bukti Colab pengguna tetap tersimpan utuh.

## Hal yang tidak disimpulkan dari audit ini

Ketersediaan berkas tidak membuktikan semua aktivitas dilakukan tepat pada tanggal target. Dokumen kesepakatan tim sudah ada di repository; bukti baru rapat owner/PIC, persetujuan mentor, atau penerimaan integrasi oleh anggota lain tidak dibuat dalam audit ini. Riwayat percakapan/dokumen awal menyatakan izin penggunaan data telah diperoleh; paket ini tidak menerbitkan surat izin baru.

EDA dan dashboard Streamlit adalah pekerjaan Fatur; model bundling dan perbandingan model adalah pekerjaan Rahman; narasi GenAI dan layanan AI adalah pekerjaan Amirul. Walaupun pengguna juga menjalankan peran Rahman, audit ini menilai tanggung jawab Tata sesuai permintaan. Kelengkapan paket Tata tidak berarti seluruh pekerjaan tim Minggu 2 selesai.

Langkah sesudah paket ini: gunakan CSV rilis untuk eksperimen Rahman dan EDA Fatur, catat hasil uji integrasi, lalu dukung validasi pada Minggu 3. Tidak perlu menambah pesanan hanya untuk memenuhi target minimal 10.000.

## Status GitHub

Berkas telah siap unggah, tetapi commit dan pull request belum tersimpan. Koneksi GitHub mengembalikan `403 Resource not accessible by integration` saat pembuatan branch. Browser alternatif memerlukan login. Publikasi repository masih menjadi langkah berikutnya; tidak dinyatakan selesai dalam audit ini.

## Rujukan

- [Project Plan A26-CS240](../../docs/project_plan.pdf), halaman PDF 6, 8, 11–12 dan 25 (nomor halaman tercetak satu angka lebih kecil).
- [Dokumen kesepakatan tim](../../docs/kesepakatan.docx).
- [Bukti notebook Colab](../evidence/colab_original_11112.ipynb).
- [Manifest rilis](../dataset/dokumentasi/manifest.json).
