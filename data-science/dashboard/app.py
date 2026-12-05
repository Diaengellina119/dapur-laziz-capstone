"""Dasbor Analisis Bisnis Dapur Laziz — kerangka Minggu 2 (Fatur, Data Science).

Jalankan dari folder data-science:
    streamlit run dashboard/app.py

Sumber data: data-science/dataset (rilis Tata, 2 Desember 2026).
Data aktual (referensi/) dan sintetis (data/) ditampilkan terpisah dan tidak pernah dijumlahkan.
"""
from datetime import date
from pathlib import Path

import altair as alt
import pandas as pd
import streamlit as st

BASE = Path(__file__).resolve().parent.parent / "dataset"
HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
ITEM = [f"M{i:03d}" for i in range(1, 17)]

st.set_page_config(page_title="Dasbor Analisis Dapur Laziz", page_icon="🍗", layout="wide")


def angka(x: float) -> str:
    return f"{x:,.0f}".replace(",", ".")


def rupiah(x: float) -> str:
    return "Rp" + angka(x)


def persen(x: float, desimal: int = 1) -> str:
    return f"{x:.{desimal}%}".replace(".", ",")


# ---------------------------------------------------------------- data
@st.cache_data
def muat_data():
    def baca(rel, **kw):
        return pd.read_csv(BASE / rel, encoding="utf-8-sig", **kw)

    master = baca("data/master_menu.csv", dtype={"menu_id": "string"})
    master["menu"] = master.nama_menu.str.replace(r"\s*\(.*\)", "", regex=True)
    aktual = baca("referensi/penjualan_harian_aktual.csv", dtype={"menu_id": "string"}, parse_dates=["tanggal"])
    aktual = aktual.merge(master[["menu_id", "menu", "kategori_menu"]], on="menu_id", how="left")
    biaya = baca("referensi/pengeluaran_aktual.csv", parse_dates=["tanggal"])
    header = baca("data/transaksi_header_sintetis.csv", dtype={"transaction_id": "string"}, parse_dates=["tanggal"])
    basket = baca("data/basket_biner_sintetis.csv", dtype={"transaction_id": "string"})
    basket = basket.merge(header[["transaction_id", "tanggal"]], on="transaction_id", how="left")
    return master, aktual, biaya, header, basket


def filter_tanggal(label: str, mulai: date, akhir: date, key: str):
    """Filter periode di sidebar: preset + rentang kustom, dibatasi ke rentang data."""
    pilihan = st.sidebar.radio(
        f"Periode {label}", ["Seluruh periode", "7 hari terakhir", "Bulan terakhir", "Rentang kustom"], key=f"{key}_preset"
    )
    if pilihan == "7 hari terakhir":
        return max(mulai, akhir - pd.Timedelta(days=6)), akhir
    if pilihan == "Bulan terakhir":
        return max(mulai, akhir.replace(day=1)), akhir
    if pilihan == "Rentang kustom":
        r = st.sidebar.date_input(
            "Tanggal mulai – selesai", (mulai, akhir), min_value=mulai, max_value=akhir, key=f"{key}_rentang", format="DD/MM/YYYY"
        )
        if isinstance(r, (tuple, list)) and len(r) == 2:
            return r[0], r[1]
        st.sidebar.info("Pilih tanggal selesai untuk menerapkan rentang.")
        return r[0], r[0]
    return mulai, akhir


def potong(df: pd.DataFrame, a: date, b: date) -> pd.DataFrame:
    return df[(df.tanggal.dt.date >= a) & (df.tanggal.dt.date <= b)]


def sumbu(judul=None, **kw):
    """Sumbu angka dengan pemisah ribuan titik (format Indonesia)."""
    return alt.Axis(title=judul, labelExpr="replace(format(datum.value, ',.0f'), /,/g, '.')", **kw)


def bar_h(df, x, y, judul, warna, fmt=",.0f"):
    return (
        alt.Chart(df, title=judul)
        .mark_bar(color=warna)
        .encode(
            x=alt.X(f"{x}:Q", axis=sumbu()),
            y=alt.Y(f"{y}:N", sort="-x", title=None, axis=alt.Axis(labelOverlap=False, labelLimit=220)),
            tooltip=[alt.Tooltip(f"{y}:N"), alt.Tooltip(f"{x}:Q", format=",.0f")],
        )
        .properties(height=max(220, 28 * len(df)))
    )


