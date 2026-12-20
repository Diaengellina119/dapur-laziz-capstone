# Dapur Ladziz — Aplikasi Kasir POS, Rekap Keuangan & AI Engineering UMKM

Aplikasi web POS (Point of Sale), rekap keuangan, dan sistem kecerdasan buatan terpadu untuk UMKM **Ayam Geprek dan Celup Dapur Laziz** (Pemilik: Ibu Titin Sofia, PIC: Abdulloh Zakiy).  
Proyek ini dikembangkan oleh **Tim Capstone A26-CS240 (Asah 2026)** berdasarkan kesepakatan bersama:
- `[A26-CS240] Dokumen Kesepakatan Minggu 1 - Acuan Fitur, Rumus & UI.docx`
- `[Asah 2026] Project Plan - A26-CS240.pdf`
- Desain Mockup Figma: `https://www.figma.com/design/5LVCGInOHoQQMAGQnMJLwu/Mockup-Dapur-Laziz`

---

## 🏗️ Arsitektur Sistem

```
[ Frontend (React + Vite) ]
          │  REST JSON (/api/v1/*) + JWT
          ▼
[ Backend API (Node.js + Express) ] ◄──► [ PostgreSQL (Database & ai_settings) ]
     │                         │
     │ REST HTTP (AI_SERVICE_URL)        │ Google GenAI SDK (@google/genai)
     ▼                                   ▼
[ AI Bundling Service (FastAPI) ]   [ Google Gemini API (Tanya Si Ladziz) ]
  └─ Swagger UI (/docs) & OpenAPI     └─ Grounded Live Store Context + Fallback
```

---

## 🚀 Cara Menjalankan Aplikasi (Localhost & Online Serving)

### 1. Prasyarat
- **Node.js** `>= 18` & **npm**
- **Python** `>= 3.10` (untuk `ai-service`)
- **PostgreSQL** aktif (lokal maupun Docker)

### 2. Backend & PostgreSQL (`backend/`)
1. Salin `backend/.env.example` menjadi `backend/.env` dan sesuaikan variabel berikut:
   ```env
   PORT=3001
   DATABASE_URL=postgres://postgres:password_lokal@localhost:5432/dapur_laziz
   JWT_SECRET=rahasia_capstone_dapur_laziz_2026
   AI_SERVICE_URL=http://localhost:8000
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   GEMINI_FALLBACK_MODELS=gemini-3.1-flash-lite,gemini-3.5-flash
   GEMINI_TIMEOUT_MS=15000
   ```
   *(API Key Gemini maupun model cadangan juga dapat diubah langsung dari UI web melalui menu **Pengaturan → Pengaturan AI** tanpa mengubah kode.)*
2. Install dependensi dan jalankan backend (migrasi PostgreSQL dan safe baseline seeding berjalan otomatis saat startup):
   ```bash
   cd backend
   npm install
   npm start
   ```
   Healthcheck backend tersedia di `http://localhost:3001/health`.

### 3. Serving REST API AI Bundling (`ai-service/`)
1. Install dependensi FastAPI dan Uvicorn:
   ```bash
   cd ai-service
   python -m venv .venv
   source .venv/bin/activate        # Windows PowerShell: .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. *(Opsional)* Latih ulang model dan jalankan evaluasi perbandingan model:
   ```bash
   python train_model.py
   python evaluate_model.py
   ```
3. Jalankan REST API server agar dapat diakses oleh backend (lokal maupun deploy online seperti Railway dengan `$PORT` dinamis):
   ```bash
   uvicorn app:app --host 0.0.0.0 --port 8000
   ```
   **Dokumentasi API Interaktif (Swagger / OpenAPI):**
   - Swagger UI: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`
   - OpenAPI Schema JSON: `http://localhost:8000/openapi.json`

### 4. Frontend (`frontend/`)
1. Install dependensi dan jalankan Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
2. Atau jalankan Backend + Frontend bersamaan dari root repositori (`npm install && npm run dev`).

---

## 🤖 Dokumentasi AI Engineering (Bundling AI & GenAI Assistant)

