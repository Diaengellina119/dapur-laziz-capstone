"""FastAPI service for Dapur Laziz AI Menu Bundling Recommendations."""

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Literal

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from bundling_model import BundlingRecommender

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "dummy_transaksi.csv"
ARTIFACT_PATH = BASE_DIR / "artifacts" / "bundling_model.json"

_state: dict[str, Any] = {"model": None}


def get_model() -> BundlingRecommender:
    if _state["model"] is None:
        if ARTIFACT_PATH.exists():
            _state["model"] = BundlingRecommender.load(ARTIFACT_PATH)
        else:
            model = BundlingRecommender().fit_from_csv(DATA_PATH)
            model.save(ARTIFACT_PATH)
            _state["model"] = model
    return _state["model"]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    get_model()
    yield


app = FastAPI(
    title="Dapur Laziz AI Bundling Service",
    description=(
        "REST API microservice berbasis FastAPI untuk rekomendasi paket bundling menu Dapur Ladziz "
        "menggunakan Market Basket Association Rule (Support, Confidence, Lift), validasi aturan "
        "Paket vs Satuan, serta simulasi perbandingan laba berbasis HPP.\n\n"
        "- Swagger UI interaktif tersedia di `/docs`\n"
        "- OpenAPI JSON schema tersedia di `/openapi.json`"
    ),
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    openapi_tags=[
        {"name": "Health", "description": "Cek kesiapan layanan dan metadata dataset/model aktif."},
        {"name": "Bundling", "description": "Generate rekomendasi paket bundling strategis dan simulasi laba."},
        {"name": "Model", "description": "Latih ulang artefak model bundling dari dataset transaksi CSV."},
    ],
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get(
    "/health",
    tags=["Health"],
    summary="Cek status layanan AI Bundling",
    description="Mengembalikan status service, nama tipe model aktif, jumlah transaksi, dan jumlah menu pada artefak.",
)
def health() -> dict[str, Any]:
    model = get_model()
    return {
        "status": "ok",
        "model_type": "market_basket_strategic_v2",
        "total_transactions": len(model.transactions),
        "total_menus": len(model.menus),
    }


@app.get(
    "/bundling",
    tags=["Bundling"],
    summary="Dapatkan rekomendasi paket bundling menu",
    description=(
        "Menghasilkan top-k paket bundling menu berdasarkan strategi bisnis (`best_seller`, `mix_promo`, "
        "`slow_moving`), periode analisis (1-365 hari), ukuran paket (2-6 menu), dan asumsi HPP (0.10-0.95). "
        "Input di luar batas otomatis ditolak FastAPI dengan status HTTP 422."
    ),
)
def get_bundling(
    period: int = Query(30, ge=1, le=365, description="Periode analisis dalam hari"),
    bundle_size: int = Query(2, ge=2, le=6, description="Jumlah menu per paket bundling"),
    top_k: int = Query(3, ge=1, le=10, description="Jumlah paket rekomendasi"),
    strategy: Literal["best_seller", "mix_promo", "slow_moving"] = Query(
        "best_seller",
        description="Strategi bundling: best_seller, mix_promo, atau slow_moving",
    ),
    hpp_ratio: float = Query(
        0.60,
        ge=0.10,
        le=0.95,
        description="Asumsi rasio HPP/modal terhadap harga jual normal (default 0.60 = 60%)",
    ),
) -> dict[str, Any]:
    model = get_model()
    recommendations = model.recommend(
        period=period,
        bundle_size=bundle_size,
        top_k=top_k,
        strategy=strategy,
        hpp_ratio=hpp_ratio,
    )
    return {
        "status": "ok",
        "model": "market_basket_strategic_v2",
        "period": period,
        "bundle_size": bundle_size,
        "strategy": strategy,
        "hpp_ratio": hpp_ratio,
        "recommendations": recommendations,
    }


@app.post(
    "/retrain",
    tags=["Model"],
    summary="Latih ulang model bundling dari CSV",
    description="Membaca ulang `data/dummy_transaksi.csv`, membangun ulang indeks keranjang, dan menyimpan `artifacts/bundling_model.json`.",
)
def retrain() -> dict[str, Any]:
    model = BundlingRecommender().fit_from_csv(DATA_PATH)
    model.save(ARTIFACT_PATH)
    _state["model"] = model
    return {
        "status": "ok",
        "message": "Model berhasil dilatih ulang.",
        "total_transactions": len(model.transactions),
        "total_menus": len(model.menus),
    }