# ---------------------------------------------------------------- halaman
def halaman_ringkasan(aktual, biaya):
    st.header("Ringkasan keuangan (data aktual)")
    a, b = filter_tanggal("data aktual", aktual.tanggal.min().date(), aktual.tanggal.max().date(), "ringkas")
    jual, keluar = potong(aktual, a, b), potong(biaya, a, b)
    st.caption(f"Periode {a:%d/%m/%Y} – {b:%d/%m/%Y}. Estimasi laba = omzet − biaya tercatat; bukan laba bersih akuntansi.")
    if jual.empty and keluar.empty:
        st.info("Tidak ada catatan penjualan maupun biaya pada periode ini. Coba periode lain (data aktual: 14–23 November 2026).")
        return

    omzet, total_biaya = jual.omzet_hitung_rp.sum(), keluar.total_pengeluaran_rp.sum()
    k = st.columns(4)
    k[0].metric("Omzet", rupiah(omzet))
    k[1].metric("Biaya tercatat", rupiah(total_biaya))
    k[2].metric("Estimasi laba", rupiah(omzet - total_biaya))
    k[3].metric("Rasio biaya", persen(total_biaya / omzet) if omzet else "–")

    hari = (
        jual.groupby("tanggal").omzet_hitung_rp.sum().rename("Omzet").to_frame()
        .join(keluar.groupby("tanggal").total_pengeluaran_rp.sum().rename("Biaya tercatat"), how="outer")
        .fillna(0)
    )
    hari["Estimasi laba"] = hari["Omzet"] - hari["Biaya tercatat"]
    hari.index.name = "tanggal"
    long = hari.reset_index().melt("tanggal", var_name="indikator", value_name="rupiah")
    batang = (
        alt.Chart(long[long.indikator != "Estimasi laba"])
        .mark_bar()
        .encode(
            x=alt.X("yearmonthdate(tanggal):O", title=None, axis=alt.Axis(format="%d/%m")),
            xOffset="indikator:N",
            y=alt.Y("rupiah:Q", axis=sumbu("Rupiah")),
            color=alt.Color("indikator:N", scale=alt.Scale(range=["#d62728", "#1f77b4"]), title=None),
            tooltip=["yearmonthdate(tanggal):T", "indikator:N", alt.Tooltip("rupiah:Q", format=",.0f")],
        )
    )
    garis = (
        alt.Chart(long[long.indikator == "Estimasi laba"])
        .mark_line(point=True, color="black")
        .encode(x="yearmonthdate(tanggal):O", y="rupiah:Q",
                tooltip=["yearmonthdate(tanggal):T", alt.Tooltip("rupiah:Q", format=",.0f", title="Estimasi laba")])
    )
    st.altair_chart((batang + garis).properties(title="Omzet, biaya tercatat, dan estimasi laba per tanggal", height=340),
                    width="stretch")

    mentah = hari.reset_index()
    mentah.insert(1, "hari", mentah.tanggal.dt.dayofweek.map(dict(enumerate(HARI))))
    tabel = mentah.copy()
    tabel["tanggal"] = tabel.tanggal.dt.strftime("%d/%m/%Y")
    for c in ["Omzet", "Biaya tercatat", "Estimasi laba"]:
        tabel[c] = tabel[c].map(rupiah)
    st.dataframe(tabel, hide_index=True, width="stretch")
    st.download_button(
        "Unduh tabel harian (CSV)",
        mentah.assign(tanggal=mentah.tanggal.dt.strftime("%Y-%m-%d")).to_csv(index=False).encode("utf-8-sig"),
        file_name=f"rekap_harian_aktual_{a:%Y%m%d}_{b:%Y%m%d}.csv", mime="text/csv",
    )
    st.caption("Rasio biaya harian naik-turun mengikuti waktu belanja bahan, bukan pemakaian; rasio periode lebih layak dibaca.")

    st.subheader("Perbandingan antarhari")
    per_hari = (mentah.assign(urut=mentah.tanggal.dt.dayofweek)
                      .groupby(["urut", "hari"], as_index=False)
                      .agg(rata_omzet=("Omzet", "mean"), jumlah_tanggal=("tanggal", "nunique")))
    per_hari["label"] = per_hari.hari + " (" + per_hari.jumlah_tanggal.astype(str) + " hari)"
    st.altair_chart(
        alt.Chart(per_hari, title="Rata-rata omzet per hari tercatat")
        .mark_bar(color="#1f77b4")
        .encode(x=alt.X("label:N", sort=alt.SortField("urut"), title=None, axis=alt.Axis(labelAngle=0)),
                y=alt.Y("rata_omzet:Q", axis=sumbu("Rupiah")),
                tooltip=["hari:N", alt.Tooltip("rata_omzet:Q", format=",.0f", title="rata-rata omzet"), "jumlah_tanggal:Q"])
        .properties(height=260),
        width="stretch",
    )
    st.caption("Tiap hari hanya punya 1–2 tanggal tercatat, jadi perbandingan ini belum cukup untuk menyimpulkan hari ramai. "
               "Hari tanpa batang berarti tidak ada catatan (kemungkinan tutup, belum dikonfirmasi).")