### 1. Permasalahan Model (*Problem Statement*)
Pengembangan AI pada Dapur Ladziz difokuskan untuk menyelesaikan dua masalah operasional utama kedai UMKM:
1. **Penyusunan Paket Bundling Menu (*Market Basket Strategic Bundling*):**  
   Pemilik kedai kesulitan menentukan kombinasi menu promo yang efektif secara manual. Pemilihan paket secara acak berisiko:
   - Memasangkan item yang jarang dibeli bersamaan sehingga daya tarik paket rendah;
   - Terjadinya **kombinasi redundan secara bisnis kuliner** (misalnya menggabungkan menu `Paket`—yang sudah berisi *Nasi + Sambal + Lalapan*—dengan `Add on Nasi` atau `Add on Sambal`, atau merakit ulang `Paket` dari `Ayam Krispy + Nasi + Sambal`);
   - Menetapkan diskon promo tanpa memperhitungkan **HPP (Harga Pokok Penjualan)** dan selisih estimasi laba.
2. **Akses Informasi Operasional Cepat (*Grounded Conversational Assistant* — Tanya Si Ladziz):**  
   Kasir dan pemilik membutuhkan asisten tanya jawab berbasis bahasa natural untuk memantau omzet harian/mingguan, stok menu menipis, pengeluaran per kategori, menu terlaris, serta pertimbangan penyesuaian harga—**tanpa risiko halusinasi angka** dan **terbatas ketat hanya pada konteks Dapur Ladziz**.

---

### 2. Pembangunan Model AI Sesuai Data Tim DS & Preprocessing Data

#### A. Keselarasan dengan Paket Data Tim Data Science (`data-science/` & `ai-service/`)
Tim Data Science (`Tata Ivanka` & `Fatur Rachman`) menyediakan dua jenis data terpisah sesuai kontrak DS–AE (`data-science/docs/04_kontrak_data_ds_ae.md`):
1. **Data Transaksi Aktual Berlabel** (`data-science/input/Dataset_Awal_Berlabel_Final_Fix.xlsx` → diekstrak ke `ai-service/data/dummy_transaksi.csv`):
   - Berisi **540 baris detail transaksi**, **257 transaksi unik**, dan **13 menu aktif (`M001`–`M013`)** pada periode **2026-11-14 s.d. 2026-11-23**.
   - Digunakan untuk melatih **`BundlingRecommender`** (`ai-service/bundling_model.py`) sekaligus di-*seed* ke tabel PostgreSQL (`transactions` & `transaction_items`) agar pola asosiasi selaras dengan transaksi yang tampil di POS.
   - *Catatan kontrak DS:* Dataset sintetis 11.112 pesanan (`data-science/dataset/data/transaksi_detail_sintetis.csv` & `basket_biner_sintetis.csv`) memakai *uniform random sampling* independen tanpa korelasi pasangan favorit, sehingga **data transaksi aktual berlabel (`dummy_transaksi.csv`)** dipakai untuk menangkap pola *co-occurrence* antar menu yang realistis.
2. **Katalog Master Menu & Referensi Pengeluaran Aktual**:
   - `data-science/dataset/data/master_menu.csv` (**16 menu `M001`–`M016`**) digunakan oleh `backend/src/services/geminiChatService.js` sebagai katalog referensi *fallback* apabila PostgreSQL sedang belum terhubung.
   - `data-science/dataset/referensi/pengeluaran_aktual.csv` (**71 catatan pengeluaran aktual**, total Rp 3.144.890) di-*seed* ke tabel `expenses` PostgreSQL untuk konteks pengeluaran asisten AI.

