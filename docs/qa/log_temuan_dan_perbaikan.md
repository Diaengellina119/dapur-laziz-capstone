# Log Temuan dan Perbaikan — Dapur Ladziz

Tim: A26-CS240 | PIC QA: Tata Ivanka dan Fatur

## Lingkungan dan versi
- Tanggal pengujian: 16–19 Desember 2026
- Commit / versi aplikasi: `558eea4` (SHA lengkap `558eea43cdf10e126a9e6c59e0dad25ecce54153`, branch `main`, 16 Desember 2026 10:36:21 WIB, "Merge pull request #16 from Diaengellina119/fatur-data-science"). Commit lokal per 16-12-2026: `a7360ed`, working tree bersih.
- Versi dataset dan jenis data: rilis audit 2 Desember 2026 (GitHub `data-science/dataset/`).
  - Aktual: penjualan 104 baris dan pengeluaran 71 baris, dipakai sebagai acuan skenario angka.
  - Sintetis: 11.112 pesanan dan 22.289 baris detail transaksi, periode 1 Januari–30 November 2026.
- Lingkungan: Deployed Website (rekap web, POS, inventori, AI), Streamlit Community Cloud (dashboard), dan localhost Windows untuk uji awal. Node.js v26.15.0, npm 11.21.3, Python 3.12.10.
- Repository: https://github.com/Diaengellina119/dapur-laziz-capstone

## Daftar temuan

