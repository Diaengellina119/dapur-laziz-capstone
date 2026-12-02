# Wrangling, sumber, dan cara menjalankan

## Alur dan hasil pengolahan
1. Baca workbook awal lima sheet, periksa nama kolom, master ID, harga, dan kelengkapan sumber aktual.
2. Rapikan teks master dan tipe harga. Pertahankan identitas menu, harga minuman Rp4.000 / Rp3.500 / Rp500, serta label ukuran es teh `Reguler (ASUMSI_DUMMY)`.
3. Buat 11.112 pesanan dengan seed 20261202. Pesanan alokasi lama tidak ditambahkan.
4. Periksa duplikat identik, kunci dan tanggal. Tidak sengaja menambahkan data kotor. Hasil nyata: **0 duplikat identik dihapus**.
5. Join detail ke master dengan validasi many-to-one, hitung quantity × harga satuan.
6. Turunkan header, rekap harian, kalender, basket 0/1 dan split per ID pesanan.
7. Ekspor seluruh tabel; baca ulang semua CSV. Periksa nilai wajib kosong dan tanggal, termasuk referensi aktual.
8. Simpan kamus data, log, hasil validasi, parameter, versi lingkungan dan SHA256.

## Temuan audit atas hasil Colab yang diunggah
39 pemeriksaan pada hasil Colab lama dinyatakan lulus. Pemeriksaan kosong/tanggal saat itu berfokus pada detail/header sintetis. Audit seluruh tabel menemukan **104 tanggal penjualan aktual dan 71 tanggal pengeluaran kosong**, serta dua contoh tanggal kosong pada kamus data. Jadi hasil lama belum memenuhi syarat CSV bersih untuk seluruh tabel.

Workbook awal yang tersedia memiliki tanggal lengkap. Tanggal dipulihkan dengan mencocokkan actual_record_id dan expense_id ke workbook, setelah memastikan seluruh kolom non-tanggal pada kedua tabel cocok. Tidak ada tanggal yang dikarang. Label ukuran es teh di CSV lama hanya `Reguler`; rilis memakai `Reguler (ASUMSI_DUMMY)` sesuai workbook. Angka, ID, komposisi pesanan, quantity dan harga sintetis dipertahankan melalui uji reproduksi.

SHA256 workbook pada manifest Colab lama berbeda dari workbook yang tersedia saat audit. Karena itu rilis tidak mengklaim keduanya identik secara byte. Manifest lama dan notebook dengan output asli disimpan di evidence/. Manifest dataset rilis mencatat workbook dan lingkungan yang benar-benar digunakan saat perbaikan. Penyebab perubahan file sumber sebelum unggah tidak dapat ditentukan dari berkas yang tersedia.

## Menjalankan di Google Colab
1. Buka https://colab.research.google.com/ lalu pilih File → Upload notebook.
2. Pilih `notebooks/generator_colab.ipynb`.
3. Jalankan sel berurutan, periksa N_TRANSACTIONS=11_112 dan parameter lainnya.
4. Saat diminta, unggah `input/Dataset_Awal_Berlabel_Final_Fix.xlsx` dari paket ini.
5. Pastikan pemeriksaan lulus. Sel akhir mengunduh ZIP hasil.
6. Simpan notebook beserta output melalui File → Download → Download .ipynb. Pertahankan manifest dari sesi baru sebagai bukti lingkungan eksekusi baru.

Notebook di evidence/ adalah bukti sesi Colab pengguna sebelum perbaikan. Notebook di notebooks/ adalah versi perbaikan siap dijalankan, tanpa menyisipkan output lokal seolah-olah output Colab.

## Menjalankan secara lokal
Dari folder data-science, pasang dependensi sesuai versi lingkungan yang cocok, kemudian jalankan:
```bash
python -m pip install -r dataset/dokumentasi/requirements_tested.txt
python scripts/generate_dataset.py
python scripts/validate_release.py
```
Generator menulis folder hasil_dapur_ladziz_sintetis/ tanpa menimpa dataset/ yang sudah dikomit. Validator secara default memeriksa dataset/; gunakan `--dataset hasil_dapur_ladziz_sintetis` untuk hasil baru. Manifest mencatat versi yang digunakan; seed saja tidak menjamin hasil identik lintas semua versi perangkat lunak.

## Membaca CSV untuk eksperimen
```python
from pathlib import Path
import pandas as pd
base = Path('data-science/dataset')  # dari root repository
header = pd.read_csv(base/'data/transaksi_header_sintetis.csv', dtype={'transaction_id':'string'})
basket = pd.read_csv(base/'data/basket_biner_sintetis.csv', dtype={'transaction_id':'string'})
train_ids = header.loc[header['split'].eq('train'), 'transaction_id']
X_train = basket.loc[basket['transaction_id'].isin(train_ids)].set_index('transaction_id').astype(bool)
```

Rujukan: [Google Colab FAQ](https://research.google.com/colaboratory/faq.html), [NumPy Generator](https://numpy.org/doc/stable/reference/random/generator.html), [Project Plan](../../docs/project_plan.pdf), halaman PDF 6 dan 12.