def halaman_menu(aktual, master):
    st.header("Menu terlaris (data aktual)")
    a, b = filter_tanggal("data aktual", aktual.tanggal.min().date(), aktual.tanggal.max().date(), "menu")
    jual = potong(aktual, a, b)
    st.caption(f"Periode {a:%d/%m/%Y} – {b:%d/%m/%Y}.")
    if jual.empty:
        st.info("Tidak ada catatan penjualan pada periode ini. Data aktual tersedia 14–23 November 2026.")
        return

    per_menu = (jual.groupby(["menu", "kategori_menu"], as_index=False)
                    .agg(unit=("jumlah_terjual", "sum"), omzet=("omzet_hitung_rp", "sum")))
    c1, c2 = st.columns(2)
    c1.altair_chart(bar_h(per_menu, "unit", "menu", "Unit terjual per menu", "#1f77b4"), width="stretch")
    c2.altair_chart(bar_h(per_menu, "omzet", "menu", "Omzet per menu (Rp)", "#ff7f0e"), width="stretch")

    kat = per_menu.groupby("kategori_menu", as_index=False)[["unit", "omzet"]].sum().sort_values("omzet", ascending=False)
    kat["porsi unit"] = (kat.unit / kat.unit.sum()).map(persen)
    kat["porsi omzet"] = (kat.omzet / kat.omzet.sum()).map(persen)
    kat["omzet"] = kat.omzet.map(rupiah)
    st.subheader("Porsi per kategori")
    st.dataframe(kat, hide_index=True, width="stretch")

    belum = master.loc[~master.menu_id.isin(jual.menu_id), "menu"].tolist()
    if belum:
        st.caption("Menu tanpa catatan penjualan pada periode ini: " + ", ".join(belum)
                   + ". Untuk minuman, penjualan memang belum dicatat di rekap aktual.")

    st.subheader("Tren harian per menu")
    urutan = per_menu.sort_values("unit", ascending=False).menu.tolist()
    pilih = st.multiselect("Pilih menu", urutan, default=urutan[:3], key="menu_tren")
    if not pilih:
        st.info("Pilih minimal satu menu untuk melihat trennya.")
        return
    tren = (jual[jual.menu.isin(pilih)].groupby(["tanggal", "menu"], as_index=False).jumlah_terjual.sum())
    st.altair_chart(
        alt.Chart(tren, title="Unit terjual per tanggal")
        .mark_line(point=True)
        .encode(x=alt.X("yearmonthdate(tanggal):O", title=None, axis=alt.Axis(format="%d/%m", labelAngle=0)),
                y=alt.Y("jumlah_terjual:Q", title="Unit"),
                color=alt.Color("menu:N", title=None, sort=pilih, scale=alt.Scale(scheme="tableau10")),
                tooltip=["yearmonthdate(tanggal):T", "menu:N", "jumlah_terjual:Q"])
        .properties(height=300),
        width="stretch",
    )


