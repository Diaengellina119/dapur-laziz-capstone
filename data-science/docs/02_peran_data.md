# Peran data dalam penyelesaian masalah
Tata Ivanka · Tim A26-CS240 · revisi 2 Desember 2026.

Data menghubungkan catatan usaha dengan informasi yang dapat diperiksa. Kejelasan satu baris, asal angka, dan hubungan ID diperlukan agar penjumlahan menghasilkan makna yang benar.

| Kebutuhan | Peran data | Sumber yang digunakan |
|---|---|---|
| Menu terlaris | Menjumlahkan unit per menu dan periode | Rekap penjualan aktual |
| Kombinasi menu | Mengidentifikasi kehadiran menu dalam ID pesanan yang sama | Pesanan sintetis untuk uji teknis; belum ada pesanan aktual |
| Omzet, biaya dan estimasi laba | Menjumlahkan kedua arus tercatat secara terpisah pada periode yang sama | Penjualan aktual dan pengeluaran aktual |
| Eksperimen bundling | Menyediakan keranjang biner dan split per pesanan | 11.112 pesanan buatan, berlabel SINTETIS |

Tata menyiapkan sumber berlabel, melakukan wrangling, menyusun CSV, kamus data dan petunjuk penggunaan. Rahman menggunakan data untuk preprocessing, eksperimen serta evaluasi model. Fatur menggunakan data untuk EDA, temuan bisnis, dashboard dan pemeriksaan angka. Amirul menangani narasi Generative AI dan layanan API sesuai pembagian Project Plan.

Alur pengolahan: membaca sumber → memeriksa master dan catatan aktual → membuat transaksi sintetis dengan seed → memeriksa duplikasi dan tipe → menghubungkan master → menghitung nominal → membentuk header, rekap, kalender dan basket → memvalidasi seluruh CSV → menyimpan dokumentasi.

Label SINTETIS menjelaskan asal data. Label tersebut bukan target benar/salah rekomendasi supervised. Data buatan hanya mendukung pengujian pipeline, eksperimen dan demonstrasi. Pembagian train/validation/test tidak mengubahnya menjadi bukti perilaku pelanggan aktual.

Untuk rekap aktual, harga dan omzet historis diambil dari catatan sumber. Untuk generator, harga master diasumsikan tetap sepanjang Januari–November 2026. Biaya aktual delapan hari tidak dikurangkan dari omzet sintetis sebelas bulan.

Sumber: [Project Plan](../../docs/project_plan.pdf), halaman PDF 6–9 dan 12; [kontrak data](04_kontrak_data_ds_ae.md); [kamus data](../dataset/dokumentasi/data_dictionary.csv).
