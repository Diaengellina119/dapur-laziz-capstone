"""
Evaluate and compare Dapur Laziz Bundling AI models using a chronological
80/20 Train/Test split and Leave-One-Out Top-K recommendation metrics:
- Accuracy@K (Hit Rate@K)
- Precision@K, Recall@K, F1-Score@K
- MRR (Mean Reciprocal Rank)
- Association Rule metrics (Support, Confidence, Lift)
"""

from __future__ import annotations

import json
import math
from collections import Counter
from itertools import combinations
from pathlib import Path
from typing import Any, Callable

from bundling_model import BundlingRecommender

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "dummy_transaksi.csv"


def _evaluate_recommender(
    recommend_fn: Callable[[str, int], list[str]],
    multi_test: list[dict[str, Any]],
    k_values: tuple[int, ...],
) -> dict[int, dict[str, float]]:
    """Compute Leave-One-Out Hit Rate, Precision, Recall, F1, and MRR for a recommender."""
    results_by_k: dict[int, dict[str, float]] = {}

    for k in k_values:
        hits = 0
        precisions: list[float] = []
        recalls: list[float] = []
        f1s: list[float] = []
        rrs: list[float] = []
        total_evals = 0

        for tx in multi_test:
            items = sorted(set(tx["items"]))
            for seed in items:
                ground_truth = set(items) - {seed}
                preds = recommend_fn(seed, k)
                tp = len(ground_truth & set(preds))

                hit = 1 if tp > 0 else 0
                prec = tp / k
                rec = tp / len(ground_truth)
                f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
                rr = next((1.0 / rank for rank, pred in enumerate(preds, start=1) if pred in ground_truth), 0.0)

                hits += hit
                precisions.append(prec)
                recalls.append(rec)
                f1s.append(f1)
                rrs.append(rr)
                total_evals += 1

        results_by_k[k] = {
            "total_queries": total_evals,
            "accuracy_hit_rate": round(hits / total_evals, 4) if total_evals else 0.0,
            "precision": round(sum(precisions) / total_evals, 4) if total_evals else 0.0,
            "recall": round(sum(recalls) / total_evals, 4) if total_evals else 0.0,
            "f1_score": round(sum(f1s) / total_evals, 4) if total_evals else 0.0,
            "mrr": round(sum(rrs) / total_evals, 4) if total_evals else 0.0,
        }

    return results_by_k


def evaluate_model(k_values: tuple[int, ...] = (1, 3, 5)) -> dict[str, Any]:
    full_model = BundlingRecommender().fit_from_csv(DATA_PATH)
    txs = sorted(full_model.transactions, key=lambda t: (t["tanggal"], t["transaction_id"]))

    split_idx = int(len(txs) * 0.8)
    train_txs = txs[:split_idx]
    test_txs = txs[split_idx:]

    # Build item and pair frequencies strictly from train_txs (zero test leakage)
    n_train = len(train_txs)
    single_counts: Counter[str] = Counter()
    pair_counts: Counter[tuple[str, str]] = Counter()

    for tx in train_txs:
        items = sorted(set(tx["items"]))
        for m in items:
            single_counts[m] += 1
        for a, b in combinations(items, 2):
            pair_counts[(a, b)] += 1

    def _pair_stats(seed_item: str, cand_id: str) -> tuple[int, float, float, float]:
        co = pair_counts.get(tuple(sorted((seed_item, cand_id))), 0)
        seed_cnt = single_counts.get(seed_item, 0)
        cand_cnt = single_counts.get(cand_id, 0)
        sup = co / n_train if n_train else 0.0
        conf = co / seed_cnt if seed_cnt else 0.0
        cand_prob = cand_cnt / n_train if n_train else 0.0
        lift = (conf / cand_prob) if cand_prob > 0 else 0.0
        return co, sup, conf, lift

    def recommend_assoc(seed_item: str, top_k: int) -> list[str]:
        scored: list[tuple[float, int, str]] = []
        for cand_id in full_model.menus:
            if cand_id == seed_item:
                continue
            _, sup, conf, lift = _pair_stats(seed_item, cand_id)
            score = sup * (1.0 + min(lift, 3.0)) * (0.5 + conf)
            scored.append((score, single_counts.get(cand_id, 0), cand_id))
        scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
        return [x[2] for x in scored[:top_k]]

    def recommend_popularity(seed_item: str, top_k: int) -> list[str]:
        cands = [cand_id for cand_id in full_model.menus if cand_id != seed_item]
        cands.sort(key=lambda cid: (single_counts.get(cid, 0), cid), reverse=True)
        return cands[:top_k]

    def recommend_cosine(seed_item: str, top_k: int) -> list[str]:
        seed_cnt = single_counts.get(seed_item, 0)
        scored: list[tuple[float, int, str]] = []
        for cand_id in full_model.menus:
            if cand_id == seed_item:
                continue
            co = pair_counts.get(tuple(sorted((seed_item, cand_id))), 0)
            cand_cnt = single_counts.get(cand_id, 0)
            sim = co / math.sqrt(seed_cnt * cand_cnt) if (seed_cnt > 0 and cand_cnt > 0) else 0.0
            scored.append((sim, cand_cnt, cand_id))
        scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
        return [x[2] for x in scored[:top_k]]

    def recommend_lift_only(seed_item: str, top_k: int) -> list[str]:
        scored: list[tuple[float, int, str]] = []
        for cand_id in full_model.menus:
            if cand_id == seed_item:
                continue
            co, _, _, lift = _pair_stats(seed_item, cand_id)
            scored.append((lift, co, cand_id))
        scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
        return [x[2] for x in scored[:top_k]]

    multi_test = [tx for tx in test_txs if len(set(tx["items"])) >= 2]
    model_specs = {
        "market_basket_assoc": recommend_assoc,
        "global_popularity_baseline": recommend_popularity,
        "item_cosine_cf": recommend_cosine,
        "lift_only": recommend_lift_only,
    }
    model_comparison = {
        name: _evaluate_recommender(fn, multi_test, k_values)
        for name, fn in model_specs.items()
    }
    results_by_k = model_comparison["market_basket_assoc"]

    # Bundle-level metrics on full model
    bundle_summary = {}
    for size in (2, 3, 4):
        recs = full_model.recommend(period=30, bundle_size=size, top_k=3)
        bundle_summary[f"bundle_size_{size}"] = [
            {
                "title": r["title"],
                "price": r["price"],
                "metrics": r["metrics"],
            }
            for r in recs
        ]

    return {
        "dataset": {
            "total_transactions": len(txs),
            "train_transactions": len(train_txs),
            "test_transactions": len(test_txs),
            "multi_item_test_baskets": len(multi_test),
            "total_menus": len(full_model.menus),
        },
        "selected_model": "market_basket_assoc",
        "ranking_metrics": results_by_k,
        "model_comparison": model_comparison,
        "bundle_summary": bundle_summary,
    }


if __name__ == "__main__":
    report = evaluate_model()
    print(json.dumps(report, indent=2, ensure_ascii=False))

