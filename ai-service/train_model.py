"""Train and evaluate the Dapur Laziz Bundling AI model from dummy_transaksi.csv."""

from pathlib import Path
from bundling_model import BundlingRecommender

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "dummy_transaksi.csv"
ARTIFACT_PATH = BASE_DIR / "artifacts" / "bundling_model.json"


def main() -> None:
    model = BundlingRecommender().fit_from_csv(DATA_PATH)
    saved_path = model.save(ARTIFACT_PATH)

    print(f"Model berhasil dilatih dari: {DATA_PATH}")
    print(f"Artifact tersimpan di: {saved_path}")
    print(f"Total transaksi unik : {len(model.transactions)}")
    print(f"Total menu unik      : {len(model.menus)}")
    print(f"Tanggal terbaru data : {model.max_date.strftime('%Y-%m-%d') if model.max_date else '-'}")

    for size in (2, 3, 4):
        print(f"\n=== Top 3 Rekomendasi Bundling (Ukuran {size} Menu) ===")
        recs = model.recommend(period=30, bundle_size=size, top_k=3)
        for r in recs:
            m = r["metrics"]
            print(
                f"  #{r['id']} {r['title']} | Rp{r['price']:,} "
                f"(normal Rp{r['normal_price']:,}) | "
                f"co={m['co_occurrence']}, sup={m['support']}, "
                f"conf={m['confidence']}, lift={m['lift']}"
            )


if __name__ == "__main__":
    main()

