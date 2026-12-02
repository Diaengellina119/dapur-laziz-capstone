# Paket Dapur Ladziz — data SINTETIS

## Hasil
- Pesanan unik: 11,112
- Baris detail: 22,289
- Periode: 2026-01-01 sampai 2026-11-30
- Pesanan dengan minuman: 4,520 (40.68%); peluang generator 0.400.
- Validasi: 55 LULUS.
- Lingkungan eksekusi: Python lokal (uji reproduksi; bukan eksekusi Colab).

## Berkas
- data/master_menu.csv: 16 menu dari workbook sumber.
- data/kalender.csv: kalender lengkap periode simulasi.
- data/transaksi_header_sintetis.csv: satu baris per pesanan.
- data/transaksi_detail_sintetis.csv: satu baris per menu dalam pesanan.
- data/penjualan_harian_sintetis.csv: agregat tanggal-menu dari detail.
- data/basket_biner_sintetis.csv: transaction_id dan kolom M001–M016 bernilai 0/1.
- raw/: hasil generator sebelum wrangling dan pengayaan master.
- referensi/: rekap penjualan dan pengeluaran aktual yang terpisah dari data sintetis.
- dokumentasi/: kamus data, log wrangling, hasil validasi, parameter, versi dan hash.
- grafik/: diagnostik distribusi sintetis.

## Aturan dan batas pemakaian
Quantity maksimal 5 berlaku PER MENU, sehingga total pesanan dapat mencapai 15 unit.
Jumlah menu 1–3 dipilih dengan peluang sama besar. Minuman dipilih dengan Bernoulli 0,400
di tingkat pesanan; hasil tidak harus tepat 40%. Pesanan terpilih memuat tepat satu jenis
minuman. Makanan memiliki minimal satu menu utama; add-on hanya tambahan. Pesanan minuman
saja diperbolehkan. Menu dan harga berasal dari master, dengan asumsi harga tetap untuk
seluruh periode. Tidak dibuat pola musim, hari libur usaha, atau pasangan favorit.

Seluruh 11,112 pesanan adalah buatan, bukan tambahan histori pelanggan. Pesanan dummy
lama tidak digabung. Rekap aktual 652 unit dan Rp5.490.000 serta pengeluaran aktual
Rp3.144.890 tetap terpisah. Jangan mengurangkan biaya aktual delapan hari dari omzet
sintetis sebelas bulan. Tidak ada pengeluaran sintetis, HPP atau laba simulasi yang dibuat.
Ukuran es teh Reguler (ASUMSI_DUMMY) tetap merupakan asumsi dari master.

## Wrangling
Master diperiksa dari segi kolom wajib, teks, ID dan harga. Detail diperiksa dari segi
duplikat identik, kunci unik, tanggal, quantity serta referensi menu; kemudian diperkaya
dengan nama/kategori/harga melalui join many-to-one. Omzet dihitung ulang. Header,
rekap harian, kalender, basket dan split diturunkan secara konsisten. Data tidak sengaja
dikotori: bila jumlah duplikat yang dibuang nol, hal itu dilaporkan apa adanya.

## Cara memakai untuk model
Untuk Apriori/FP-Growth atau metode keranjang lain, ambil hanya kolom M001–M016 dari
basket. quantity tidak menjadi bobot support. Ambil ID train dari header (80% train,
10% validation, 10% test) lalu filter basket/detail berdasarkan ID, sehingga item satu
pesanan tidak tersebar ke beberapa split. Split bersifat opsi eksperimen; semua split
tetap berasal dari aturan generator yang sama. Evaluasi tidak membuktikan generalisasi
ke pelanggan nyata. Tidak disediakan target supervised atau label rekomendasi aktual.

## Menjalankan ulang di Colab
Unggah notebook, jalankan berurutan, unggah workbook saat diminta. Sel akhir mengunduh
ZIP hasil; simpan juga notebook dengan outputnya. Gunakan seed, kode, workbook dan
versi paket yang sama untuk pengulangan identik. Lihat manifest untuk parameter lengkap.

## Sumber
Workbook pengguna: Dataset_Awal_Berlabel_Final_Fix.xlsx, terutama Master_Menu.
Google Colab FAQ: https://research.google.com/colaboratory/faq.html
NumPy Generator: https://numpy.org/doc/stable/reference/random/generator.html
