# Data Science — Dapur Laziz

Dokumentasi Data Science untuk Capstone A26-CS240, Tim Dapur Laziz. Folder ini memuat data sumber, proses pengolahan, analisis eksploratif, dashboard Streamlit, dan bukti validasi. Pekerjaan Data Science dikerjakan oleh Tata Ivanka dan Fatur Rachman Putra Nanta Efendi.

## Tujuan

Analisis membantu menjawab pertanyaan tentang menu terlaris, biaya dan estimasi laba operasional, serta kombinasi menu untuk eksperimen bundling. Data aktual digunakan untuk ringkasan bisnis yang tercatat. Data sintetis disiapkan untuk demonstrasi dan eksperimen metode keranjang belanja.

## Ringkasan hasil

| Data | Hasil |
| --- | --- |
| Penjualan aktual, 14–23 November 2026 | 104 baris rekap, 652 unit, omzet Rp5.490.000 |
| Pengeluaran aktual | 71 baris, total Rp3.144.890 |
| Estimasi laba operasional aktual | Rp2.345.110, yaitu omzet dikurangi biaya tercatat |
| Pesanan sintetis, 1 Januari–30 November 2026 | 11.112 pesanan unik, 22.289 baris detail |
| Pesanan sintetis dengan minuman | 4.520 pesanan atau 40,68%, dari peluang generator 40% |
| Validasi rilis dataset | 55 pemeriksaan lulus menurut dokumentasi rilis |

Data sintetis mengikuti aturan generator dan belum mewakili perilaku pelanggan nyata. Rekap aktual dan hasil sintetis disimpan terpisah. Biaya aktual tidak digunakan untuk menghitung laba dari omzet sintetis. Estimasi laba operasional juga belum mencakup seluruh komponen laba bersih akuntansi.

## Struktur folder

| Folder | Isi dan kegunaan |
| --- | --- |
| [input/](./input/) | Workbook sumber `Dataset_Awal_Berlabel_Final_Fix.xlsx` dengan lima sheet. |
| [notebooks/](./notebooks/) | Notebook eksplorasi dan EDA Fatur pada Minggu 1–2 serta `generator_colab.ipynb` untuk generator dan validasi. |
| [scripts/](./scripts/) | `generate_dataset.py` untuk generator Python dan `validate_release.py` untuk memeriksa rilis. |
| [dataset/](./dataset/) | Paket CSV master menu, kalender, transaksi sintetis, rekap, basket biner, dan dokumentasi data. |
| [hasil_eda/](./hasil_eda/) | Tabel dan grafik hasil eksplorasi untuk pertanyaan bisnis. |
| [dashboard/](./dashboard/) | Aplikasi Streamlit, dependensi, dan petunjuk penggunaan dashboard. |
| [docs/](./docs/) | Identifikasi masalah, peran data, pertanyaan bisnis, kontrak DS–AE, panduan wrangling, dan audit Minggu 1–2. |
| [evidence/](./evidence/) | Notebook Colab asli, manifest, dan hasil validasi sebelum perbaikan. |
| [validasi/](./validasi/) | Skrip pemeriksaan, rekap validasi manual, dan bukti pengujian. |

### Isi dataset

- [data/](./dataset/data/) memuat master menu, kalender, header pesanan, detail transaksi, rekap harian sintetis, dan basket biner.
- [referensi/](./dataset/referensi/) memuat rekap penjualan dan pengeluaran aktual.
- [raw/](./dataset/raw/) menyimpan detail hasil generator sebelum wrangling.
- [dokumentasi/](./dataset/dokumentasi/) memuat kamus data, log wrangling, manifest, hasil validasi, audit independen, dan versi dependensi yang diuji.
- [grafik/](./dataset/grafik/) menyimpan grafik diagnostik data sintetis.

## Hasil analisis dan dashboard

Lihat [tabel EDA](./hasil_eda/tabel/) dan [grafik EDA](./hasil_eda/grafik/) untuk menu terlaris aktual, biaya per kategori, rekap harian, pasangan menu sintetis, dan perbandingan bauran menu.

[Dashboard Streamlit](https://dapur-laziz-capstone-xxbk8bptue8ddpbzwj7mma.streamlit.app/) menyediakan ringkasan keuangan, menu terlaris, biaya tercatat, simulasi sintetis, dan catatan data. Filter periode tersedia pada halaman data. Untuk penjelasan fitur dan deployment, baca [panduan dashboard](./dashboard/README.md).

Jalankan dashboard dari folder `data-science` dengan perintah berikut.

```bash
python -m pip install -r dashboard/requirements.txt
streamlit run dashboard/app.py
```

Buka `http://localhost:8501` di browser.

## Mengulang generator

1. Buka [generator_colab.ipynb](./notebooks/generator_colab.ipynb) di Google Colab.
2. Jalankan sel secara berurutan dan unggah workbook dari `input/` ketika diminta.
3. Periksa hasil validasi dan unduh ZIP pada sel ekspor terakhir.
4. Untuk reproduksi, gunakan workbook, kode, seed, dan versi dependensi yang sama. Parameter rilis tercatat pada [manifest](./dataset/dokumentasi/manifest.json).

Kamus data tersedia di [data_dictionary.csv](./dataset/dokumentasi/data_dictionary.csv). Hasil pemeriksaan tersedia di [hasil_validasi.csv](./dataset/dokumentasi/hasil_validasi.csv) dan [audit_independen.csv](./dataset/dokumentasi/audit_independen.csv).

## Urutan membaca

1. Baca [audit Minggu 1–2](./docs/06_audit_minggu1_2.md) dan [pertanyaan bisnis](./docs/03_business_questions.md).
2. Pelajari [kontrak data DS–AE](./docs/04_kontrak_data_ds_ae.md) serta [panduan wrangling](./docs/05_wrangling_dan_cara_pakai.md).
3. Periksa [hasil validasi](./dataset/dokumentasi/hasil_validasi.csv) sebelum memakai dataset untuk eksperimen.

Untuk analisis keranjang, gunakan kolom menu pada basket biner. Pisahkan pesanan menurut ID dan split pada header agar detail satu pesanan tidak masuk ke beberapa split. Quantity menunjukkan jumlah unit per menu. Support dihitung berdasarkan kemunculan menu dalam pesanan.

Harga sintetis menggunakan asumsi harga tetap dari master. Pola pasangan menu dan hasil evaluasi pada data sintetis perlu diuji lagi dengan transaksi nyata sebelum dipakai untuk keputusan bisnis.
