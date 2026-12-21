# Dapur Laziz — Capstone A26-CS240

Dapur Laziz adalah aplikasi POS untuk membantu UMKM mencatat penjualan dan pengeluaran, memantau ringkasan keuangan, serta mengeksplorasi rekomendasi bundling dan asisten AI.

## Akses aplikasi

- [Website POS](https://dapur-laziz-capstone-lrc7.vercel.app/)
- [Dashboard analisis data](https://dapur-laziz-capstone-xxbk8bptue8ddpbzwj7mma.streamlit.app/)

## Dokumentasi proyek

Folder [docs/](./docs/) menyimpan panduan penggunaan, dokumen acuan proyek, dan bukti Quality Assurance (QA).

```text
docs/
├── qa/
│   ├── hasil_uji_akurasi_data_dashboard.csv
│   ├── log_temuan_dan_perbaikan.md
│   └── evidence/
│       ├── web/
│       ├── streamlit/
│       └── retest/
├── manual-book/
│   └── Manual_Book_Dapur_Ladziz.pdf
├── kesepakatan.docx
├── kesepakatan_text.txt
├── project_plan.docx
├── project_plan.pdf
└── plan_text.txt
```

### Quality Assurance

| Berkas atau folder | Isi |
| --- | --- |
| [Hasil uji akurasi data dashboard](./docs/qa/hasil_uji_akurasi_data_dashboard.csv) | Catatan hasil perbandingan data yang diharapkan dan hasil pengujian dashboard. |
| [Log temuan dan perbaikan](./docs/qa/log_temuan_dan_perbaikan.md) | Daftar temuan, tindak lanjut, dan status perbaikan yang tercatat. |
| [Web](./docs/qa/evidence/web/) | Screenshot pengujian website POS dan fitur AI. |
| [Streamlit](./docs/qa/evidence/streamlit/) | Screenshot dashboard dan bukti pendukung validasi data. |
| [Retest](./docs/qa/evidence/retest/) | Bukti terkait temuan dan tindak lanjut pengujian ulang. Periksa status pada log untuk mengetahui hasil terakhir. |

### Panduan dan acuan

- [Manual Book Dapur Ladziz](./docs/manual-book/Manual_Book_Dapur_Ladziz.pdf) menjelaskan cara menggunakan fitur aplikasi.
- [Kesepakatan proyek](./docs/kesepakatan.docx) dan [versi teks](./docs/kesepakatan_text.txt) memuat acuan kesepakatan tim.
- [Project Plan PDF](./docs/project_plan.pdf), [DOCX](./docs/project_plan.docx), dan [versi teks](./docs/plan_text.txt) memuat rencana proyek.

## Struktur kode

- [frontend/](./frontend/) — antarmuka web React dan Vite.
- [backend/](./backend/) — API Node.js dan Express yang terhubung ke PostgreSQL.
- [ai-service/](./ai-service/) — layanan rekomendasi bundling.
- [data-science/](./data-science/) — data dan dokumentasi pengolahan data.

