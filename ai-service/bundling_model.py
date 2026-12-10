"""
Market Basket Analysis & Bundling Recommendation Model for Dapur Laziz.

Uses Frequent Itemset Mining (Support, Confidence, Lift) over transaction
baskets to recommend optimal menu bundles of size 2..6.
"""

from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from datetime import datetime, timedelta
from itertools import combinations
from pathlib import Path
from typing import Any


def format_rp(amount: int) -> str:
    """Format integer amount as Indonesian Rupiah string like 'Rp14.000'."""
    return f"Rp{amount:,}".replace(",", ".")


def parse_rupiah(value: str | int | float) -> int:
    """Parse Indonesian formatted Rupiah string like '12.000' into integer 12000."""
    if isinstance(value, (int, float)):
        return int(value)
    cleaned = str(value).strip().replace(".", "").replace(",", "")
    return int(cleaned) if cleaned else 0


def shorten_menu_name(name: str) -> str:
    """Create a concise display name for bundle titles."""
    return (
        name.replace(" (Hemat + Nasi + Sambal + Lalapan)", " Hemat")
        .replace(" (Sedang + Nasi + Sambal + Lalapan)", " Sedang")
        .replace(" (Jumbo + Nasi + Sambal + Lalapan)", " Jumbo")
        .replace(" (saja)", "")
        .strip()
    )