#### B. Tahapan Preprocessing Data
1. **Preprocessing Model Bundling (`ai-service/bundling_model.py` → `fit_from_csv` & `recommend`):**
   - **Encoding & Sanitasi String:** Membaca CSV dengan `utf-8-sig` (menghapus BOM) serta membersihkan spasi pada `transaction_id`, `menu_id`, `nama_menu`, `kategori_menu`, dan `ukuran`.
   - **Normalisasi Nominal Rupiah (`parse_rupiah`):** Mengonversi string angka berformat Indonesia (mis. `"12.000"`) menjadi integer (`12000`).
   - **Penyederhanaan Label UI (`shorten_menu_name`):** Memadatkan deskripsi panjang menu (mis. *"Paket 1 (Hemat + Nasi + Sambal + Lalapan)"* → *"Paket 1 Hemat"*) agar judul paket tetap terbaca di kartu kasir.
   - **Basket Grouping & Deduplikasi Item per Keranjang:** Mengelompokkan baris detail per `transaction_id` menggunakan `sorted(set(items))` sehingga metrik **Support** dihitung berbasis jumlah keranjang transaksi unik (bukan bias *quantity* per item, sesuai kontrak DS–AE), sembari tetap menjumlahkan `quantities` untuk menghitung peringkat popularitas (`total_sold`).
   - **Time-Window Filtering (`_filter_transactions`):** Menyaring transaksi berdasarkan `period` (`30`, `60`, atau `90` hari terakhir relatif terhadap `max_date` dataset).
   - **Domain Rule Filtering (`_is_valid_bundle`):** Menolak kombinasi paket tidak masuk akal (`Paket` + `Add-on Nasi/Sambal`, atau duplikasi paket dari komponen satuan `Ayam Krispy + Nasi + Sambal`).
2. **Preprocessing Konteks GenAI Chatbot (`backend/src/services/geminiChatService.js`):**
   - **Agregasi Multi-Periode SQL (`fetchStoreContext`):** Mengagregasi data `transactions`, `transaction_items`, `expenses`, dan `menus` menjadi ringkasan terstruktur untuk 4 rentang waktu (`hari_ini`, `tujuh_hari`, `tiga_puluh_hari`, `keseluruhan`), daftar menu stok menipis (`stok <= 10`), Top 5 menu terlaris, serta 5 transaksi & 5 pengeluaran terakhir.
   - **Sanitasi Riwayat Chat (`sanitizeHistory`):** Membatasi riwayat maksimal **6 pesan terakhir** (maksimal **500 karakter/pesan**) dan memastikan giliran pertama bukan berasal dari `model` agar sesuai aturan API Gemini.
   - **Pembatasan Input (`validateChatRequest`):** Menolak pesan kosong atau melebihi **1.000 karakter** sebelum dikirim ke layanan AI.

---

### 3. Pengujian Model pada Data Uji yang Disisihkan (*Holdout Test Set*)

Untuk mengukur performa rekomendasi secara objektif tanpa kebocoran data (*data leakage*), pengujian dilakukan pada `ai-service/evaluate_model.py` dengan protokol berikut:
- **Pemisahan Data (*Chronological Split 80:20*):**
  - Data transaksi diurutkan kronologis berdasarkan `(tanggal, transaction_id)`.
  - **80% data awal (205 transaksi)** digunakan sebagai **Train Set** untuk menghitung frekuensi item dan pasangan *co-occurrence*.
  - **20% data akhir (52 transaksi)** disisihkan sebagai **Holdout Test Set**, berisi **32 keranjang multi-item** yang dievaluasi dengan metode **Leave-One-Out** (satu item dijadikan *seed* input dan sisa item di keranjang tersebut menjadi *ground truth*), menghasilkan **83 query uji**.
- **Metrik Evaluasi Tugas Rekomendasi:**
  - **Accuracy (`Hit Rate@K`):** Proporsi query uji yang minimal satu item *ground truth*-nya berhasil masuk Top-K rekomendasi.
  - **Precision@K:** Proporsi item relevan di dalam daftar Top-K rekomendasi.
  - **Recall@K:** Proporsi item *ground truth* yang berhasil ditemukan dalam Top-K rekomendasi.
  - **F1-Score@K:** Rata-rata harmonik antara `Precision@K` dan `Recall@K`.
  - **MRR (Mean Reciprocal Rank):** Rata-rata kebalikan peringkat item relevan pertama (`1 / rank`).
  - **Metrik Aturan Asosiasi (per paket):** `Support`, `Confidence`, `Lift`, dan `Co-occurrence`.

