# Dapur Laziz AI Service (FastAPI)

Layanan AI rekomendasi *bundling* menu berbasis **Market Basket Analysis (Support, Confidence, Lift)** untuk Dapur Laziz.

## Struktur
- `data/dummy_transaksi.csv` — Dataset transaksi dummy (257 transaksi unik, 13 menu).
- `bundling_model.py` — Implementasi algoritma Association Rule / Co-occurrence.
- `train_model.py` — Skrip training & evaluasi untuk menghasilkan artifact `artifacts/bundling_model.json`.
- `app.py` — REST API FastAPI (`GET /health`, `GET /bundling`, `POST /retrain`).

## Cara Menjalankan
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
4. Pastikan di `backend/.env` sudah terpasang:
   ```env
   AI_SERVICE_URL=http://localhost:8000
   ```

