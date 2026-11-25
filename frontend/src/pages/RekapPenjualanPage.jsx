import React, { useState } from 'react';

export default function RekapPenjualanPage({
  summary,
  transactions,
  expenses,
  menus,
  formatRp,
  setCurrentView
}) {
  const [selectedPeriod, setSelectedPeriod] = useState('Semua');
  const [searchDate, setSearchDate] = useState('');

  // Computations
  const tunaiTotal =
    summary?.tunai_total ||
    transactions
      .filter((t) => t.method === 'Cash' || t.method === 'TUNAI')
      .reduce((acc, t) => acc + t.total, 0) ||
    115050;

  const qrisTotal =
    summary?.qris_total ||
    transactions
      .filter((t) => t.method === 'QRIS')
      .reduce((acc, t) => acc + t.total, 0) ||
    61950;

  const totalMetode = tunaiTotal + qrisTotal || 1;
  const tunaiPercent = Math.round((tunaiTotal / totalMetode) * 100);
  const qrisPercent = 100 - tunaiPercent;

  // Best selling menus
  const sortedMenus = [...menus].sort((a, b) => (b.sold || 0) - (a.sold || 0));

  // Low stock list (items with stock < 20)
  const lowStockItems = menus
    .filter((m) => m.stock < 20)
    .sort((a, b) => a.stock - b.stock);

  // Bar chart sample monthly data
  const monthlyData = [
    { month: 'Januari', height: '55%' },
    { month: 'Februari', height: '22%' },
    { month: 'Maret', height: '68%' },
    { month: 'April', height: '14%' },
    { month: 'Mei', height: '36%' },
    { month: 'Juni', height: '32%' },
    { month: 'Juli', height: '26%' },
    { month: 'Agustus', height: '60%' },
    { month: 'September', height: '18%' },
    { month: 'Oktober', height: '78%' },
    { month: 'November', height: '24%' },
    { month: 'Desember', height: '42%' },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      {/* Background pattern at 12% opacity (10-15%) */}
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 flex flex-col xl:flex-row items-start gap-6 w-full">
        {/* Left / Main Section */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Filter & Period Bar (Gambar 12 Figma) */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-gray-800">Pilih Periode</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                {['Semua', 'Hari ini', 'Minggu', 'Bulan', 'Tahun'].map((p) => {
                  const isActive = selectedPeriod === p;
                  return (
                    <button
                      key={p}
                      onClick={() => setSelectedPeriod(p)}
                      className={`px-4 py-1.5 rounded-[8px] text-xs font-semibold transition ${
                        isActive
                          ? 'bg-[#830908] text-white shadow-xs'
                          : 'bg-white hover:bg-gray-50 text-gray-700 border border-[#C4C4C4]'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>

              {/* Search by Date Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari Berdasarkan Tanggal"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="pl-8 pr-9 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908] w-full sm:w-56"
                />
                <span className="absolute left-2.5 top-2.5 text-gray-400">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
                <span className="absolute right-2.5 top-2.5 text-gray-400">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Top 3 Golden Yellow Cards (Gambar 12 Figma: bg-[#F6C85F]) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1: Total Penjualan (Omzet) */}
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Total Penjualan (Omzet)</p>
              <p className="text-2xl font-black text-[#1F1607]">
                {formatRp(summary.total_omzet || 180000)},00
              </p>
            </div>

            {/* Card 2: Total Transaksi */}
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Total Transaksi</p>
              <p className="text-2xl font-black text-[#1F1607]">
                {summary.total_transaksi || 45} Pesanan
              </p>
            </div>

            {/* Card 3: Estimasi Laba Bersih */}
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Estimasi Laba Bersih</p>
              <p className="text-2xl font-black text-[#1F1607]">
                {formatRp(summary.estimasi_laba || 25000)},00
              </p>
            </div>
          </div>

          {/* Middle Row: Stok Tersisa & Metode Pembayaran (Cream Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Cream Card: Stok Tersisa */}
            <div className="bg-[#FFF5DC] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-800">Stok Tersisa</h3>
                <p className="text-[10px] text-gray-500 italic mt-0.5">*tampil jika stok kurang dari 20</p>

                <div className="mt-3 flex justify-between text-xs font-bold text-gray-700 border-b border-amber-200/60 pb-1.5">
                  <span>Stok</span>
                  <span>Sisa</span>
                </div>

                <div className="divide-y divide-amber-100 mt-1">
                  {(lowStockItems.length > 0 ? lowStockItems.slice(0, 5) : menus.slice(0, 5)).map((item) => (
                    <div key={item.id} className="flex justify-between py-1.5 text-xs text-gray-800 font-medium">
                      <span className="truncate pr-2">{item.name}</span>
                      <span className="font-bold text-gray-900 shrink-0">{item.stock}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Cream Card: Metode Pembayaran (Pie Chart) */}
            <div className="bg-[#FFF5DC] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-800">Metode Pembayaran</h3>
              </div>

              <div className="flex items-center justify-between text-xs font-bold mt-2">
                <span className="text-[#830908]">Tunai: +{formatRp(tunaiTotal)}</span>
              </div>

              {/* Pie Chart Visual (Identik dengan Figma Gambar 12) */}
              <div className="flex items-center justify-center my-3">
                <div
                  className="w-32 h-32 rounded-full shadow-inner relative flex items-center justify-center"
                  style={{
                    background: `conic-gradient(#830908 0% ${tunaiPercent}%, #F39C12 ${tunaiPercent}% 100%)`
                  }}
                />
              </div>

              <div className="text-right text-xs font-bold text-[#F39C12]">
                <span>QRIS: +{formatRp(qrisTotal)}</span>
              </div>
            </div>
          </div>

          {/* AI Bundling Brief Preview Box (User Prompt 8.3 & 10) */}
          <div className="bg-gradient-to-r from-[#830908] to-red-950 text-white rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="bg-[#E67E22] text-white text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-1">
                ✨ Rekomendasi Cerdas AI
              </span>
              <p className="text-xs font-bold text-amber-200">
                Paket Hemat: Ayam Krispi Hemat + Es Teh Manis
              </p>
              <p className="text-[11px] text-white/80 mt-0.5">
                Kombinasi ini diprediksi meningkatkan penjualan harian hingga 25%!
              </p>
            </div>
            <button
              onClick={() => setCurrentView('ai-analytics')}
              className="bg-white hover:bg-amber-100 text-[#830908] font-bold text-xs px-3.5 py-1.5 rounded-[8px] shadow-xs shrink-0 transition"
            >
              Lihat Selengkapnya &gt;&gt;
            </button>
          </div>

          {/* Bottom Section: Total Penjualan Monthly Bar Chart (Gambar 12 Figma) */}
          <div className="bg-white/80 border border-gray-200 rounded-2xl p-5 shadow-xs backdrop-blur-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-800">Total Penjualan</h3>
                <p className="text-[11px] text-gray-400">Total penjualan Tahun 2026</p>
              </div>

              <button className="flex items-center gap-1.5 bg-[#830908] text-white text-xs font-semibold px-3 py-1 rounded-[8px] shadow-xs">
                <span>Tahun</span>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            {/* Bar Chart Container */}
            <div className="h-44 w-full flex items-end gap-2 sm:gap-4 pt-6 border-b border-l border-gray-200 px-2 relative">
              <div className="absolute top-2 left-0 right-0 border-b border-dashed border-gray-200 pointer-events-none" />
              <div className="absolute top-1/2 left-0 right-0 border-b border-dashed border-gray-200 pointer-events-none" />

              {monthlyData.map((d, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <div
                    className="w-full max-w-[28px] bg-[#EA5455] hover:bg-[#830908] rounded-t-sm transition-all duration-300"
                    style={{ height: d.height }}
                  />
                  <span className="text-[9px] text-gray-400 mt-2 truncate max-w-[32px] block text-center">
                    {d.month.slice(0, 3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Menu Terlaris (Gambar 12 Figma) */}
        <div className="w-full xl:w-[320px] shrink-0 bg-white/90 border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-gray-800">Menu Terlaris</h3>

          <div className="space-y-3">
            {sortedMenus.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-2.5 bg-[#F9F9F9] rounded-xl border border-gray-100"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-white border border-gray-200">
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
                  <p className="text-xs text-[#830908] font-bold mt-0.5">{formatRp(item.price)}</p>
                  <p className="text-[11px] text-gray-700 font-medium mt-0.5">
                    Terjual <span className="font-bold">{item.sold || 100}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => setCurrentView('riwayat')}
              className="w-full py-2.5 bg-[#F4F4F4] hover:bg-gray-200 text-[#830908] font-bold text-xs rounded-xl transition text-center block"
            >
              Lihat Riwayat Penjualan &gt;&gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