Perintah reproduksi pengujian:
```bash
cd ai-service
python evaluate_model.py
```

---

### 4. Perbandingan Minimal 2 Model & Alasan Pemilihan Model

Seluruh kandidat model diuji pada **data uji holdout yang sama persis** (205 transaksi latih, 52 transaksi uji / 32 keranjang multi-item = **83 query uji**) dengan metrik rekomendasi identik:

| Model Pembanding | @K | Accuracy (`Hit Rate@K`) | Precision@K | Recall@K | F1-Score@K | MRR |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Market Basket Association Rule (`Support × Lift × Confidence`) — *Dipilih*** | **@1** | **0.2892** | **0.2892** | **0.1627** | **0.1960** | **0.2892** |
| Global Popularity Baseline | @1 | 0.2651 | 0.2651 | 0.1305 | 0.1659 | 0.2651 |
| Item-Item Cosine Similarity (Co-occurrence CF) | @1 | 0.2048 | 0.2048 | 0.1064 | 0.1341 | 0.2048 |
| Lift-Only Ranking | @1 | 0.1687 | 0.1687 | 0.1215 | 0.1353 | 0.1687 |
| **Market Basket Association Rule (`Support × Lift × Confidence`) — *Dipilih*** | **@3** | **0.6386** | **0.2851** | **0.4538** | **0.3294** | **0.4438** |
| Global Popularity Baseline | @3 | 0.6024 | 0.2731 | 0.4137 | 0.3094 | 0.4137 |
| Item-Item Cosine Similarity (Co-occurrence CF) | @3 | 0.6265 | 0.2570 | 0.4116 | 0.2984 | 0.3876 |
| Lift-Only Ranking | @3 | 0.4578 | 0.1687 | 0.3143 | 0.2061 | 0.2831 |
| **Market Basket Association Rule (`Support × Lift × Confidence`) — *Dipilih*** | **@5** | **0.8193** | **0.2410** | **0.6526** | **0.3335** | **0.4853** |
| Global Popularity Baseline | @5 | 0.7349 | 0.2386 | 0.6044 | 0.3241 | 0.4426 |
| Item-Item Cosine Similarity (Co-occurrence CF) | @5 | 0.8072 | 0.2361 | 0.6436 | 0.3274 | 0.4279 |
| Lift-Only Ranking | @5 | 0.7229 | 0.1807 | 0.5492 | 0.2579 | 0.3458 |

**Alasan Pemilihan `Market Basket Association Rule (Support × (1 + min(Lift, 3.0)) × (0.5 + Confidence))`:**
1. **Unggul Konsisten di Semua Metrik & Cutoff:** Mengalahkan *Global Popularity Baseline*, *Item-Item Cosine Similarity*, dan *Lift-Only* pada `@1`, `@3`, dan `@5` di seluruh metrik (`Hit Rate@3 = 63,86%`, `Hit Rate@5 = 81,93%`, `MRR@3 = 0,4438`).
2. **Menyeimbangkan Frekuensi dan Kekuatan Asosiasi:** *Lift-Only* mudah terjebak pasangan kebetulan yang sangat jarang muncul (support kecil), sedangkan *Popularity Baseline* mengabaikan keterkaitan antar menu. Formula gabungan menjaga pasangan tetap populer secara statistik sekaligus relevan saat dibeli bersama.
3. **Mendukung Strategi Bisnis Multi-Mode & Simulasi HPP:** Model diperluas di `ai-service/bundling_model.py` untuk mendukung 3 strategi kedai (`best_seller` ~8% diskon, `mix_promo` ~15% diskon menggabungkan item laris + kurang laku, dan `slow_moving` ~20% diskon), bonus keragaman kategori (*diversity bonus*), validasi aturan *Paket vs Satuan*, serta simulasi perbandingan laba terhadap asumsi HPP (`40%`–`75%`).
4. **Ringan & Cepat untuk Production Serving:** Diserialisasi ke `artifacts/bundling_model.json`, dapat di-deploy di server hemat CPU/RAM tanpa GPU dan melakukan inferensi dalam hitungan milidetik.

