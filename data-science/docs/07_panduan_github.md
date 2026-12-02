# Panduan GitHub untuk Tata

Repository: https://github.com/Diaengellina119/dapur-laziz-capstone

## Status penyimpanan pada audit ini

**Commit dan PR belum dibuat.** Percobaan membuat branch ditolak koneksi GitHub dengan pesan `403 Resource not accessible by integration`. Browser alternatif belum masuk ke akun GitHub. Berkas rilis sudah siap dan panduan di bawah dapat digunakan untuk unggah manual.

Untuk unggahan pertama, gunakan langkah unggah manual dengan nama branch `data/tata-minggu1-2`. Bagian “Melihat hasil commit dan PR” digunakan sesudah commit berhasil dibuat.

## Memahami tiga istilah

**Branch** adalah jalur pengerjaan, misalnya `data/tata-minggu1-2`. **Commit** menyimpan satu kumpulan perubahan beserta pesan. **Pull request (PR)** mengajukan perubahan branch untuk ditinjau sebelum digabung ke `main`. Membuat commit pada branch belum memasukkan berkas ke `main`.

Paket ini disiapkan untuk satu commit yang menambahkan folder `data-science/`. Tautan dari README utama dapat ditambahkan kemudian sesuai petunjuk MULAI_DI_SINI.txt. Periksa tautan commit/PR yang diberikan pada hasil pekerjaan sebelum mengunggah: jika sudah ada di branch tersebut, tidak perlu mengunggahnya lagi.

## Berkas yang perlu berada di repository

Seluruh folder `data-science/` dalam paket rilis: docs, input, notebooks, scripts, dataset dan evidence. Folder dataset berisi CSV final, kamus data, log, manifest dan validasi. Workbook lima sheet adalah sumber awal; CSV sintetis merupakan hasil pengolahan lanjut.

Jangan menambahkan notebook 10.000 versi lama sebagai dataset aktif, file duplikat bernama `(1)`, ZIP mentah yang isinya sudah diekstrak, atau semua workbook revisi terdahulu. Bukti notebook Colab asli sudah diberi nama jelas pada evidence/.

## Melihat hasil commit dan PR yang sudah dibuat

1. Buka repository dan masuk ke akun GitHub yang memiliki akses tim.
2. Klik pilihan branch di atas daftar berkas, yang biasanya bertuliskan `main`.
3. Pilih `data/tata-minggu1-2`. Buka folder `data-science`, lalu README.
4. Buka dokumen audit, business questions, notebook dan CSV. Beberapa CSV besar mungkin perlu dibuka melalui tombol Raw/Download.
5. Klik tab Pull requests, buka PR paket data Tata. Tab **Files changed** menampilkan berkas yang ditambahkan; tab **Commits** menampilkan pesan dan riwayat commit.
6. Setelah peninjauan tim, anggota yang berwenang dapat memilih **Merge pull request** lalu **Confirm merge**. Jika tombol tidak tersedia, periksa status pemeriksaan/aturan repository atau minta pengelola repository melakukan merge.
7. Kembali ke tab Code dan pilih branch main untuk melihat hasil setelah merge. Jangan melakukan unggah ulang hanya karena berkas belum terlihat pada main sebelum merge.

## Caption commit

Judul:
```text
feat(data): lengkapi output Tata minggu 1-2 dan validasi 11112 pesanan
```

Deskripsi:
```text
Tambahkan dokumen identifikasi masalah, peran data, BQ, dan kontrak DS-AE.
Sertakan workbook awal, notebook Colab, generator, dan CSV 11.112 pesanan sintetis.
Pulihkan 104 tanggal penjualan aktual dan 71 tanggal pengeluaran dari ID sumber.
Lengkapi kamus data, dokumentasi wrangling, dan pemeriksaan seluruh CSV.
Validasi: 55 pemeriksaan generator dan 80 audit independen lulus.
```

Pesan commit menjelaskan perubahan, bukan ucapan seperti “upload tugas” saja. Untuk perubahan berikutnya, tulis pesan sesuai perubahan baru; jangan menyalin angka validasi lama bila hasilnya berbeda.

## Cara unggah manual pertama kali atau pembaruan berikutnya

1. Unduh dan ekstrak `Paket_Tata_Minggu1_2_Siap_GitHub.zip`. Di dalamnya ada folder `data-science/` dan petunjuk `MULAI_DI_SINI.txt`. Pertahankan susunan folder.
2. Buka repository → tab Code. Mulai dari main terbaru, lalu buat branch baru melalui pilihan branch, untuk unggahan pertama bernama `data/tata-minggu1-2` (pembaruan berikutnya dapat memakai `data/tata-perbaikan-tanggal`).
3. Pada lokasi folder yang sesuai, pilih **Add file → Upload files**.
4. Tarik berkas/folder dari komputer ke halaman unggah. Bila mulai dari root repository, tarik folder `data-science` agar susunannya tetap benar. Jangan menarik folder pembungkus ZIP sehingga terbentuk folder bertingkat yang salah.
5. Periksa daftar jalur berkas sebelum melanjutkan. Untuk perubahan kecil, unggah hanya berkas yang diperbarui; pastikan lokasi dan namanya sama dengan berkas tujuan.
6. Isi Commit message dan deskripsi opsional. Pastikan branch yang dipilih benar, lalu klik **Commit changes** atau **Propose changes**, sesuai tampilan GitHub.
7. Pilih **Compare & pull request**. Pastikan **base: main** dan **compare: branch pekerjaanmu**.
8. Isi judul dan penjelasan perubahan beserta hasil validasi. Klik **Create pull request**.
9. Periksa tab Files changed. Setelah review tim dan seluruh pemeriksaan yang diwajibkan selesai, lanjutkan proses merge sesuai hak aksesmu.

GitHub membatasi unggah melalui browser hingga 25 MiB per berkas dan 100 berkas sekali unggah. Semua berkas paket ini berada di bawah batas tersebut. Jika tombol atau istilah berubah sedikit, ikuti nama tindakan yang setara.

## Cara menyimpan notebook setelah menjalankan Colab

1. Jalankan notebook perbaikan hingga akhir dan pastikan semua pemeriksaan lulus.
2. Unduh notebook melalui File → Download → Download .ipynb, serta ZIP hasil.
3. Ekstrak ZIP, periksa manifest dan jumlah pesanan, kemudian tempatkan CSV dan dokumentasinya pada lokasi yang konsisten.
4. Buat commit baru untuk hasil sesi baru. Jangan mengubah label SINTETIS menjadi AKTUAL.
5. Dokumentasikan perubahan parameter, sumber, versi lingkungan atau hasil; simpan bukti Colab dengan nama yang menunjukkan sesi/versinya.

## Referensi resmi

- GitHub Docs, [Adding a file to a repository](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), diakses 2 Desember 2026.
- GitHub Docs, [Creating a pull request](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request), diakses 2 Desember 2026.
- GitHub Docs, [Merging a pull request](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request), diakses 2 Desember 2026.
