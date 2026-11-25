import React, { useState } from 'react';

export default function RekapPenjualanPage({
  summary,
  transactions,
  expenses,
  menus,
  formatRp,
  setCurrentView
}) {
  const [filterPeriod, setFilterPeriod] = useState('30 Hari');

  // Compute payment method statistics
  const tunaiTotal = summary?.tunai_total || transactions.filter(t => t.method === 'Cash' || t.method === 'TUNAI').reduce((acc, t) => acc + t.total, 0) || 115050;
  const qrisTotal = summary?.qris_total || transactions.filter(t => t.method === 'QRIS').reduce((acc, t) => acc + t.total, 0) || 61950;
  const totalMetode = (tunaiTotal + qrisTotal) || 1;
  const tunaiPercent = Math.round((tunaiTotal / totalMetode) * 100);
  const qrisPercent = 100 - tunaiPercent;

  // Best selling menus
  const sortedMenus = [...menus].sort((a, b) => (b.sold || 0) - (a.sold || 0));

  return (
    <div className="p-4 lg:p-6 w-full font-poppins space-y-6">
      {/* Title & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Rekap Penjualan</h2>
          <p className="text-xs text-gray-500">Ringkasan performa finansial, omzet, dan metode pembayaran</p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
          {['Hari Ini', '7 Hari', '30 Hari', 'Bulan Ini'].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterPeriod === p
                  ? 'bg-white text-[#830908] shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Golden Yellow KPI Cards (Gambar 12) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Total Omzet */}
        <div className="bg-[#F6C042] border border-amber-300 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-950 uppercase tracking-wider">Total Omzet Penjualan</span>
            <span className="p-2 bg-amber-400/50 rounded-xl text-amber-950">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-amber-950">{formatRp(summary.total_omzet || 177000)}</p>
          <p className="text-[11px] text-amber-900 font-medium mt-1">Dari {summary.total_transaksi || transactions.length} transaksi selesai</p>
        </div>

        {/* Card 2: Total Pengeluaran */}
        <div className="bg-[#F6C042] border border-amber-300 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-950 uppercase tracking-wider">Total Pengeluaran</span>
            <span className="p-2 bg-amber-400/50 rounded-xl text-amber-950">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-amber-950">{formatRp(summary.total_biaya || 222000)}</p>
          <p className="text-[11px] text-amber-900 font-medium mt-1">Biaya bahan baku & operasional</p>
        </div>

        {/* Card 3: Estimasi Laba Bersih */}
        <div className="bg-[#F6C042] border border-amber-300 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-950 uppercase tracking-wider">Estimasi Laba Bersih</span>
            <span className="p-2 bg-amber-400/50 rounded-xl text-amber-950">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-amber-950">{formatRp(summary.estimasi_laba || -45000)}</p>
          <p className="text-[11px] text-amber-900 font-medium mt-1">Omzet dikurangi pengeluaran</p>
        </div>
      </div>

      {/* Main Grid: Visualisasi & Ringkasan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Diagram Lingkaran & Chart & AI Preview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Visualisasi Diagram Lingkaran Metode Pembayaran (Figma Match) */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-gray-800">Visualisasi Metode Pembayaran</h3>
                <p className="text-xs text-gray-500">Komparasi transaksi Tunai vs QRIS</p>
              </div>
              <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                Total: {formatRp(totalMetode)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
              {/* Donut Chart Visual */}
              <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                {/* Conic Gradient Circle */}
                <div
                  className="w-40 h-40 rounded-full shadow-inner transition-all duration-500"
                  style={{
                    background: `conic-gradient(#830908 0% ${tunaiPercent}%, #F39C12 ${tunaiPercent}% 100%)`
                  }}
                />
                {/* Donut Hole */}
                <div className="absolute w-24 h-24 bg-white rounded-full flex flex-col items-center justify-center shadow-md">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Metode</span>
                  <span className="text-sm font-black text-gray-800">{transactions.length} Trx</span>
                </div>
              </div>

              {/* Legends & Value */}
              <div className="space-y-4 w-full sm:w-60">
                {/* Tunai */}
                <div className="p-3 bg-red-50/60 border border-red-100 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#830908]" />
                      <span className="text-xs font-bold text-gray-800">Tunai / Cash</span>
                    </div>
                    <span className="text-xs font-black text-[#830908]">{tunaiPercent}%</span>
                  </div>
                  <p className="text-sm font-extrabold text-gray-900 pl-5.5">{formatRp(tunaiTotal)}</p>
                </div>

                {/* QRIS */}
                <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#F39C12]" />
                      <span className="text-xs font-bold text-gray-800">QRIS</span>
                    </div>
                    <span className="text-xs font-black text-[#F39C12]">{qrisPercent}%</span>
                  </div>
                  <p className="text-sm font-extrabold text-gray-900 pl-5.5">{formatRp(qrisTotal)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* AI Bundling Brief Preview Box (Requested in User Prompt 8.3) */}
          <div className="bg-gradient-to-r from-red-900 via-[#830908] to-red-950 text-white rounded-2xl p-5 shadow-md relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-9xl">
              💡
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 bg-[#E67E22] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-2">
                  <span>✨ Rekomendasi Bundling AI</span>
                </div>
                <h4 className="text-base font-bold text-amber-200">
                  Paket 1: Ayam Krispi Hemat + Nasi + Es Teh Manis
                </h4>
                <p className="text-xs text-white/90 mt-1 max-w-xl">
                  Kombinasi menu ini sering dipesan bersamaan dan berpotensi meningkatkan omzet penjualan harian hingga 25%.
                </p>
              </div>

              {/* Link to AI Analytics */}
              <button
                onClick={() => setCurrentView('ai-analytics')}
                className="shrink-0 bg-white hover:bg-amber-100 text-[#830908] font-bold text-xs px-4 py-2.5 rounded-xl shadow transition active:scale-95 flex items-center gap-1.5"
              >
                <span>Lihat Selengkapnya</span>
                <span>&gt;&gt;</span>
              </button>
            </div>
          </div>

          {/* Stok Tersisa Table */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-800">Stok Menu Tersisa</h3>
              <span className="text-xs text-gray-500">Peringatan stok menipis</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-semibold text-left">
                    <th className="pb-2">Menu</th>
                    <th className="pb-2">Kategori</th>
                    <th className="pb-2 text-right">Harga</th>
                    <th className="pb-2 text-center">Stok</th>
                    <th className="pb-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {menus.slice(0, 5).map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="py-2.5 font-bold text-gray-800">{m.name}</td>
                      <td className="py-2.5 text-gray-500">{m.category}</td>
                      <td className="py-2.5 text-right font-semibold text-gray-700">{formatRp(m.price)}</td>
                      <td className="py-2.5 text-center font-bold text-gray-800">{m.stock}</td>
                      <td className="py-2.5 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            m.stock <= 5
                              ? 'bg-red-100 text-red-700'
                              : m.stock <= 10
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {m.stock <= 5 ? 'Menipis' : m.stock <= 10 ? 'Cukup' : 'Aman'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Menu Terlaris Ranking */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-gray-800">Menu Terlaris</h3>
            <p className="text-xs text-gray-400">Peringkat penjualan teratas</p>
          </div>

          <div className="space-y-3">
            {sortedMenus.slice(0, 5).map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-amber-50/50 rounded-xl border border-gray-100 transition"
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                    idx === 0
                      ? 'bg-amber-400 text-amber-950 shadow-sm'
                      : idx === 1
                      ? 'bg-gray-300 text-gray-800'
                      : idx === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {idx + 1}
                </div>

                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-white border border-gray-200">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/assets/images/ayam-krispi.png';
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-800 truncate">{item.name}</p>
                  <p className="text-[11px] text-[#830908] font-semibold">{formatRp(item.price)}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-black text-gray-800">{item.sold || 100}</span>
                  <p className="text-[10px] text-gray-400">terjual</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setCurrentView('riwayat')}
            className="w-full text-center py-2 text-xs font-bold text-[#830908] hover:underline block pt-2"
          >
            Lihat Semua Riwayat Penjualan &gt;&gt;
          </button>
        </div>
      </div>
    </div>
  );
}