| ID | ID uji | Masalah | Prioritas | PIC perbaikan | Status | Bukti |
|---|---|---|---|---|---|---|
| TM-001 | QA-001–QA-015 | Autentikasi database localhost gagal | High | FS — Dia / Stevan | Closed | [1](https://drive.google.com/file/d/1MkqOyTs0HblBSULA3NQNmlWdKNZDaoiB/view?usp=drive_link) |
| TM-002 | UF-01 / UF-01.3; UF-04 | Sesi autentikasi tidak bertahan setelah refresh dan berakhir otomatis setelah beberapa menit | High | FS — Dia / Stevan | Closed | Screenshot sebelum dan sesudah refresh |
| TM-003 | UF-04; persiapan QA-010–QA-012 (Hanya pengeluaran) | Network Error pada Edit dan Hapus Pengeluaran | High | FS — Dia / Stevan | Closed | UF-04_Network-Error_Edit-Hapus-Pengeluaran_20261216.webp |
| TM-004 | UF-07; UF-09; AI-002; AI-005; AI-006; AI-014 | Layanan AI utama tidak aktif saat Simulasi Fallback UI dinonaktifkan | High | AE / FS (koordinasi integrasi AI) | Closed | TM-004_AI-Tidak-Aktif_Fallback-OFF_20261216.webp; AI-014_Fallback-Bundling-Aktif_20261216.webp |
| TM-005 | UF-07; AI-006 | Ukuran rekomendasi paket tidak sesuai parameter yang dipilih | Medium | AE / FS | Closed | AI-006a_Parameter-Bundling_20261217.webp; AI-006b_Hasil-Paket-1-2_20261217.webp |
| TM-006 | UF-07; AI-002 | Harga setelah promo sama dengan harga awal pada strategi Paling Laris | Medium | AE / FS | Closed | AI-006b_Hasil-Paket-1-2_20261217.webp; AI-006c_Hasil-Paket-2-3_20261217.webp |
| TM-007 | UF-07; AI-002; AI-003; AI-004 | Rekomendasi bundling tidak menyesuaikan strategi yang dipilih | Medium | AE / FS | Closed | AI-004_KurangLaku_20261217-001420.png |
| TM-008 | UF-07; AI-007; AI-008 | Rincian paket bundling dan simulasi keuntungan tidak ditampilkan | Medium | AE / FS | Closed | TM-008_ErrorRincian_20261217-001716.png |
| TM-009 | UF-07; AI-009 | Kendala penerapan paket rekomendasi bundling ke kasir | High | FS / AE | Closed | TM-008_ErrorRincian_20261217-001716.png |
| TM-010 | UF-08; AI-011 | Indikasi ketidaksesuaian cakupan tanggal pada jawaban omzet asisten | High | AE / FS | Closed | AI-011_Omzet16Des_20261217-001928.png |

## Detail temuan

### TM-001 — Autentikasi database localhost gagal
- ID uji: QA-001–QA-015
- Komponen: Backend / PostgreSQL
- Tanggal temuan: 16 Desember 2026
- Hasil diharapkan: Backend berjalan dan terhubung ke database testing
- Hasil aktual: Localhost 16/12/2026: Password authentication failed; nodemon app crashed.
- Dampak: Backend tidak terhubung ke database sehingga pengujian localhost pada uji awal terhambat.
- Penyebab: Autentikasi PostgreSQL gagal (password authentication failed).
- Prioritas: High | PIC perbaikan: FS — Dia / Stevan | PIC pengujian: Tata
- Bukti temuan: https://drive.google.com/file/d/1MkqOyTs0HblBSULA3NQNmlWdKNZDaoiB/view?usp=drive_link
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-002 — Sesi autentikasi tidak bertahan setelah refresh dan berakhir otomatis setelah beberapa menit
- ID uji: UF-01 / UF-01.3; UF-04
- Komponen: Web / Autentikasi
- Tanggal temuan: 16 Desember 2026
- Hasil diharapkan: Pengguna tetap terautentikasi setelah refresh dan selama sesi masih valid. Sesi berakhir sesuai kebijakan autentikasi atau ketika pengguna melakukan logout.
- Hasil aktual: Pengguna diarahkan kembali ke halaman login setelah refresh. Selain itu, pengguna dilaporkan keluar dari sesi secara otomatis setelah beberapa menit tanpa melakukan refresh atau logout.
- Dampak: Pengguna harus melakukan login ulang sehingga mengganggu kontinuitas operasional kasir dan pengujian QA. Proses pengujian yang sedang berlangsung dapat terinterupsi.
- Penyebab: Dugaan: persistensi sesi, masa berlaku token, mekanisme refresh token, atau konfigurasi session timeout.
- Prioritas: High | PIC perbaikan: FS — Dia / Stevan | PIC pengujian: Tata
- Bukti temuan: Screenshot sebelum dan sesudah refresh
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-003 — Network Error pada Edit dan Hapus Pengeluaran
- ID uji: UF-04; persiapan QA-010–QA-012 (Hanya pengeluaran)
- Komponen: Web — Rekap Pengeluaran
- Tanggal temuan: 16 Desember 2026
- Hasil diharapkan: Data pengeluaran dapat diedit dan dihapus sesuai tindakan pengguna.
- Hasil aktual: Muncul notifikasi Network Error saat mencoba Edit dan Hapus pengeluaran.
- Dampak: Edit/Hapus Banner Promosi Rp50.000 menghasilkan Network Error dan perubahan tanggal 24 menjadi 25 November 2026 gagal. Skenario terkait: QA-010–QA-012.
- Penyebab: Akar penyebab error belum terverifikasi saat temuan dicatat.
- Prioritas: High | PIC perbaikan: FS — Dia / Stevan | PIC pengujian: Tata
- Bukti temuan: UF-04_Network-Error_Edit-Hapus-Pengeluaran_20261216.webp
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-004 — Layanan AI utama tidak aktif saat Simulasi Fallback UI dinonaktifkan
- ID uji: UF-07; UF-09; AI-002; AI-005; AI-006; AI-014
- Komponen: Web / Integrasi AI — Analisis Bundling
- Tanggal temuan: 16 Desember 2026
- Hasil diharapkan: Pada lingkungan pengujian dengan layanan AI utama yang tersedia, sistem menghasilkan rekomendasi menggunakan layanan AI utama ketika Simulasi Fallback UI dinonaktifkan. Fallback digunakan ketika layanan utama tidak tersedia atau simulasi diaktifkan.
- Hasil aktual: Sistem menampilkan notifikasi 'Layanan AI tidak aktif, menampilkan rekomendasi cadangan' meskipun Simulasi Fallback UI dalam kondisi OFF. Sumber rekomendasi yang ditampilkan adalah db-smart-fallback. Halaman dan rekomendasi cadangan tetap dapat diakses.
- Dampak: Validasi model AI utama, kesesuaian strategi, periode data, ukuran paket, dan simulasi laba hanya dapat dilakukan pada hasil fallback.
- Penyebab: Dugaan: layanan AI utama tidak tersedia, konfigurasi lingkungan localhost, koneksi API, atau mekanisme pemilihan fallback.
- Prioritas: High | PIC perbaikan: AE / FS (koordinasi integrasi AI) | PIC pengujian: Tata
- Bukti temuan: TM-004_AI-Tidak-Aktif_Fallback-OFF_20261216.webp; AI-014_Fallback-Bundling-Aktif_20261216.webp
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-005 — Ukuran rekomendasi paket tidak sesuai parameter yang dipilih
- ID uji: UF-07; AI-006
- Komponen: Web / AI Bundling — Fallback
- Tanggal temuan: 17 Desember 2026
- Hasil diharapkan: Jumlah jenis menu pada rekomendasi sesuai parameter ukuran paket dan batasan sistem.
- Hasil aktual: Saat parameter Kombinasi 2 Menu dipilih, sistem menampilkan Paket 1 dengan empat komponen, Paket 2 berlabel Kombinasi 3 Menu, dan Paket 3 dengan dua menu.
- Dampak: Rekomendasi berpotensi tidak sesuai kebutuhan pengguna dan parameter analisis yang dipilih.
- Penyebab: Dugaan: parameter ukuran paket tidak diterapkan pada mekanisme fallback.
- Prioritas: Medium | PIC perbaikan: AE / FS | PIC pengujian: Tata
- Bukti temuan: AI-006a_Parameter-Bundling_20261217.webp; AI-006b_Hasil-Paket-1-2_20261217.webp
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-006 — Harga setelah promo sama dengan harga awal pada strategi Paling Laris
- ID uji: UF-07; AI-002
- Komponen: Web / AI Bundling — Fallback
- Tanggal temuan: 17 Desember 2026
- Hasil diharapkan: Harga rekomendasi mengikuti aturan diskon bundling yang berlaku. Deskripsi strategi Paling Laris menyebut diskon ringan sekitar 8%.
- Hasil aktual: Ketiga paket menampilkan harga awal dan harga setelah promo yang sama, masing-masing Rp26.000, Rp27.000, dan Rp19.000. Diskon yang ditampilkan adalah 0%.
- Dampak: Informasi promo berpotensi membingungkan pengguna dan memengaruhi interpretasi manfaat bundling.
- Penyebab: Dugaan: diskon strategi tidak diterapkan pada fallback atau pada paket di database.
- Prioritas: Medium | PIC perbaikan: AE / FS | PIC pengujian: Tata
- Bukti temuan: AI-006b_Hasil-Paket-1-2_20261217.webp; AI-006c_Hasil-Paket-2-3_20261217.webp
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-007 — Rekomendasi bundling tidak menyesuaikan strategi yang dipilih
- ID uji: UF-07; AI-002; AI-003; AI-004
- Komponen: Web / AI Bundling — Strategi
- Tanggal temuan: 17 Desember 2026
- Hasil diharapkan: Rekomendasi paket mengikuti strategi Paling Laris, Laris + Kurang Laku + Promo, atau Kurang Laku + Promo sesuai pilihan pengguna dan aturan sistem.
- Hasil aktual: Sistem menampilkan notifikasi layanan AI tidak aktif dan menggunakan db-smart-fallback. Tiga paket rekomendasi yang sama muncul pada variasi strategi yang teramati.
- Dampak: Pengguna belum memperoleh rekomendasi yang sesuai dengan tujuan strategi pemasaran dan parameter analisis yang dipilih.
- Penyebab: Dugaan: layanan AI utama tidak tersedia dan parameter strategi tidak diterapkan pada fallback.
- Prioritas: Medium | PIC perbaikan: AE / FS | PIC pengujian: Tata
- Bukti temuan: AI-004_KurangLaku_20261217-001420.png
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-008 — Rincian paket bundling dan simulasi keuntungan tidak ditampilkan
- ID uji: UF-07; AI-007; AI-008
- Komponen: Web / AI Bundling — Rincian dan Simulasi
- Tanggal temuan: 17 Desember 2026
- Hasil diharapkan: Rincian item, metrik analisis bundling, dan simulasi keuntungan dapat ditampilkan serta mengikuti asumsi HPP yang dipilih pengguna.
- Hasil aktual: Tombol Lihat Rincian membuka area detail paket, tetapi bagian tersebut kosong. Notifikasi Network Error muncul pada rangkaian pengujian. Perubahan HPP dari 60% menjadi 50% dapat dipilih, tetapi hasil simulasi laba tidak dapat diverifikasi.
- Dampak: Pengguna tidak dapat mengevaluasi rincian rekomendasi, metrik analisis, maupun estimasi keuntungan paket sebelum diterapkan.
- Penyebab: Dugaan: request API rincian bundling, data detail, atau perhitungan simulasi keuntungan.
- Prioritas: Medium | PIC perbaikan: AE / FS | PIC pengujian: Tata
- Bukti temuan: TM-008_ErrorRincian_20261217-001716.png
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-009 — Kendala penerapan paket rekomendasi bundling ke kasir
- ID uji: UF-07; AI-009
- Komponen: Web / Integrasi AI Bundling dan POS
- Tanggal temuan: 17 Desember 2026
- Hasil diharapkan: Paket rekomendasi dapat diterapkan ke kasir dan tersedia pada POS untuk digunakan dalam transaksi.
- Hasil aktual: Percobaan Terapkan ke Kasir dilaporkan mengalami Network Error. Keberhasilan penambahan paket rekomendasi pada POS belum dapat dibuktikan.
- Dampak: Integrasi rekomendasi bundling dengan operasional kasir belum dapat divalidasi sehingga manfaat rekomendasi belum terbukti dapat digunakan secara langsung.
- Penyebab: Dugaan: endpoint penerapan bundling atau integrasi backend dengan POS.
- Prioritas: High | PIC perbaikan: FS / AE | PIC pengujian: Tata
- Bukti temuan: TM-008_ErrorRincian_20261217-001716.png
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

### TM-010 — Indikasi ketidaksesuaian cakupan tanggal pada jawaban omzet asisten
- ID uji: UF-08; AI-011
- Komponen: Web / Asisten Si Ladziz — Akurasi Periode
- Tanggal temuan: 17 Desember 2026
- Hasil diharapkan: Asisten memberikan informasi omzet sesuai tanggal atau periode yang diminta pengguna serta menjelaskan keterbatasan apabila filter tersebut tidak didukung.
- Hasil aktual: Pada pertanyaan omzet tanggal 16 Desember 2026, asisten dalam Mode Lokal menjawab omzet Rp277.000 dari enam transaksi, pengeluaran Rp322.000, dan estimasi laba -Rp45.000. Nilai tersebut sama dengan Rekap Penjualan filter Semua, tanpa penjelasan cakupan tanggal.
- Dampak: Informasi keuangan berpotensi disalahartikan karena cakupan periode jawaban tidak jelas dan dapat memengaruhi keputusan operasional.
- Penyebab: Dugaan: interpretasi tanggal pada pertanyaan atau filter agregasi data Mode Lokal.
- Prioritas: High | PIC perbaikan: AE / FS | PIC pengujian: Tata
- Bukti temuan: AI-011_Omzet16Des_20261217-001928.png
- Pengujian ulang: 19 Desember 2026, hasil Lulus, reviewer Tata, bukti [folder bukti](https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing)
- Status akhir: Closed

## Hasil uji akurasi angka

Aturan: data uji yang sama untuk acuan dan sistem, data aktual dan sintetis tidak dicampur, biaya tidak diketahui bukan nol.

### Rekap web (QA-001–QA-015)
| ID uji | Skenario | Metrik | Filter / periode | Expected | Actual | Selisih | Status | Reviewer | Tanggal uji | Bukti |
|---|---|---|---|---|---|---|---|---|---|---|
| QA-001 | Seluruh periode | Omzet | Semua | Rp5.969.000 | Rp5.969.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1MkqOyTs0HblBSULA3NQNmlWdKNZDaoiB/view?usp=drive_link) |
| QA-002 | Seluruh periode | Biaya tercatat | Semua | Rp3.174.890 | Rp3.174.890 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1MkqOyTs0HblBSULA3NQNmlWdKNZDaoiB/view?usp=drive_link) |
| QA-003 | Seluruh periode | Estimasi laba | Semua | Rp2.794.110 | Rp2.794.110 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1MkqOyTs0HblBSULA3NQNmlWdKNZDaoiB/view?usp=drive_link) |
| QA-004 | Satu hari | Omzet | Hari ini | Rp132.000 | Rp132.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1NsIJNWGSMs_VB1ptow6-whRBWbUSKxik/view?usp=drive_link) |
| QA-005 | Satu hari | Biaya tercatat | Hari ini | Rp30.000 | Rp30.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1NsIJNWGSMs_VB1ptow6-whRBWbUSKxik/view?usp=drive_link) |
| QA-006 | Satu hari | Estimasi laba | Hari ini | Rp102.000 | Rp102.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1NsIJNWGSMs_VB1ptow6-whRBWbUSKxik/view?usp=drive_link) |
| QA-007 | Satu minggu | Omzet | Minggu ini | Rp479.000 | Rp479.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1QievQTV5jfHWzlJqEot2xYeHO3s5760-/view?usp=drive_link) |
| QA-008 | Satu minggu | Biaya tercatat | Minggu ini | Rp30.000 | Rp30.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1QievQTV5jfHWzlJqEot2xYeHO3s5760-/view?usp=drive_link) |
| QA-009 | Satu minggu | Estimasi laba | Minggu ini | Rp449.000 | Rp449.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1QievQTV5jfHWzlJqEot2xYeHO3s5760-/view?usp=drive_link) |
| QA-010 | Hanya pengeluaran | Omzet | 25 November 2026 | Rp0 | Rp0 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1RunvXVT8FXgkaKHf0iZNS_XHHOORW8jX/view?usp=drive_link) |
| QA-011 | Hanya pengeluaran | Biaya | 25 November 2026 | Rp50.000 | Rp50.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1RunvXVT8FXgkaKHf0iZNS_XHHOORW8jX/view?usp=drive_link) |
| QA-012 | Hanya pengeluaran | Estimasi laba | 25 November 2026 | -Rp50.000 | -Rp50.000 | 0 | Lulus | Tata | 19 Desember 2026 | [1](https://drive.google.com/file/d/1RunvXVT8FXgkaKHf0iZNS_XHHOORW8jX/view?usp=drive_link) |
| QA-013 | Hanya penjualan | Omzet | 17 Desember 2026 | Rp97.000 | Rp97.000 | 0 | Lulus | Tata | 17 Desember 2026 | [1](https://drive.google.com/file/d/1gdlSk3-hFZMY3OjrRUQsdu78U1PWeE_n/view?usp=drive_link) |
| QA-014 | Hanya penjualan | Biaya | 17 Desember 2026 | Rp0 | Rp0 | 0 | Lulus | Tata | 17 Desember 2026 | [1](https://drive.google.com/file/d/1gdlSk3-hFZMY3OjrRUQsdu78U1PWeE_n/view?usp=drive_link) |
| QA-015 | Hanya penjualan | Estimasi laba | 17 Desember 2026 | Rp97.000 | Rp97.000 | 0 | Lulus | Tata | 17 Desember 2026 | [1](https://drive.google.com/file/d/1gdlSk3-hFZMY3OjrRUQsdu78U1PWeE_n/view?usp=drive_link) |

### Streamlit (QA-019–QA-028)
| ID uji | Skenario | Metrik | Filter / periode | Expected | Actual | Selisih | Status | Reviewer | Tanggal uji | Bukti |
|---|---|---|---|---|---|---|---|---|---|---|
| QA-019 | Seluruh periode aktual | Omzet | 14–23 November 2026 | Rp5.490.000 | Rp5.490.000 | 0 | Lulus | Fatur | 16 Desember 2026 | [1](https://drive.google.com/file/d/1jpbLzVU5-kd2mv7hcQygzV7LfhWg2mGj/view?usp=sharing) |
| QA-020 | Seluruh periode aktual | Jumlah item terjual | 14–23 November 2026 | 652 item | 652 item | 0 | Lulus | Fatur | 16 Desember 2026 | [1](https://drive.google.com/file/d/1uUr1TPRTZ6MVzf_4cjs59M4mTTWDtHLU/view?usp=sharing) |
| QA-021 | Satu hari | Omzet | 18 November 2026 | Rp821.000 | Rp821.000 | 0 | Lulus | Fatur | 16 Desember 2026 | [1](https://drive.google.com/file/d/1QvW3ztZqQzX6IU8btVR-tgsin0fGJM1H/view?usp=drive_link) |
| QA-022 | Satu hari | Jumlah item terjual | 18 November 2026 | 99 item | 99 item | 0 | Lulus | Fatur | 16 Desember 2026 | [1](https://drive.google.com/file/d/1kSMroZiwsoLQ5QejXiLAsVjbWnJSOhyH/view?usp=drive_link) |
| QA-023 | Rentang tanggal | Omzet | 16–19 November 2026 | Rp3.042.000 | Rp3.042.000 | 0 | Lulus | Fatur | 16 Desember 2026 | [1](https://drive.google.com/file/d/1RUF63qIKlDek5A9v2-OpJmNj1SSFsZ8a/view?usp=sharing) |
| QA-024 | Rentang tanggal | Jumlah item terjual | 16–19 November 2026 | 362 item | 362 item | 0 | Lulus | Fatur | 16 Desember 2026 | [1](https://drive.google.com/file/d/1TiUmS3uj4JiX1CtP-rtTwZeQzlFwQUEj/view?usp=sharing) |
| QA-025 | Filter menu/kategori jika tersedia | Omzet | 14–23 November 2026; menu_id M013 | Rp660.000 | Rp660.000 | 0 | Lulus | Fatur | 17 Desember 2026 | [1](https://drive.google.com/file/d/1YYFDH6EDCYeDoc7JieCr7q3Nrb5x8gLn/view?usp=sharing) |
| QA-026 | Filter menu/kategori jika tersedia | Jumlah item terjual | 14–23 November 2026; menu_id M013 | 110 item | 110 item | 0 | Lulus | Fatur | 17 Desember 2026 | [1](https://drive.google.com/file/d/1sP0hC3yJssDB_vrwQHppTny1sr9OVxXZ/view?usp=sharing) |
| QA-027 | Periode tanpa catatan | Omzet | 15 November 2026 | Rp0 | Rp0 | 0 | Lulus | Fatur | 17 Desember 2026 | [1](https://drive.google.com/file/d/1NiR2b8mrCI6GBcVABhOZ_JnGksuUOoni/view?usp=sharing) |
| QA-028 | Periode tanpa catatan | Jumlah item terjual | 15 November 2026 | 0 item | 0 item | 0 | Lulus | Fatur | 17 Desember 2026 | [1](https://drive.google.com/file/d/1NiR2b8mrCI6GBcVABhOZ_JnGksuUOoni/view?usp=drive_link) |

Sumber acuan: `penjualan_harian_aktual.csv`, `pengeluaran_aktual.csv`, `master_menu.csv` (QA-025 dan QA-026), serta data uji satu sisi (hanya penjualan dan hanya pengeluaran). QA-016–QA-018 tidak digunakan.

## Hasil uji fitur

### Fitur web dan Streamlit (UF-01–UF-11)
| ID uji | Fitur | PIC | Lingkungan | Status | Tanggal uji | ID temuan | Bukti |
|---|---|---|---|---|---|---|---|
| UF-01 | Login/logout | Tata | Deployed Website | Lulus | 16 Desember 2026 | TM-002 | [1](https://drive.google.com/file/d/1XHVHtxYrwppmRFBpjTlD15g07ZP3C1rG/view?usp=drive_link) |
| UF-02 | POS tunai | Tata | Deployed Website | Lulus | 16 Desember 2026 |  | [1](https://drive.google.com/file/d/1O2lKuYoFBx0j2h363_Ws-jxj2oTkkkWN/view?usp=drive_link) |
| UF-03 | POS QRIS | Tata | Deployed Website | Lulus | 16 Desember 2026 |  | [1](https://drive.google.com/file/d/1w7B7uqBIuq_DyugmhfYDPPTrHDokWlFr/view?usp=drive_link) |
| UF-04 | Pengeluaran | Tata | Deployed Website | Lulus | 16 Desember 2026 | TM-002; TM-003 | [1](https://drive.google.com/file/d/1gx1SisNMCDwQN3cODQRtuPidoSNsx8oX/view?usp=drive_link) |
| UF-05 | Input tidak valid | Tata | Deployed Website | Lulus | 16 Desember 2026 |  | [1](https://drive.google.com/file/d/1J7KOPmGgXOlEgDNEEfjAT7P6UncyX0hy/view?usp=drive_link) |
| UF-06 | Inventori | Tata | Deployed Website | Lulus | 16 Desember 2026 |  | [1](https://drive.google.com/file/d/1L6S1zHJ8aAJySfpQsNUu9qywRfVcVH5Q/view?usp=drive_link) |
| UF-07 | AI Bundling | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-004; TM-005; TM-006; TM-007; TM-008; TM-009 | [1](https://drive.google.com/file/d/1ng1tlGtg60WnaP9lU33EtvUIbB1YoXGZ/view?usp=sharing) |
| UF-08 | Asisten Si Ladziz | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-010 | [1](https://drive.google.com/file/d/1DOzVXMX9UG1S5MhvPNB-BONLcV8golTu/view?usp=drive_link) |
| UF-09 | Fallback AI | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-004 | [1](https://drive.google.com/file/d/1UU53gGK8cnYnRmUzysUPbvC9qa2VOyQU/view?usp=sharing) |
| UF-10 | Streamlit filter kosong | Fatur | Streamlit Community Cloud | Lulus | 18 Desember 2026 |  | [1](https://drive.google.com/file/d/1mofA5icoccjzGBtZTgRlTdKX3rlOrwR6/view?usp=sharing) |
| UF-11 | Streamlit menu terlaris | Fatur | Streamlit Community Cloud | Lulus | 18 Desember 2026 |  | [1](https://drive.google.com/file/d/1S43K92Wvh-r1hsaiF2rCxCg9E0UreAL6/view?usp=sharing) |

### Analisis AI dan Tanya Si Ladziz (AI-001–AI-015)
| ID uji | Fitur | PIC | Lingkungan | Status | Tanggal uji | ID temuan | Bukti |
|---|---|---|---|---|---|---|---|
| AI-001 | Membuka Analisis AI | Tata / AE | Deployed Website | Lulus | 16 Desember 2026 |  | [1](https://drive.google.com/file/d/10qFoGXj-Op3ygIoiWP12zhr5ZruFUpJn/view?usp=sharing) [2](https://drive.google.com/file/d/1GJ2Y4Dl5qhqEmIxtu7x7KMY3S2s5-SXw/view?usp=drive_link) |
| AI-002 | Strategi Paling Laris | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-004; TM-006; TM-007 | [1](https://drive.google.com/file/d/171vdM72QADAjy5btjhBPAcrAjb7_Zloj/view?usp=sharing) |
| AI-003 | Strategi Laris + Kurang Laku | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-007 | [1](https://drive.google.com/file/d/171vdM72QADAjy5btjhBPAcrAjb7_Zloj/view?usp=sharing) |
| AI-004 | Strategi Kurang Laku + Promo | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-007 | [1](https://drive.google.com/file/d/1LPuGNMOQJTgOJrQnu7unyAkM-SSlOb82/view?usp=drive_link) |
| AI-005 | Mengubah periode data | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-004 | [1](https://drive.google.com/file/d/1nZPTU8jt0SOR0duqK-j5V7fTvQfO9i2D/view?usp=sharing) |
| AI-006 | Mengubah ukuran paket | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-004; TM-005 | [1](https://drive.google.com/file/d/1895hTuOu5GTCOFqYeDJkGi7zeUNCxcTt/view?usp=sharing) |
| AI-007 | Mengubah asumsi HPP | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-008 | [1](https://drive.google.com/file/d/1XmtCNRokugf5ktFEXDC2gQ0-z228VQ2n/view?usp=drive_link) |
| AI-008 | Membuka detail bundling | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-008 | [1](https://drive.google.com/file/d/1rNs5mOoMFvboHbV6vjtrDTxNKibHk8Hk/view?usp=drive_link) |
| AI-009 | Terapkan ke Kasir | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-009 | [1](https://drive.google.com/file/d/1Utnburex74miZJoILDft3YAO_mlxtl2o/view?usp=drive_link) |
| AI-010 | Membuka Tanya Si Ladziz | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 |  | [1](https://drive.google.com/file/d/1sjIBovE1OzTdgHMBG-TlIrWcEH2HhBmp/view?usp=drive_link) |
| AI-011 | Bertanya mengenai omzet | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 | TM-010 | [1](https://drive.google.com/file/d/1DOzVXMX9UG1S5MhvPNB-BONLcV8golTu/view?usp=drive_link) |
| AI-012 | Bertanya mengenai stok | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 |  | [1](https://drive.google.com/file/d/1H7rH917hYK7qzggRoel6FYXk9xlAnIgq/view?usp=drive_link) |
| AI-013 | Bertanya di luar topik | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 |  | [1](https://drive.google.com/file/d/1Rx2KwCKnUBUXpskPvbebtqNvUWkIZ8kL/view?usp=drive_link) |
| AI-014 | Fallback bundling | Tata / AE | Deployed Website | Lulus | 16 Desember 2026 | TM-004 | [1](https://drive.google.com/file/d/1UU53gGK8cnYnRmUzysUPbvC9qa2VOyQU/view?usp=sharing) |
| AI-015 | Fallback asisten | Tata / AE | Deployed Website | Lulus | 17 Desember 2026 |  | [1](https://drive.google.com/file/d/1pDLWTWqBBhmjG1IlELwTcJWT5hG4J9wo/view?usp=drive_link) |

## Ringkasan akhir
- Jumlah skenario lulus / gagal / belum diuji / terblokir:
  - Akurasi angka: 25 lulus / 0 gagal / 0 belum diuji / 0 terblokir (dari 25 skenario).
  - Uji fitur: 26 lulus / 0 gagal / 0 belum diuji / 0 terblokir (11 UF + 15 AI).
  - Temuan: 10 Closed dan 0 Open dari 10 temuan, seluruhnya lulus pengujian ulang pada 19 Desember 2026.
- Temuan terbuka dan keterbatasan:
  - Tidak ada temuan terbuka.
  - Estimasi laba adalah omzet dikurangi biaya tercatat, bukan laba bersih akuntansi.
  - UF-02, UF-04, UF-08, dan AI-011 diuji awal di localhost (16–17 Desember 2026).
  - Commit Streamlit belum terverifikasi. Jumlah transaksi dan cut-off dataset training AI, versi file, sheet, dan model aktif belum dikonfirmasi.
- Tautan CSV hasil QA: `docs/qa/hasil_uji_akurasi_data_dashboard.csv`
- Tautan bukti yang aman dibagikan: https://drive.google.com/drive/folders/17oObSky8pVlpgmGWy57h4fD2WQDtjFAW?usp=sharing
