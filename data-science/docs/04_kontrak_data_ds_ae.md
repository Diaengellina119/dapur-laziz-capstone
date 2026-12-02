# Format pertukaran dataset Tata–Rahman
Versi rilis audit 2026-12-02. Dasar kebutuhan: instruksi pengguna yang menjalankan peran Tata dan Rahman dalam percakapan. Dokumen ini mencatat kebutuhan tersebut; tidak mengklaim adanya rapat atau tanda tangan baru dari anggota tim lain.

## Kebutuhan yang disampaikan
Minimal 10.000 **pesanan unik** untuk pengujian alur, eksperimen bundling dan demonstrasi. Konfigurasi notebook terbaru pengguna adalah 11.112 pesanan. Periode 1 Januari–30 November 2026 inklusif, 1–3 menu berbeda per pesanan, quantity 1–5 per menu, peluang minuman 0,400 per pesanan. Seed 20261202.

Asumsi implementasi: jumlah menu dipilih dengan peluang sama; satu jenis minuman maksimal per pesanan; pesanan minuman saja boleh; bila ada makanan, sedikitnya satu menu utama; add-on hanya tambahan. Harga tetap mengikuti master. Tidak disisipkan musim, diskon, metode pembayaran atau pasangan favorit. Angka 40,68% adalah hasil sampling, bukan kesalahan terhadap peluang 40%.

## Berkas dan arti satu baris
| Berkas di dataset/ | Satu baris | Kunci |
|---|---|---|
| data/master_menu.csv | Satu menu | menu_id |
| data/kalender.csv | Satu tanggal | tanggal |
| data/transaksi_header_sintetis.csv | Satu pesanan | transaction_id |
| data/transaksi_detail_sintetis.csv | Satu menu dalam pesanan | line_id; transaction_id + menu_id unik |
| data/penjualan_harian_sintetis.csv | Satu tanggal dan menu | tanggal + menu_id |
| data/basket_biner_sintetis.csv | Satu keranjang | transaction_id |
| referensi/penjualan_harian_aktual.csv | Rekap aktual tanggal-menu | actual_record_id |
| referensi/pengeluaran_aktual.csv | Satu pembelian/pengeluaran | expense_id |
| raw/transaksi_detail_generated_raw.csv | Item hasil generator sebelum wrangling | line_id |

Workbook awal tetap lima sheet. Tabel tambahan CSV merupakan turunan pengolahan, bukan perubahan jumlah sheet workbook.

## Format dan integritas
CSV berseparator koma, UTF-8 dengan BOM (baca menggunakan encoding='utf-8-sig'), tanpa indeks tambahan. Tanggal wajib YYYY-MM-DD. ID dibaca sebagai string. Rupiah nominal bulat; jumlah pembelian bahan boleh desimal. Boolean CSV True/False. Seluruh kolom data rilis wajib terisi; nilai kosong harus dihentikan dan ditelusuri ke sumber.

menu_id M001–M016 mengikuti master. ID sintetis SYN-LADZ-YYYYMMDD-NNNNNN dan line_id dengan akhiran -LNN; bukan ID aktual. Relasi detail ke master dan header banyak-ke-satu. actual_record_id dan expense_id tetap dari sumber.

## Pemakaian oleh Rahman
Gunakan hanya M001–M016 sebagai fitur biner untuk Apriori/FP-Growth. Jangan masukkan ID, harga, label asal, tanggal atau split sebagai kolom item. Filter transaction_id sesuai kolom split pada header: 8.889 train, 1.111 validation, 1.112 test. Jangan membagi baris detail secara acak karena item satu pesanan harus tetap bersama. Support dihitung terhadap jumlah keranjang pada subset yang dianalisis. Memilih item/kategori untuk tampilan tidak boleh diam-diam mengganti denominator support.

Semua split berasal dari generator yang sama; hasil evaluasi merupakan simulasi. Model bundling, perbandingan minimal dua model/konfigurasi dan laporan evaluasinya adalah pekerjaan Rahman, bukan bukti penyelesaian tugas Tata.

## Pemakaian oleh Fatur
Gunakan referensi aktual untuk BQ1 dan BQ3; gunakan sintetis berlabel untuk demonstrasi BQ2. Kolom pengeluaran memakai kategori sumber (Bahan Baku, Bahan Pendukung, Kemasan, Operasional). Pemetaan ke empat kategori UI dalam dokumen kesepakatan adalah pekerjaan integrasi tersendiri dan tidak mengganti nilai sumber pada rilis ini.

## Kriteria penerimaan paket
Semua pemeriksaan CSV dan rekonsiliasi lulus; hasil dapat dibaca dari README dan kamus data; sumber aktual serta sintetis terpisah. Paket siap digunakan untuk uji integrasi. Penerimaan runtime dashboard/API oleh anggota lain belum diuji dalam audit ini.

Sumber: [Project Plan](../../docs/project_plan.pdf), halaman PDF 8 dan 12; [kesepakatan tim](../../docs/kesepakatan.docx); instruksi Tata/Rahman dan notebook Colab yang disediakan pengguna.
