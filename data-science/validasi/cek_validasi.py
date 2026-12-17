
from pathlib import Path
import pandas as pd

# Lokasi dataset
ROOT = Path(__file__).resolve().parents[1]
PENJUALAN = ROOT / "dataset/referensi/penjualan_harian_aktual.csv"
PENGELUARAN = ROOT / "dataset/referensi/pengeluaran_aktual.csv"

# Baca dataset
penjualan = pd.read_csv(PENJUALAN)
pengeluaran = pd.read_csv(PENGELUARAN)

print("=== KOLOM DATASET ===")
print("Penjualan:", penjualan.columns.tolist())
print("Pengeluaran:", pengeluaran.columns.tolist())

print("\n=== 5 BARIS PERTAMA ===")
print(penjualan.head())
print(pengeluaran.head())

# Tampilkan total numerik setiap kolom
print("\n=== TOTAL KOLOM NUMERIK ===")
print("Penjualan:")
print(penjualan.select_dtypes(include="number").sum())

print("\nPengeluaran:")
print(pengeluaran.select_dtypes(include="number").sum())