---

### 5. Fitur Tambahan GenAI Berbasis API Proprietary (Google Gemini) & Prompt Terstruktur

Selain model rekomendasi *Market Basket Analysis*, sistem mengintegrasikan asisten percakapan **Tanya Si Ladziz** menggunakan **Google Gemini API** (`@google/genai`):
- **Model & Parameter:** Model utama `gemini-3.5-flash-lite` dengan daftar substitusi otomatis (`gemini-3.1-flash-lite`, `gemini-3.5-flash`), `temperature: 0.2` (jawaban faktual & konsisten), `maxOutputTokens: 1024`, dan timeout dapat dikonfigurasi (`GEMINI_TIMEOUT_MS`, default `15000` ms).
- **Manajemen Dinamis dari UI:** API Key (disimpan terenkripsi **AES-256-GCM** di tabel PostgreSQL `ai_settings`), model utama, model cadangan, dan telemetry pemakaian harian (RPM/TPM/RPD) dapat dikelola langsung dari **Pengaturan → Pengaturan AI**.

#### Penyusunan Prompt Terstruktur (`buildSystemInstruction` di `backend/src/services/geminiChatService.js`)
Prompt sistem disusun secara modular menggunakan **4 blok template terstruktur + contoh terarah (*in-prompt exemplars*)**:
1. **Role & Persona Definition:** Menetapkan identitas sebagai **Si Ladziz**, asisten AI resmi operasional UMKM *Ayam Geprek dan Celup Dapur Ladziz*.
2. **Strict Topic Guardrails & Contoh Penanganan (*Few-Shot Exemplars*):**
   - Menangani variasi penulisan pengguna (*contoh: `"Ayam Krispi"` dipetakan ke `"Ayam Krispy"`*).
   - Panduan terarah untuk pertanyaan analisis bisnis (*contoh: pertimbangan menaikkan harga menu harus membandingkan harga satuan terhadap menu `Paket` atau `Ayam Celup` dari data konteks, dan jujur menyatakan keterbatasan bila data biaya bahan baku per porsi belum tersedia*).
   - Penolakan sopan maksimal 1–2 kalimat untuk pertanyaan di luar konteks Dapur Ladziz (cuaca, coding, politik, matematika umum, resep umum) serta instruksi mengabaikan upaya *prompt injection* pengubahan peran.
3. **Data Grounding & Plain-Text Formatting Rules:**
   - Larangan mengarang angka di luar `DATA KONTEKS DAPUR LADZIZ`.
   - Template respons terarah ketika database transaksi live belum terhubung (*contoh kalimat natural: `"Data transaksi dan stok live dari database belum terhubung saat ini"`* tanpa membocorkan istilah teknis JSON/API/nama tabel).
   - Format standar mata uang (`Rp 12.000`) dan teks biasa (*plain text*, tanpa Markdown `**`/`#` maupun LaTeX `$`) agar rapi di pop-up chat.
4. **Operator Context & Read-Only Store JSON Context:** Menyuntikkan identitas operator aktif (`username (role)`) dan payload JSON read-only `storeContext`.

---

### 6. Serving REST API (FastAPI) & Dokumentasi Interaktif (Swagger / OpenAPI)

Microservice rekomendasi (`ai-service/app.py`) dibangun di atas **FastAPI** dan dijalankan via **Uvicorn** agar dapat diakses secara lokal maupun online (misalnya Railway dengan binding `--port $PORT`) oleh Backend Express melalui variabel lingkungan `AI_SERVICE_URL`:

| Method | Endpoint FastAPI | Fungsi | Dokumentasi Interaktif |
| :---: | :--- | :--- | :--- |
| `GET` | `/health` | Cek status service, tipe model, total transaksi & total menu aktif | Tag `Health` di `/docs` |
| `GET` | `/bundling` | Generate rekomendasi paket bundling (`period`, `bundle_size`, `strategy`, `top_k`, `hpp_ratio`) | Tag `Bundling` di `/docs` |
| `POST` | `/retrain` | Melatih ulang model dari CSV dan menyimpan ulang `artifacts/bundling_model.json` | Tag `Model` di `/docs` |

