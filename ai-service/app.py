"""FastAPI service for Dapur Laziz AI Menu Bundling Recommendations."""

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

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
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, Any]:
    model = get_model()
    return {
        "status": "ok",
        "model_type": "market_basket_association_v1",
        "total_transactions": len(model.transactions),
        "total_menus": len(model.menus),
    }


@app.get("/bundling")
def get_bundling(
    period: int = Query(30, ge=1, le=365, description="Periode analisis dalam hari"),
    bundle_size: int = Query(2, ge=2, le=6, description="Jumlah menu per paket bundling"),
    top_k: int = Query(3, ge=1, le=10, description="Jumlah paket rekomendasi"),
) -> dict[str, Any]:
    model = get_model()
    recommendations = model.recommend(period=period, bundle_size=bundle_size, top_k=top_k)
    return {
        "status": "ok",
        "model": "market_basket_association_v1",
        "period": period,
        "bundle_size": bundle_size,
        "recommendations": recommendations,
    }


@app.post("/retrain")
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

