# Dasbor Analisis Bisnis Dapur Laziz (Streamlit)
Fatur Rachman Putra Nanta Efendi (DS) · dibangun Minggu 2, dilengkapi Minggu 3 · Tim A26-CS240.

Dasbor eksplorasi analitik, **terpisah** dari halaman Rekap Keuangan di aplikasi MVP (Project Plan, fitur tambahan DS).

## Halaman
| Halaman | Isi | Sumber |
|---|---|---|
| Ringkasan keuangan | Omzet, biaya tercatat, estimasi laba, rasio biaya; grafik dan tabel per tanggal; unduh tabel harian (CSV); perbandingan antarhari | `dataset/referensi/` (aktual) |
| Menu terlaris | Unit dan omzet per menu, porsi kategori, tren harian per menu (pilih menu) | `dataset/referensi/penjualan_harian_aktual.csv` |
| Biaya tercatat | Biaya per kategori dan 10 pos terbesar | `dataset/referensi/pengeluaran_aktual.csv` |
| Simulasi (sintetis) | Pesanan, AOV, pesanan per bulan, pasangan menu (support, confidence, lift) | `dataset/data/` (sintetis, berlabel) |
| Catatan data | Sumber, rumus, dan keterbatasan data | – |

Setiap halaman data punya filter periode (seluruh periode, 7 hari terakhir, bulan terakhir, rentang kustom) dan menampilkan pesan bila periode yang dipilih tidak punya data.

## Menjalankan lokal
Dari folder `data-science`:
```bash
python -m pip install -r dashboard/requirements.txt
streamlit run dashboard/app.py
```
Buka http://localhost:8501.

## Deploy ke Streamlit Community Cloud
1. Masuk ke https://share.streamlit.io dengan akun GitHub yang punya akses ke repository ini. Bila tidak punya akses ke repository tim, fork dulu ke akun sendiri.
2. Pilih **Create app → Deploy a public app from GitHub**.
3. Isi: repository `…/dapur-laziz-capstone`, branch `main` (atau branch fitur), **Main file path** `data-science/dashboard/app.py`.
4. Di *Advanced settings* pilih Python 3.11 atau 3.12. Tidak perlu secrets; dasbor hanya membaca CSV di repository.
5. Deploy. Dependensi dibaca dari `data-science/dashboard/requirements.txt` (folder yang sama dengan `app.py`).
6. Catat URL publiknya di README proyek dan laporan.

Aplikasi di Community Cloud tidur bila lama tidak dibuka; buka URL beberapa menit sebelum demo.

## Pengujian
Skenario yang sudah diuji dengan `streamlit.testing` (AppTest) dan di browser, Minggu 3:
| Skenario | Hasil |
|---|---|
| Seluruh periode aktual | Omzet Rp5.490.000, biaya Rp3.144.890, estimasi laba Rp2.345.110 (sama dengan hitungan manual) |
| Rentang 16–17/11 | Omzet Rp1.388.000, biaya Rp813.720 (sama dengan hitungan manual) |
| 7 hari terakhir (17–23/11) | Omzet Rp4.050.000, biaya Rp2.324.680 |
| Tanggal tanpa catatan (15/11, 22/11) | Pesan informatif, tidak error |
| Simulasi seluruh periode / bulan terakhir | 11.112 / 1.008 pesanan |
| Tren menu tanpa pilihan | Pesan "Pilih minimal satu menu", tidak error |

## Aturan data
- Data aktual dan sintetis tidak pernah dijumlahkan atau dikurangkan satu sama lain.
- Estimasi laba = omzet − biaya tercatat; bukan laba bersih akuntansi.
- Angka halaman Simulasi menggambarkan aturan generator, bukan perilaku pelanggan.

## Rencana Minggu 4
- Uji akurasi data dan dasbor bersama Tata (rencana pengujian Project Plan).
- Perbarui data bila transaksi asli dari POS sudah tersedia.

Analisis lengkap: [notebooks/01_eksplorasi_metrik_minggu1_fatur.ipynb](../notebooks/01_eksplorasi_metrik_minggu1_fatur.ipynb), [notebooks/02_eda_minggu2_fatur.ipynb](../notebooks/02_eda_minggu2_fatur.ipynb).