class BundlingRecommender:
    """Association-rule & co-occurrence based menu bundling model."""

    def __init__(self) -> None:
        self.menus: dict[str, dict[str, Any]] = {}
        self.transactions: list[dict[str, Any]] = []
        self.max_date: datetime | None = None
        self.trained_at: str | None = None

    def fit_from_csv(self, csv_path: str | Path) -> "BundlingRecommender":
        """Load transaction detail CSV and build menu catalog + basket index."""
        path = Path(csv_path)
        if not path.exists():
            raise FileNotFoundError(f"Dataset tidak ditemukan: {path}")

        baskets: dict[str, dict[str, Any]] = {}
        menus: dict[str, dict[str, Any]] = {}
        menu_sold_qty: Counter[str] = Counter()

        with path.open("r", encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            for row in reader:
                trn_id = row["transaction_id"].strip()
                tgl_str = row["tanggal"].strip()
                tgl = datetime.strptime(tgl_str, "%Y-%m-%d")
                menu_id = row["menu_id"].strip()
                nama_menu = row["nama_menu"].strip()
                kategori = row["kategori_menu"].strip()
                ukuran = row["ukuran"].strip()
                harga = parse_rupiah(row["harga_satuan_rp"])
                qty = int(row["jumlah_terjual"])

                if menu_id not in menus:
                    menus[menu_id] = {
                        "menu_id": menu_id,
                        "nama_menu": nama_menu,
                        "short_name": shorten_menu_name(nama_menu),
                        "kategori_menu": kategori,
                        "ukuran": ukuran,
                        "harga": harga,
                    }
                menu_sold_qty[menu_id] += qty

                if trn_id not in baskets:
                    baskets[trn_id] = {
                        "transaction_id": trn_id,
                        "tanggal": tgl_str,
                        "hari": row["hari"].strip(),
                        "items": set(),
                    }
                baskets[trn_id]["items"].add(menu_id)

                if self.max_date is None or tgl > self.max_date:
                    self.max_date = tgl

        for mid, info in menus.items():
            info["total_sold"] = menu_sold_qty[mid]

        self.menus = menus
        self.transactions = [
            {**b, "items": sorted(b["items"])} for b in baskets.values()
        ]
        self.trained_at = datetime.utcnow().isoformat() + "Z"
        return self

    def save(self, artifact_path: str | Path) -> Path:
        """Persist trained model data (menus & baskets) as JSON."""
        out = Path(artifact_path)
        out.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "model_type": "market_basket_association_v1",
            "trained_at": self.trained_at,
            "max_date": self.max_date.strftime("%Y-%m-%d") if self.max_date else None,
            "total_transactions": len(self.transactions),
            "total_menus": len(self.menus),
            "menus": self.menus,
            "transactions": self.transactions,
        }
        out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return out

    @classmethod
    def load(cls, artifact_path: str | Path) -> "BundlingRecommender":
        """Load persisted model artifact."""
        path = Path(artifact_path)
        payload = json.loads(path.read_text(encoding="utf-8"))
        model = cls()
        model.menus = payload["menus"]
        model.transactions = payload["transactions"]
        model.trained_at = payload.get("trained_at")
        if payload.get("max_date"):
            model.max_date = datetime.strptime(payload["max_date"], "%Y-%m-%d")
        return model

    def _filter_transactions(self, period: int) -> list[dict[str, Any]]:
        if not self.transactions or self.max_date is None:
            return []
        cutoff = self.max_date - timedelta(days=max(0, period - 1))
        cutoff_str = cutoff.strftime("%Y-%m-%d")
        filtered = [t for t in self.transactions if t["tanggal"] >= cutoff_str]
        return filtered if filtered else self.transactions

    def recommend(
        self,
        period: int = 30,
        bundle_size: int = 2,
        top_k: int = 3,
    ) -> list[dict[str, Any]]:
        """
        Generate top-k menu bundling recommendations of exact `bundle_size`.

        Returns items matching the backend/frontend contract:
        { id, title, badge, reason, price, isTop, items, metrics }
        """
        baskets = self._filter_transactions(period)
        n_tx = len(baskets)
        if n_tx == 0:
            return []

        single_counts: Counter[str] = Counter()
        subset_counts: Counter[tuple[str, ...]] = Counter()
        pair_or_k_counts: Counter[tuple[str, ...]] = Counter()

        for tx in baskets:
            items = sorted(set(tx["items"]))
            for m in items:
                single_counts[m] += 1
            if bundle_size > 2 and len(items) >= bundle_size - 1:
                for sub in combinations(items, bundle_size - 1):
                    subset_counts[sub] += 1
            if len(items) >= bundle_size:
                for comb in combinations(items, bundle_size):
                    pair_or_k_counts[comb] += 1

        candidates: list[dict[str, Any]] = []
        for comb, count in pair_or_k_counts.items():
            support = count / n_tx
            expected_support = 1.0
            for m in comb:
                expected_support *= max(single_counts[m] / n_tx, 1e-9)
            lift = support / expected_support if expected_support > 0 else 1.0

            # Best confidence among rules (comb \ {x}) -> {x}
            best_conf = 0.0
            for target in comb:
                antecedent = tuple(m for m in comb if m != target)
                ant_count = (
                    single_counts[antecedent[0]]
                    if len(antecedent) == 1
                    else subset_counts.get(antecedent, 0)
                )
                if ant_count > 0:
                    best_conf = max(best_conf, count / ant_count)

            # Diversity bonus: reward bundles spanning multiple menu categories
            categories = {self.menus[m]["kategori_menu"] for m in comb if m in self.menus}
            diversity_bonus = 1.0 + 0.12 * max(0, len(categories) - 1)

            score = support * (1.0 + min(lift, 3.0)) * (0.5 + best_conf) * diversity_bonus
            candidates.append(
                {
                    "comb": comb,
                    "count": count,
                    "support": support,
                    "confidence": best_conf,
                    "lift": lift,
                    "score": score,
                }
            )

        # Sort by composite AI score, then frequency count
        candidates.sort(key=lambda x: (x["score"], x["count"]), reverse=True)

        # Fallback if dataset has fewer baskets of size >= bundle_size
        if len(candidates) < top_k:
            popular_ids = [m for m, _ in single_counts.most_common()]
            existing = {c["comb"] for c in candidates}
            for comb in combinations(popular_ids[:8], bundle_size):
                sorted_comb = tuple(sorted(comb))
                if sorted_comb not in existing:
                    candidates.append(
                        {
                            "comb": sorted_comb,
                            "count": 0,
                            "support": 0.0,
                            "confidence": 0.0,
                            "lift": 1.0,
                            "score": 0.0,
                        }
                    )
                    existing.add(sorted_comb)
                if len(candidates) >= top_k:
                    break

        results: list[dict[str, Any]] = []
        for idx, cand in enumerate(candidates[:top_k]):
            comb = cand["comb"]
            menu_objs = [self.menus[m] for m in comb if m in self.menus]
            short_names = [m["short_name"] for m in menu_objs]
            normal_price = sum(m["harga"] for m in menu_objs)

            # Apply ~10% bundling discount rounded down to nearest Rp1.000
            discounted = int((normal_price * 0.90) // 1000 * 1000)
            bundle_price = max(3000, discounted if discounted < normal_price else normal_price - 1000)
            hemat = max(0, normal_price - bundle_price)

            if cand["count"] > 0:
                reason = (
                    f"Dibeli bersamaan pada {cand['count']} dari {n_tx} transaksi "
                    f"(support {cand['support']*100:.1f}%, confidence {cand['confidence']*100:.1f}%, "
                    f"lift {cand['lift']:.2f}x). Hemat {format_rp(hemat)} "
                    f"dari harga normal {format_rp(normal_price)}."
                )
            else:
                reason = (
                    f"Kombinasi menu terlaris dalam {period} hari terakhir. "
                    f"Hemat {format_rp(hemat)} dari harga normal {format_rp(normal_price)}."
                )

            results.append(
                {
                    "id": idx + 1,
                    "title": f"Paket Bundling: {' + '.join(short_names)}",
                    "badge": "Rekomendasi AI Terbaik" if idx == 0 else "Kombinasi AI",
                    "reason": reason,
                    "price": bundle_price,
                    "normal_price": normal_price,
                    "isTop": idx == 0,
                    "items": [
                        {
                            "menu_id": m["menu_id"],
                            "nama_menu": m["nama_menu"],
                            "harga": m["harga"],
                            "kategori": m["kategori_menu"],
                        }
                        for m in menu_objs
                    ],
                    "metrics": {
                        "co_occurrence": cand["count"],
                        "total_transactions": n_tx,
                        "support": round(cand["support"], 4),
                        "confidence": round(cand["confidence"], 4),
                        "lift": round(cand["lift"], 4),
                    },
                }
            )

        return results

