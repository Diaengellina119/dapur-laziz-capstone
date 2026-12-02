# Data Science — Tata, Minggu 1–2
Tim A26-CS240 · Dapur Ladziz · rilis audit 2 Desember 2026.

Paket ini memuat dokumen Minggu 1, workbook awal lima sheet, generator Google Colab, CSV bersih, kamus data dan validasi untuk serah-terima DS–AE.

| Hasil | Nilai |
|---|---:|
| Pesanan sintetis unik | 11.112 |
| Baris detail sintetis | 22.289 |
| Periode simulasi | 1 Januari–30 November 2026 |
| Menu berbeda per pesanan | 1–3 |
| Quantity per menu | 1–5 |
| Pesanan dengan minuman | 4.520 (40,68%; peluang generator 0,400) |
| Rekap aktual | 104 baris; 652 unit; Rp5.490.000 |
| Pengeluaran aktual | 71 baris; Rp3.144.890 |

## Mulai membaca
1. [Audit tugas Tata Minggu 1–2](docs/06_audit_minggu1_2.md).
2. [Identifikasi masalah](docs/01_identifikasi_masalah.md), [peran data](docs/02_peran_data.md), [business questions](docs/03_business_questions.md).
3. [Kontrak data DS–AE](docs/04_kontrak_data_ds_ae.md) dan [wrangling/cara menjalankan](docs/05_wrangling_dan_cara_pakai.md).
4. [Kamus data](dataset/dokumentasi/data_dictionary.csv), [validasi generator](dataset/dokumentasi/hasil_validasi.csv), [audit independen](dataset/dokumentasi/audit_independen.csv).
5. [Panduan GitHub untuk Tata](docs/07_panduan_github.md).

## Struktur
| Folder | Isi |
|---|---|
| input/ | Workbook awal lima sheet, tidak diubah |
| notebooks/ | Notebook generator perbaikan, siap dijalankan di Colab |
| scripts/ | Generator setara notebook dan validator rilis |
| dataset/data/ | Master, kalender, header, detail, rekap sintetis dan basket |
| dataset/referensi/ | Penjualan dan pengeluaran aktual untuk BQ1/BQ3 |
| dataset/raw/ | Hasil generator sebelum wrangling |
| dataset/dokumentasi/ | Kamus data, log, manifest, versi dan hasil validasi |
| dataset/grafik/ | Diagnostik sintetis |
| evidence/ | Notebook/manifest/validasi Colab asli sebelum perbaikan |
| docs/ | Dokumen tugas, kontrak, audit dan panduan |

Rilis memperbaiki tanggal referensi aktual yang kosong pada ZIP lama, berdasarkan ID sumber. Ukuran es teh dipertahankan sebagai asumsi. Seluruh transaksi baru berlabel **SINTETIS**; hasil kombinasi belum menggambarkan pelanggan nyata. Tidak dibuat pengeluaran sintetis atau laba Januari–November. Biaya aktual tidak boleh dikurangkan dari omzet sintetis.

Angka 10.000 pada judul bukti notebook lama merujuk rancangan awal. Konfigurasi dan hasil terbaru pengguna adalah 11.112 pesanan; versi lama 10.000 tidak digabungkan.

![Diagnostik sintetis](dataset/grafik/diagnostik_sintetis.png)
