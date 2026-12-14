"""
Market Basket Analysis & Strategic Bundling Recommendation Model for Dapur Laziz.

Supports 3 bundling strategies:
1. best_seller  : Combines top-selling menus with a light bundle discount (~10%).
2. mix_promo    : Pairs top-selling anchor menus with slow-moving menus + stronger promo (~18%).
3. slow_moving  : Bundles slow-moving menus with clearance promo (~22%) to boost sell-through.

Enforces Paket vs Satuan rules:
- Existing 'Paket' menus (already include Nasi + Sambal + Lalapan) are kept intact.
- Never pairs a 'Paket' menu with redundant 'Add on Nasi' or 'Add on Sambal'.
- Never reconstructs an existing 'Paket' from standalone Ayam Krispy + Nasi + Sambal.

Computes Profit Comparison (Promo vs Tanpa Promo) using configurable HPP ratio.
"""

from __future__ import annotations

import csv
import json
from collections import Counter
from datetime import datetime, timedelta
from itertools import combinations
from pathlib import Path
from typing import Any, Literal

StrategyType = Literal["best_seller", "mix_promo", "slow_moving"]

REDUNDANT_WITH_PAKET_IDS = {"M010", "M011", "M012"}  # Sambal Merah, Sambal Hijau, Add on Nasi
KRISPY_SOLO_IDS = {"M001", "M002", "M003"}