def halaman_biaya(biaya):
    st.header("Biaya tercatat (data aktual)")
    a, b = filter_tanggal("data aktual", biaya.tanggal.min().date(), biaya.tanggal.max().date(), "biaya")
    keluar = potong(biaya, a, b)
    st.caption(f"Periode {a:%d/%m/%Y} – {b:%d/%m/%Y}. Biaya tercatat = pembelian, bukan bahan yang terpakai.")
    if keluar.empty:
        st.info("Tidak ada catatan biaya pada periode ini.")
        return

    kat = keluar.groupby("kategori_pengeluaran", as_index=False).total_pengeluaran_rp.sum()
    pos = (keluar.groupby("nama_pengeluaran", as_index=False).total_pengeluaran_rp.sum()
                 .nlargest(10, "total_pengeluaran_rp"))
    c1, c2 = st.columns(2)
    c1.altair_chart(bar_h(kat, "total_pengeluaran_rp", "kategori_pengeluaran", "Biaya per kategori (Rp)", "#d62728"),
                    width="stretch")
    c2.altair_chart(bar_h(pos, "total_pengeluaran_rp", "nama_pengeluaran", "10 pos biaya terbesar (Rp)", "#d62728"),
                    width="stretch")


def halaman_simulasi(header, basket, master):
    st.header("Simulasi pesanan (data SINTETIS)")
    st.warning("Seluruh angka di halaman ini berasal dari 11.112 pesanan **buatan generator** (seed 20261202), "
               "bukan transaksi pelanggan Dapur Laziz. Jangan dibandingkan atau digabung dengan omzet/biaya aktual.")
    a, b = filter_tanggal("data sintetis", header.tanggal.min().date(), header.tanggal.max().date(), "sim")
    h, keranjang = potong(header, a, b), potong(basket, a, b)
    st.caption(f"Periode {a:%d/%m/%Y} – {b:%d/%m/%Y}.")
    if h.empty:
        st.info("Tidak ada pesanan sintetis pada periode ini.")
        return

    k = st.columns(4)
    k[0].metric("Pesanan", angka(len(h)))
    k[1].metric("Rata-rata nilai pesanan", rupiah(h.total_omzet_rp.mean()))
    k[2].metric("Rata-rata menu per pesanan", f"{h.jumlah_menu_berbeda.mean():.2f}".replace(".", ","))
    k[3].metric("Pesanan dengan minuman", persen(h.ada_minuman.mean()))

    bulan = (h.assign(bulan=h.tanggal.dt.to_period("M").dt.to_timestamp())
              .groupby("bulan", as_index=False).agg(pesanan=("transaction_id", "size")))
    st.altair_chart(
        alt.Chart(bulan, title="Pesanan per bulan (sintetis)").mark_bar(color="#9467bd")
        .encode(x=alt.X("yearmonth(bulan):O", title=None), y=alt.Y("pesanan:Q", title=None),
                tooltip=["yearmonth(bulan):T", "pesanan:Q"]).properties(height=260),
        width="stretch",
    )

    st.subheader("Pasangan menu dalam satu pesanan")
    X = keranjang[ITEM].astype(int)
    n = len(X)
    sup = X.mean()
    co = X.T @ X
    nama = master.set_index("menu_id").menu
    baris = []
    for i, p in enumerate(ITEM):
        for q in ITEM[i + 1:]:
            s = co.loc[p, q] / n
            if s > 0:
                baris.append({"menu A": nama[p], "menu B": nama[q], "pesanan": int(co.loc[p, q]), "support": s,
                              "confidence A→B": s / sup[p], "confidence B→A": s / sup[q], "lift": s / (sup[p] * sup[q])})
    pasangan = pd.DataFrame(baris)
    c1, c2 = st.columns([2, 1])
    urut = c1.radio("Urutkan menurut", ["pesanan", "lift"], horizontal=True)
    min_sup = c2.number_input("Support minimum (%)", 0.0, 5.0, 0.5, 0.1) / 100
    tampil = pasangan[pasangan.support >= min_sup].sort_values(urut, ascending=False).head(15)
    if tampil.empty:
        st.info("Tidak ada pasangan yang memenuhi support minimum. Turunkan nilainya.")
    else:
        st.dataframe(
            tampil.style.format({"support": "{:.2%}", "confidence A→B": "{:.1%}", "confidence B→A": "{:.1%}", "lift": "{:.2f}"}),
            hide_index=True, width="stretch",
        )
    st.caption(f"Dihitung dari {angka(n)} keranjang pada periode terpilih. Lift ≈ 1 berarti muncul bersama sesering kebetulan. "
               "Pada data ini lift > 1 hanya muncul pada add-on + makanan utama karena aturan generator, "
               "bukan kebiasaan pelanggan.")


