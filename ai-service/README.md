# Dapur Laziz AI Service (FastAPI)

Layanan AI rekomendasi *bundling* menu berbasis **Market Basket Analysis** untuk UMKM **Ayam Geprek dan Celup Dapur Laziz**.

---

## 1. Permasalahan yang Diselesaikan
Pelaku UMKM kuliner sering kesulitan menentukan kombinasi paket (*bundling*) menu yang tepat untuk:
1. Meningkatkan rata-rata nilai transaksi (*Average Order Value*) dari menu-menu terlaris.
2. Mendorong penjualan menu yang kurang laku (*slow-moving*) melalui strategi *cross-selling* dan promo terukur.
3. Menghitung dampak potongan harga promo terhadap estimasi laba kotor dibandingkan penjualan normal tanpa promo, sekaligus menjaga aturan bisnis agar menu **Paket** yang sudah lengkap tidak dipecah menjadi satuan.

---

## 2. Sumber Data & Library yang Digunakan
* **Dataset**: `data/dummy_transaksi.csv` — Data transaksi detail harian Dapur Laziz (257 transaksi unik, 13 menu aktif, periode 14–23 November 2026) yang diselaraskan dengan skema tim Data Science (`data-science/dataset/data/transaksi_detail_sintetis.csv`).
* **Library & Framework**:
  * Python 3.11+ (`csv`, `json`, `collections.Counter`, `itertools.combinations`, `datetime`)
  * `fastapi` (>= 0.115.0) — REST API & dokumentasi interaktif Swagger/OpenAPI (`/docs`)
  * `uvicorn` (>= 0.32.0) — ASGI server

---

## 3. Evaluasi & Perbandingan 2 Model / Konfigurasi
Pengujian dilakukan menggunakan **Chronological Train/Test Split (80:20)** pada `data/dummy_transaksi.csv` (205 transaksi *train*, 52 transaksi *test*, 32 keranjang multi-item / 83 query uji *Leave-One-Out*) dengan metrik evaluasi pada **Top-3 (`@3`)**:

| Model / Konfigurasi | Hit Rate@3 (Accuracy) | Precision@3 | Recall@3 | F1-Score@3 | MRR |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Model 1: Popularity-Only Baseline** *(berdasarkan frekuensi terjual saja)* | `60.24%` (`0.6024`) | `0.2731` | `0.4137` | `0.3094` | `0.4137` |
| **Model 2: Market Basket Association** *(Support + Confidence + Lift)* | **`63.86%`** (`0.6386`) | **`0.2851`** | **`0.4538`** | **`0.3294`** | **`0.4438`** |

**Alasan Pemilihan Model Terbaik:**
**Market Basket Association (Model 2)** mengungguli *Popularity-Only Baseline* di seluruh metrik (`+3.62%` Hit Rate@3, `+0.0200` F1-Score@3, `+0.0301` MRR) karena mampu menangkap pola keterkaitan antar-item yang benar-benar dibeli bersamaan dalam satu keranjang (`Lift > 1`), bukan sekadar merekomendasikan menu paling laris secara global. Model 2 juga mendukung 3 strategi bisnis (`best_seller`, `mix_promo`, `slow_moving`), validasi aturan **Paket vs Satuan**, serta simulasi perbandingan laba **Promo vs Tanpa Promo**.

Notebook evaluasi mandiri untuk Google Colab tersedia di: `notebooks/evaluasi_bundling_ai_colab.ipynb`.

---

## 4. Struktur Folder
- `data/dummy_transaksi.csv` — Dataset transaksi dummy (257 transaksi unik, 13 menu).
- `bundling_model.py` — Implementasi algoritma *Market Basket Analysis*, aturan Paket vs Satuan, dan simulasi laba.
- `train_model.py` — Skrip training untuk menghasilkan artifact `artifacts/bundling_model.json`.
- `evaluate_model.py` — Skrip evaluasi metrik ranking (`Hit Rate@K`, `Precision@K`, `Recall@K`, `F1-Score@K`, `MRR`).
- `notebooks/evaluasi_bundling_ai_colab.ipynb` — Notebook Google Colab siap *Run All*.
- `app.py` — REST API FastAPI (`GET /health`, `GET /bundling`, `POST /retrain`, Swagger `/docs`).

---

## 5. Cara Menjalankan
1. Buat virtual environment & install dependensi:
   ```powershell
   cd ai-service
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. (Opsional) Latih ulang model:
   ```powershell
   python train_model.py
   ```
3. Jalankan server FastAPI di port `8000`:
   ```powershell
   uvicorn app:app --host 0.0.0.0 --port 8000 --reload
   ```
4. Dokumentasi interaktif Swagger dapat diakses di `http://localhost:8000/docs`.
5. Pastikan di `backend/.env` sudah terpasang:
   ```env
   AI_SERVICE_URL=http://localhost:8000
   ```