def format_rp(amount: int) -> str:
    """Format integer amount as Indonesian Rupiah string like 'Rp14.000'."""
    sign = "-" if amount < 0 else ""
    return f"{sign}Rp{abs(amount):,}".replace(",", ".")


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
    """Association-rule & strategic bundling recommendation model."""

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
                        "quantities": {},
                    }
                baskets[trn_id]["items"].add(menu_id)
                baskets[trn_id]["quantities"][menu_id] = (
                    baskets[trn_id]["quantities"].get(menu_id, 0) + qty
                )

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
            "model_type": "market_basket_strategic_v2",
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

    def _is_valid_bundle(self, comb: tuple[str, ...]) -> bool:
        """
        Enforce Paket vs Satuan business rules:
        1. If bundle contains a 'Paket' menu, do not pair it with Add-on Nasi or Sambal
           (already included inside Paket).
        2. Do not reconstruct an existing Paket from standalone Ayam Krispy + Nasi + Sambal.
        """
        comb_set = set(comb)
        has_paket = any(
            self.menus.get(m, {}).get("kategori_menu") == "Paket" for m in comb_set
        )
        if has_paket and (comb_set & REDUNDANT_WITH_PAKET_IDS):
            return False

        has_krispy_solo = bool(comb_set & KRISPY_SOLO_IDS)
        has_nasi = "M012" in comb_set
        has_sambal = bool(comb_set & {"M010", "M011"})
        if has_krispy_solo and has_nasi and has_sambal:
            return False

        return True

    def _compute_bundle_price(self, normal_price: int, strategy: StrategyType) -> int:
        """Ensure bundle price is always meaningfully cheaper than normal price."""
        discount_map = {
            "best_seller": 0.08,   # ~8% hemat untuk paket laris
            "mix_promo": 0.15,     # ~15% promo menarik agar item kurang laku ikut terjual
            "slow_moving": 0.20,   # ~20% promo agresif untuk dorong item kurang laku
        }
        rate = discount_map.get(strategy, 0.08)
        raw = normal_price * (1.0 - rate)
        # Round down to nearest Rp500 so even small bundles get a clean discount
        rounded = int(raw // 500 * 500)
        if rounded >= normal_price:
            rounded = normal_price - 1000
        return max(2000, rounded)

    def _compute_profit_comparison(
        self,
        normal_price: int,
        bundle_price: int,
        baseline_units: int,
        strategy: StrategyType,
        hpp_ratio: float,
    ) -> dict[str, Any]:
        """Compare estimated gross profit with promo vs without promo."""
        hpp_total = int(round(normal_price * hpp_ratio))
        margin_normal_unit = normal_price - hpp_total
        margin_promo_unit = bundle_price - hpp_total

        uplift_map = {
            "best_seller": 0.40,   # +40% volume dari paket bundling laris
            "mix_promo": 0.75,     # +75% volume item kurang laku terbawa anchor laris
            "slow_moving": 1.10,   # +110% volume karena promo diskon agresif
        }
        uplift_rate = uplift_map.get(strategy, 0.20)
        safe_baseline = max(5, baseline_units)
        promo_units = max(safe_baseline + 1, int(round(safe_baseline * (1.0 + uplift_rate))))

        profit_no_promo = margin_normal_unit * safe_baseline
        profit_with_promo = margin_promo_unit * promo_units
        profit_diff = profit_with_promo - profit_no_promo

        revenue_no_promo = normal_price * safe_baseline
        revenue_with_promo = bundle_price * promo_units

        discount_amount = normal_price - bundle_price
        discount_pct = round((discount_amount / normal_price) * 100, 1) if normal_price > 0 else 0.0

        if profit_diff > 0:
            verdict = (
                f"Menguntungkan: estimasi laba naik {format_rp(profit_diff)} "
                f"berkat proyeksi kenaikan penjualan +{int(uplift_rate * 100)}%."
            )
        elif margin_promo_unit > 0:
            verdict = (
                f"Strategi penetrasi: margin per paket tetap positif ({format_rp(margin_promo_unit)}), "
                f"selisih total laba {format_rp(profit_diff)}."
            )
        else:
            verdict = "Peringatan: diskon terlalu dalam untuk asumsi HPP ini, pertimbangkan kurangi diskon."

        return {
            "hpp_ratio": round(hpp_ratio, 2),
            "estimated_hpp": hpp_total,
            "discount_amount": discount_amount,
            "discount_pct": discount_pct,
            "margin_without_promo_unit": margin_normal_unit,
            "margin_with_promo_unit": margin_promo_unit,
            "baseline_units": safe_baseline,
            "promo_units": promo_units,
            "uplift_pct": int(uplift_rate * 100),
            "revenue_without_promo": revenue_no_promo,
            "revenue_with_promo": revenue_with_promo,
            "profit_without_promo": profit_no_promo,
            "profit_with_promo": profit_with_promo,
            "profit_diff": profit_diff,
            "verdict": verdict,
        }

    def recommend(
        self,
        period: int = 30,
        bundle_size: int = 2,
        top_k: int = 3,
        strategy: StrategyType = "best_seller",
        hpp_ratio: float = 0.60,
    ) -> list[dict[str, Any]]:
        """Generate top-k strategic menu bundling recommendations."""
        baskets = self._filter_transactions(period)
        n_tx = len(baskets)
        if n_tx == 0 or not self.menus:
            return []

        single_counts: Counter[str] = Counter()
        sold_units: Counter[str] = Counter()
        subset_counts: Counter[tuple[str, ...]] = Counter()
        comb_counts: Counter[tuple[str, ...]] = Counter()

        for tx in baskets:
            items = sorted(set(tx["items"]))
            quantities = tx.get("quantities", {})
            for m in items:
                single_counts[m] += 1
                sold_units[m] += int(quantities.get(m, 1))
            if bundle_size > 2 and len(items) >= bundle_size - 1:
                for sub in combinations(items, bundle_size - 1):
                    subset_counts[sub] += 1
            if len(items) >= bundle_size:
                for comb in combinations(items, bundle_size):
                    comb_counts[comb] += 1

        all_menu_ids = sorted(
            self.menus.keys(),
            key=lambda m: sold_units.get(m, 0),
            reverse=True,
        )
        n_menus = len(all_menu_ids)
        top_half = set(all_menu_ids[: max(1, n_menus // 2)])
        bottom_half = set(all_menu_ids[max(1, n_menus // 2) :])

        # Build candidate pool from all valid combinations of size `bundle_size`
        # so mix_promo and slow_moving also discover strong strategic bundles
        # even if two slow items rarely co-occurred naturally.
        max_sold = max(sold_units.values()) if sold_units else 1
        candidates: list[dict[str, Any]] = []

        for comb in combinations(sorted(self.menus.keys()), bundle_size):
            if not self._is_valid_bundle(comb):
                continue

            comb_set = set(comb)
            if strategy == "best_seller":
                # Prefer combinations where all or most items are in top_half
                if not (comb_set & top_half):
                    continue
            elif strategy == "mix_promo":
                # Must combine at least 1 top-selling anchor AND at least 1 slow-moving item
                if not ((comb_set & top_half) and (comb_set & bottom_half)):
                    continue
            elif strategy == "slow_moving":
                # Focus on slow-moving items only
                if not comb_set.issubset(bottom_half):
                    continue

            count = comb_counts.get(comb, 0)
            support = count / n_tx
            expected_support = 1.0
            for m in comb:
                expected_support *= max(single_counts[m] / n_tx, 1e-9)
            lift = (support / expected_support) if (count > 0 and expected_support > 0) else 1.0

            best_conf = 0.0
            for target in comb:
                ant = tuple(m for m in comb if m != target)
                ant_count = (
                    single_counts[antecedent_0]
                    if len(ant) == 1 and (antecedent_0 := ant[0])
                    else subset_counts.get(ant, 0)
                )
                if ant_count > 0:
                    best_conf = max(best_conf, count / ant_count)

            categories = {self.menus[m]["kategori_menu"] for m in comb}
            diversity_bonus = 1.0 + 0.15 * max(0, len(categories) - 1)

            avg_popularity = sum(sold_units[m] / max_sold for m in comb) / bundle_size
            avg_slowness = 1.0 - avg_popularity

            if strategy == "best_seller":
                score = (
                    (0.45 + support * 4.0)
                    * (0.6 + avg_popularity)
                    * (1.0 + min(lift, 3.0) * 0.25)
                    * diversity_bonus
                )
            elif strategy == "mix_promo":
                top_items_score = max(sold_units[m] / max_sold for m in comb if m in top_half)
                slow_items_score = max(1.0 - (sold_units[m] / max_sold) for m in comb if m in bottom_half)
                score = (
                    (0.5 + top_items_score)
                    * (0.5 + slow_items_score)
                    * (1.0 + support * 3.0)
                    * diversity_bonus
                )
            else:  # slow_moving
                score = (0.5 + avg_slowness * 2.0) * (1.0 + support * 2.0) * diversity_bonus

            candidates.append(
                {
                    "comb": comb,
                    "count": count,
                    "support": support,
                    "confidence": best_conf,
                    "lift": lift,
                    "score": score,
                    "min_sold": min(sold_units[m] for m in comb),
                }
            )

        candidates.sort(key=lambda x: (x["score"], x["count"]), reverse=True)

        strategy_labels = {
            "best_seller": ("Paling Laris", "Paket Andalan Terlaris"),
            "mix_promo": ("Laris + Kurang Laku + Promo", "Paket Promo Cross-Sell"),
            "slow_moving": ("Kurang Laku + Promo", "Paket Promo Cuci Gudang"),
        }
        top_badge, other_badge = strategy_labels.get(strategy, ("Rekomendasi AI", "Kombinasi AI"))

        results: list[dict[str, Any]] = []
        for idx, cand in enumerate(candidates[:top_k]):
            comb = cand["comb"]
            menu_objs = [self.menus[m] for m in comb]
            short_names = [m["short_name"] for m in menu_objs]
            normal_price = sum(m["harga"] for m in menu_objs)
            bundle_price = self._compute_bundle_price(normal_price, strategy)
            hemat = normal_price - bundle_price

            # Baseline units estimated from minimum sold item in the bundle (conservative)
            baseline_units = max(5, cand["min_sold"] // 2)
            profit_info = self._compute_profit_comparison(
                normal_price=normal_price,
                bundle_price=bundle_price,
                baseline_units=baseline_units,
                strategy=strategy,
                hpp_ratio=hpp_ratio,
            )

            if strategy == "best_seller":
                reason = (
                    f"Kombinasi menu terlaris (dibeli bersamaan {cand['count']}x dari {n_tx} transaksi, "
                    f"lift {cand['lift']:.2f}x). Lebih hemat {format_rp(hemat)} ({profit_info['discount_pct']}%) "
                    f"dari harga satuan {format_rp(normal_price)}."
                )
            elif strategy == "mix_promo":
                anchors = [self.menus[m]["short_name"] for m in comb if m in top_half]
                slows = [self.menus[m]["short_name"] for m in comb if m in bottom_half]
                reason = (
                    f"Menggabungkan menu laris ({', '.join(anchors)}) untuk menarik penjualan menu kurang laku "
                    f"({', '.join(slows)}) dengan promo hemat {format_rp(hemat)} ({profit_info['discount_pct']}%)."
                )
            else:
                reason = (
                    f"Promo khusus menu kurang laku agar cepat terjual, dengan potongan {format_rp(hemat)} "
                    f"({profit_info['discount_pct']}%) dari harga normal {format_rp(normal_price)}."
                )

            results.append(
                {
                    "id": idx + 1,
                    "title": f"Paket Bundling: {' + '.join(short_names)}",
                    "badge": top_badge if idx == 0 else other_badge,
                    "strategy": strategy,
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
                            "total_sold": sold_units.get(m["menu_id"], 0),
                            "tier": "Laris" if m["menu_id"] in top_half else "Kurang Laku",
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
                    "profit_comparison": profit_info,
                }
            )

        return results