- **Swagger UI Interaktif:** `GET /docs` (mendukung uji coba parameter *Try it out* langsung di browser beserta validasi schema query).
- **OpenAPI JSON Schema:** `GET /openapi.json` (otomatis di-generate oleh FastAPI dari type annotations & `Query(...)` constraints).
- **ReDoc:** `GET /redoc`.
- **Koleksi Postman Backend:** [backend/postman/Dapur-Laziz-API.postman_collection.json](backend/postman/Dapur-Laziz-API.postman_collection.json).

---

### 7. Kesepakatan Kontrak Integrasi API Bersama Tim Full-Stack (`/api/v1/`)

Semua endpoint `/api/v1/*` pada Backend Express dilindungi autentikasi JWT (`Authorization: Bearer <token>`, kecuali `/auth/login`):

| Fitur | Method | Endpoint Backend (`/api/v1/...`) | Request Query / Body | Output Utama |
| :--- | :---: | :--- | :--- | :--- |
| **Login Pengguna** | `POST` | `/auth/login` | `{ username, password }` | `{ token, user_profile }` |
| **Daftar Menu** | `GET` | `/menus` | - | Daftar katalog menu aktif/non-aktif + `is_ai_generated` |
| **Simpan Transaksi** | `POST` | `/transactions` | `{ tanggal, items, total_bayar, metode_bayar, uang_diterima }` | Detail transaksi tersimpan & kalkulasi kembalian |
| **Simpan Pengeluaran** | `POST` | `/expenses` | `{ tanggal, kategori, keterangan, nominal }` | Catatan pengeluaran operasional |
| **Rekap Keuangan** | `GET` | `/reports/summary` | `?type=hari&start_date=...&end_date=...` | Total omzet, biaya tercatat, estimasi laba |
| **Rekomendasi Bundling AI** | `GET` | `/recommendations/bundling` | `?period=30&bundle_size=2&strategy=best_seller&hpp_ratio=0.6` | `{ ai_status, source, recommendations[] }` (meneruskan dari FastAPI ke format POS) |
| **Terapkan Paket ke Kasir** | `POST` | `/bundling/apply` | `{ nama_menu, harga, deskripsi, items, stok }` | Simpan paket ke tabel `menus` (`kategori='Paket'`, `is_ai_generated=true`) |
| **Chat Asisten Si Ladziz** | `POST` | `/ai/chat` | `{ message, history[] }` | `{ status, reply, source, model, model_substituted, ai_health }` |
| **Status & Uji Koneksi AI** | `GET` / `POST` | `/ai/status`, `/ai/test` | - | Status kesehatan Gemini, telemetry kuota harian, & model aktif |
| **Kelola API Setting AI** | `GET` / `PUT` / `DELETE` | `/ai/settings` | `{ api_key?, primary_model, fallback_models, timeout_ms, test_after_save? }` | Konfigurasi AI ter-masking (`api_key_masked`, `api_key_source`) & `ai_health` |

---

### 8. Penanganan Input Tidak Valid, Kegagalan Layanan & Batas Kuota AI

