# Business questions dan kesiapan data
Tata Ivanka · pembaruan 2 Desember 2026.

| ID | Pertanyaan bisnis | Definisi operasional | Tabel dan kolom minimum | Metode | Status dan batas |
|---|---|---|---|---|---|
| BQ1 | Menu apa paling banyak terjual pada periode tertentu? | Jumlahkan jumlah_terjual per menu_id, urutkan menurun; omzet metrik pendamping | referensi/penjualan_harian_aktual.csv: tanggal, menu_id, jumlah_terjual, omzet_hitung_rp; master_menu untuk nama/kategori | Agregasi, ranking dan tren | Dapat dijawab untuk delapan tanggal tercatat; 104 baris bukan 104 pesanan |
| BQ2 | Kombinasi menu apa paling sering dibeli bersama dalam satu transaksi? | Hitung kehadiran pasangan/kombinasi dalam transaction_id yang sama | data/transaksi_detail_sintetis.csv: transaction_id, tanggal, menu_id, quantity; basket biner | Frekuensi kombinasi dan association rules | Uji teknis dengan 11.112 pesanan sintetis; tidak membuktikan pola pelanggan |
| BQ3 | Berapa omzet, biaya tercatat dan estimasi laba sederhana pada periode tertentu? | Omzet = jumlah nominal penjualan; biaya = jumlah pengeluaran; estimasi = omzet − biaya pada periode yang sama | referensi/penjualan_harian_aktual.csv dan referensi/pengeluaran_aktual.csv: tanggal, omzet_hitung_rp, kategori_pengeluaran, total_pengeluaran_rp | Agregasi dan rekonsiliasi | Data biaya sudah tersedia: Rp5.490.000 − Rp3.144.890 = Rp2.345.110; bukan laba bersih akuntansi |

## Aturan interpretasi
- BQ1 menghitung unit; BQ2 menghitung pesanan. Quantity 5 berarti satu kehadiran pada basket.
- Paket tetap satu menu yang dijual; tidak dipecah menjadi bahan penyusunnya.
- Raw, detail, header dan agregat adalah representasi data yang sama; jangan dijumlahkan bersama.
- Penjualan dan pengeluaran diagregasi terpisah sebelum digabung per tanggal agar nominal tidak berulang.
- Tanggal tanpa catatan tidak otomatis berarti nol. Klaim periode aktual terbatas pada delapan tanggal yang tercatat.
- Biaya umum belum dialokasikan ke menu; paket ini tidak menghasilkan laba per menu ataupun laba sintetis Januari–November.
- Kalender lengkap memudahkan filter, tetapi tidak membuktikan kedai beroperasi setiap hari.

## Angka acuan
| Sumber | Baris/pesanan | Unit | Omzet |
|---|---:|---:|---:|
| Rekap aktual | 104 baris, 8 tanggal | 652 | Rp5.490.000 |
| Sintetis baru | 11.112 pesanan, 22.289 detail | 66.742 | Rp526.382.000, hanya simulasi |

Sumber: [Project Plan](../../docs/project_plan.pdf), halaman PDF 6 dan 11–12; [workbook](../input/Dataset_Awal_Berlabel_Final_Fix.xlsx); [manifest rilis](../dataset/dokumentasi/manifest.json).
