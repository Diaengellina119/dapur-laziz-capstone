# Validasi Manual Rekap Keuangan

**Proyek:** Capstone Dapur Laziz  
**Penanggung Jawab:** Fatur (Data Science)  
**Periode Data:** 14–23 November 2026

## 1. Tujuan

Memastikan angka omzet, biaya tercatat, dan estimasi laba pada dashboard Streamlit sesuai dengan hasil perhitungan berdasarkan dataset aktual.

## 2. Sumber Data

- `dataset/referensi/penjualan_harian_aktual.csv`
- `dataset/referensi/pengeluaran_aktual.csv`

## 3. Hasil Perhitungan

| Indikator | Perhitungan dari Dataset | Hasil Dashboard | Status |
|---|---:|---:|---|
| Total unit terjual | 652 unit | 652 unit | Sesuai |
| Omzet | Rp5.490.000 | Rp5.490.000 | Sesuai |
| Biaya tercatat | Rp3.144.890 | Rp3.144.890 | Sesuai |
| Estimasi laba | Rp2.345.110 | Rp2.345.110 | Sesuai |

## 4. Metode dan Rumus Perhitungan

Validasi dilakukan menggunakan Python dengan library pandas untuk membaca dataset dan menjumlahkan nilai pada kolom terkait.

Rumus yang digunakan:

- Total unit terjual = Jumlah seluruh nilai pada kolom `jumlah_terjual`.
- Omzet = Jumlah seluruh nilai pada kolom `omzet_hitung_rp`.
- Biaya tercatat = Jumlah seluruh nilai pada kolom `total_pengeluaran_rp`.
- Estimasi laba = Omzet − Biaya tercatat.

Hasil penjumlahan dataset kemudian dibandingkan dengan angka yang ditampilkan pada dashboard Streamlit.

## 5. Catatan dan Keterbatasan

- Estimasi laba merupakan selisih omzet dengan biaya tercatat, bukan laba bersih akuntansi.
- Biaya tercatat menggunakan data pembelian, bukan nilai bahan yang benar-benar terpakai.
- Data aktual yang digunakan mencakup periode 14–23 November 2026.
- Hasil validasi terbatas pada indikator yang tersedia dalam dataset aktual.

## 6. Kesimpulan

Berdasarkan hasil pemeriksaan menggunakan Python dan pandas, nilai total unit terjual, omzet, biaya tercatat, dan estimasi laba sesuai dengan angka yang ditampilkan pada dashboard Streamlit.

Dengan demikian, keempat indikator utama tersebut telah berhasil divalidasi berdasarkan dataset aktual.