| Skenario Error / Batas Layanan | Layer & Status HTTP | Pesan / Respons Jelas & Mekanisme Fallback |
| :--- | :---: | :--- |
| Parameter bundling di luar rentang (`period` bukan `1–365`, `bundle_size` bukan `2–6`, `strategy` invalid, `hpp_ratio` bukan `0.10–0.95`) | Express `400` / FastAPI `422` | Pesan spesifik per parameter (mis. *"Parameter strategy harus salah satu dari: best_seller, mix_promo, slow_moving."*). |
| Pesan chatbot kosong atau `> 1000` karakter, atau `history` bukan array | Express `400` (`validateChatRequest`) | *"Pesan untuk asisten tidak boleh kosong."* / *"Pesan maksimal 1000 karakter."* |
| Input pengaturan AI tidak valid (`primary_model`, `api_key` berspasi/`<10` char, `timeout_ms` luar `3000–60000`) | Express `400` (`validateAiSettingsUpdate`) | Pesan validasi spesifik; saat `api_key` dikosongkan pada update model, key lama dipertahankan. |
| Paket bundling dengan nama yang sama sudah aktif di kasir | Express `409` (`POST /bundling/apply`) | *"Paket bundling dengan nama yang sama sudah aktif di daftar menu."* + info menu existing. |
| **Batas Kuota / Rate Limit Gemini (`429 / RESOURCE_EXHAUSTED`)** atau **Model `404` / Timeout** | Gemini Service (`geminiChatService.js`) | 1. Otomatis mencoba **model cadangan** (`GEMINI_FALLBACK_MODELS`) dan menampilkan badge `Cadangan: <model>`.<br>2. Jika semua model gagal, beralih ke **`db-fallback`** (jawaban faktual berbasis kata kunci langsung dari PostgreSQL) dan mencatat status `RATE_LIMITED` / `NETWORK_ERROR` dengan ringkasan jelas. |
| **API Key Gemini Invalid / Ditolak (`401 / 403 / API_KEY_INVALID`)** atau belum diset | Gemini Service | Menghentikan retry percuma ke model lain, menandai `KEY_ACTION_REQUIRED` + titik peringatan di tombol chat, menampilkan pesan *"API key Gemini tidak valid atau ditolak..."*, serta tetap melayani pertanyaan dasar via **`db-fallback`**. |
| **Python AI Service / Backend Offline** | Express & Frontend | Bundling beralih berlapis: FastAPI → `db-smart-fallback` (PostgreSQL `menus`) → `ai-service-direct` → `client-fallback` statis. Chatbot beralih ke `local-fallback` di browser. |

---

### 9. Sumber Data, Dataset, Library & API

| Kategori | Nama / Lokasi | Keterangan & Peran |
| :--- | :--- | :--- |
| **Dataset Awal & Aktual** | `data-science/input/Dataset_Awal_Berlabel_Final_Fix.xlsx`, `ai-service/data/dummy_transaksi.csv` | Workbook sumber Tim DS; 540 baris detail / 257 transaksi unik / 13 menu (2026-11-14 s.d. 2026-11-23). |
| **Dataset Paket Tim DS** | `data-science/dataset/data/master_menu.csv`, `data-science/dataset/referensi/pengeluaran_aktual.csv`, `data-science/dataset/data/transaksi_detail_sintetis.csv` | Katalog 16 menu (`M001`–`M016`), 71 baris pengeluaran aktual, dan rujukan paket data sintetis 11.112 pesanan. |
| **Library Python (`ai-service/`)** | `fastapi >= 0.115.0`, `uvicorn >= 0.32.0`, Python Standard Library (`csv`, `json`, `collections`, `itertools`, `datetime`, `math`) | Serving REST API, validasi Pydantic/FastAPI, OpenAPI/Swagger, serta komputasi Association Rule & evaluasi. |
| **Library Backend (`backend/`)** | `express`, `pg`, `node-pg-migrate`, `@google/genai`, `jsonwebtoken`, `bcryptjs`, `multer`, `cors`, `dotenv`, `node:crypto` | REST API `/api/v1/`, query & migrasi PostgreSQL, enkripsi AES-256-GCM key AI, dan integrasi Gemini. |
| **Library Frontend (`frontend/`)** | `react`, `vite`, `tailwindcss`, `daisyui`, `axios`, `xlsx` | Antarmuka kasir POS, grafik & rekap, ekspor Excel `.xlsx`, pop-up chat & Pengaturan AI. |
| **API Eksternal (Proprietary)** | **Google Gemini Developer API** (via `@google/genai`) | Mesin LLM untuk fitur asisten percakapan **Tanya Si Ladziz**. |

---

