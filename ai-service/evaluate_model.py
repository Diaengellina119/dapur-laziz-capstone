"""
Evaluate the Dapur Laziz Bundling AI model using a chronological Train/Test split
and Leave-One-Out Next-Item / Bundle Recommendation metrics:
- Hit Rate@K (Accuracy@K)
- Precision@K, Recall@K, F1-Score@K
- MRR (Mean Reciprocal Rank)
- Association Rule metrics (Support, Confidence, Lift)
"""

from __future__ import annotations

import json
from collections import Counter
from itertools import combinations
from pathlib import Path
from typing import Any

from bundling_model import BundlingRecommender

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "dummy_transaksi.csv"


def evaluate_model(k_values: tuple[int, ...] = (1, 3, 5)) -> dict[str, Any]:
    full_model = BundlingRecommender().fit_from_csv(DATA_PATH)
    txs = sorted(full_model.transactions, key=lambda t: (t["tanggal"], t["transaction_id"]))

    split_idx = int(len(txs) * 0.8)
    train_txs = txs[:split_idx]
    test_txs = txs[split_idx:]

    # Build pair association scores strictly from train_txs
    n_train = len(train_txs)
    single_counts: Counter[str] = Counter()
    pair_counts: Counter[tuple[str, str]] = Counter()

    for tx in train_txs:
        items = sorted(set(tx["items"]))
        for m in items:
            single_counts[m] += 1
        for a, b in combinations(items, 2):
            pair_counts[(a, b)] += 1

    def recommend_companions(seed_item: str, top_k: int) -> list[str]:
        scored: list[tuple[float, str]] = []
        seed_cnt = single_counts.get(seed_item, 0)
        for cand_id in full_model.menus:
            if cand_id == seed_item:
                continue
            pair = tuple(sorted((seed_item, cand_id)))
            co = pair_counts.get(pair, 0)
            sup = co / n_train if n_train else 0.0
            conf = co / seed_cnt if seed_cnt else 0.0
            cand_prob = single_counts.get(cand_id, 0) / n_train if n_train else 0.0
            lift = (conf / cand_prob) if cand_prob > 0 else 0.0
            score = sup * (1.0 + min(lift, 3.0)) * (0.5 + conf)
            # Tie-break by item popularity in train
            scored.append((score, single_counts.get(cand_id, 0), cand_id))
        scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
        return [x[2] for x in scored[:top_k]]

    # Evaluate on multi-item test baskets (Leave-One-Out per basket)
    multi_test = [tx for tx in test_txs if len(set(tx["items"])) >= 2]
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
                preds = recommend_companions(seed, k)
                pred_set = set(preds)
                tp = len(ground_truth & pred_set)

                hit = 1 if tp > 0 else 0
                prec = tp / k
                rec = tp / len(ground_truth)
                f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0

                rr = 0.0
                for rank, p in enumerate(preds, start=1):
                    if p in ground_truth:
                        rr = 1.0 / rank
                        break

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
        "ranking_metrics": results_by_k,
        "bundle_summary": bundle_summary,
    }


if __name__ == "__main__":
    report = evaluate_model()
    print(json.dumps(report, indent=2, ensure_ascii=False))