def halaman_catatan(aktual, biaya, header):
    st.header("Catatan data")
    st.markdown(
        f"""
| Sumber | Isi | Periode | Dipakai di |
|---|---|---|---|
| `referensi/penjualan_harian_aktual.csv` | Rekap aktual unit & omzet per menu per tanggal ({len(aktual)} baris) | {aktual.tanggal.min():%d/%m} – {aktual.tanggal.max():%d/%m/%Y}, {aktual.tanggal.nunique()} tanggal | Ringkasan, Menu terlaris |
| `referensi/pengeluaran_aktual.csv` | Pembelian/pengeluaran aktual ({len(biaya)} baris) | {biaya.tanggal.min():%d/%m} – {biaya.tanggal.max():%d/%m/%Y} | Ringkasan, Biaya |
| `data/*_sintetis.csv` | {angka(len(header))} pesanan buatan generator (seed 20261202) | {header.tanggal.min():%d/%m} – {header.tanggal.max():%d/%m/%Y} | Simulasi |

**Rumus** (kesepakatan tim Minggu 1): omzet = Σ total transaksi; biaya tercatat = Σ nominal pengeluaran;
estimasi laba = omzet − biaya tercatat. Ini ringkasan operasional, **bukan** laba bersih akuntansi.

**Keterbatasan**
1. Data aktual hanya {aktual.tanggal.nunique()} tanggal dan berupa rekap per menu, sehingga jumlah pesanan, rata-rata nilai pesanan, dan kombinasi menu aktual belum bisa dihitung.
2. Biaya tercatat adalah pembelian (basis kas), bukan bahan yang terpakai; rasio biaya harian karena itu naik-turun.
3. Penjualan minuman belum tercatat; biaya gaji, sewa, dan listrik belum masuk catatan.
4. Data sintetis tidak memuat pola musim, hari ramai, atau pasangan favorit. Angkanya tidak boleh digabung atau dibandingkan dengan data aktual.
5. Tanggal tanpa catatan (hari Minggu 15/11 dan 22/11) belum dikonfirmasi sebagai hari tutup.

Analisis lengkap: `data-science/notebooks/01_…` (Minggu 1) dan `02_eda_minggu2_fatur.ipynb` (Minggu 2).
Validasi angka Rekap Keuangan aplikasi: `data-science/validasi/`.
"""
    )


# ---------------------------------------------------------------- main
def main():
    master, aktual, biaya, header, basket = muat_data()
    st.sidebar.title("Dapur Laziz")
    st.sidebar.caption("Dasbor Analisis Bisnis · Tim A26-CS240")
    halaman = st.sidebar.radio(
        "Halaman", ["Ringkasan keuangan", "Menu terlaris", "Biaya tercatat", "Simulasi (sintetis)", "Catatan data"],
        key="halaman",
    )
    st.sidebar.divider()

    if halaman == "Ringkasan keuangan":
        halaman_ringkasan(aktual, biaya)
    elif halaman == "Menu terlaris":
        halaman_menu(aktual, master)
    elif halaman == "Biaya tercatat":
        halaman_biaya(biaya)
    elif halaman == "Simulasi (sintetis)":
        halaman_simulasi(header, basket, master)
    else:
        halaman_catatan(aktual, biaya, header)

    st.sidebar.divider()
    st.sidebar.caption("Terpisah dari halaman Rekap Keuangan di aplikasi MVP. "
                       "Sumber: data-science/dataset (rilis 2 Desember 2026).")


main()