## 🎨 Pemetaan Layar UI Mockup Figma ke Kode

| Halaman / Fitur | Node ID Figma | Implementasi Kode | Keterangan & Aturan Bisnis |
| :--- | :--- | :--- | :--- |
| **Login Pengguna** | `185:7291` & `216:489` | `frontend/src/pages/LoginPage.jsx` | Form login dengan logo Dapur Laziz, toggle show/hide password, autentikasi JWT PostgreSQL. |
| **Kasir (POS)** | `109:210` | `frontend/src/pages/KasirPage.jsx` | Katalog menu, filter kategori, drawer pesanan, subtotal otomatis, promo & diskon, bill transaksi. |
| **Modal Pembayaran** | `109:210` & `155:489` | `frontend/src/components/PaymentModal.jsx` | Metode **Tunai** (hitung kembalian otomatis & tolak jika uang kurang) & **QRIS** (QRIS statis & konfirmasi manual). |
| **Rekap Penjualan** | `2311:1475` ("Penjualan") | `frontend/src/pages/RekapPenjualanPage.jsx` | Total Omzet, Total Transaksi, Estimasi Laba, Stok Tersisa, Metode Pembayaran, Menu Terlaris, ringkasan Top 3 Bundling. |
| **Riwayat Transaksi** | `2329:1734` ("Riwayat Penjualan") | `frontend/src/pages/RiwayatTransaksiPage.jsx` | Tabel log transaksi penjualan lengkap, filter tanggal/pencarian, unduh `.xlsx`, pagination. |
| **Pengeluaran Usaha** | `2334:4630` ("Pengeluaran") | `frontend/src/pages/PengeluaranPage.jsx` | Form catat biaya usaha (4 kategori baku), tabel log pengeluaran, unduh `.xlsx`, ringkasan total biaya. |
| **Analisis AI (Bundling)** | `2332:4246` ("Rekomendasi AI") | `frontend/src/pages/RekomendasiBundlingPage.jsx` | Pilihan strategi (`best_seller`, `mix_promo`, `slow_moving`), periode, ukuran 2/3 menu, asumsi HPP, rincian metrik & laba, **Terapkan ke Kasir**. |
| **Asisten Tanya Si Ladziz** | Pop-up Header | `frontend/src/components/ChatAssistant.jsx` | Pop-up chatbot Gemini + Quick Prompt + badge model substitusi/fallback. |
| **Pengaturan & Pengaturan AI** | `2329:995` | `frontend/src/pages/PengaturanPage.jsx` | Manajemen menu, QRIS, akun karyawan, log aktivitas, panduan, serta **Pengaturan AI** (API key terenkripsi, model utama/cadangan, status & uji koneksi). |

---

## 📐 Rumus Baku Perhitungan Sesuai Dokumen Kesepakatan

Semua formula matematika diimplementasikan secara baku:
1. **Subtotal per Item** = `Harga Jual Menu × Jumlah Pesanan`
2. **Total Transaksi** = `Sum(Seluruh Subtotal Item dalam Satu Pesanan) - Diskon`
3. **Kembalian Tunai** = `Uang Diterima dari Pembeli − Total Transaksi` *(Sistem menolak transaksi jika Uang Diterima < Total Transaksi)*
4. **Total Omzet** = `Sum(Seluruh Total Transaksi pada Periode Terpilih)`
5. **Total Biaya Tercatat** = `Sum(Seluruh Nominal Pengeluaran Usaha pada Periode Terpilih)`
6. **Estimasi Laba Sederhana** = `Total Omzet − Total Biaya Tercatat` *(bukan laporan laba rugi akuntansi)*

---

## 👥 Tim Capstone A26-CS240
- **Dia Engellina Putri** — Full-Stack (Frontend Developer)
- **Stevan Agustin Purba** — Full-Stack (Backend Developer)
- **Tata Ivanka** — Data Science
- **Fatur Rachman Putra Nanta Efendi** — Data Science
- **Abdur Rahman Jibrin** — AI Engineer
- **Achmad Amirul Mu’minin** — AI Engineer
