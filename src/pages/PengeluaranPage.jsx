import React, { useState } from 'react';

export default function PengeluaranPage({ expenses, handleAddExpense, formatRp }) {
  const currentDateISO = new Date().toISOString().split('T')[0];
  const [selectedPeriod, setSelectedPeriod] = useState('Semua');
  const [searchDate, setSearchDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');

  const totalExpense = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const estimasiLaba = 25000; // Formula default fallback or computed

  const categories = [
    'Biaya Bahan Baku',
    'Kemasan (Box / Plastik / Cup)',
    'Operasional (Gas / Listrik / Air)',
    'Peralatan / Inventori Kedai',
    'Lain-lain'
  ];

  return (
    <div
      className="p-4 lg:p-6 w-full min-h-screen font-poppins relative bg-cover bg-center"
      style={{ backgroundImage: "url('/assets/images/bg-pattern.png')" }}
    >
      <div className="flex flex-col xl:flex-row items-start gap-6 w-full">
        {/* Left 2 Cols / Main Section */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Period Filter Bar (Screen 13 Figma) */}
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

          {/* 2 Golden Yellow Cards (Screen 13 Figma) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Total Biaya Pengeluaran</p>
              <p className="text-2xl font-black text-[#1F1607]">
                {formatRp(totalExpense || 30000)},00
              </p>
            </div>

            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Estimasi Laba Bersih</p>
              <p className="text-2xl font-black text-[#1F1607]">
                {formatRp(estimasiLaba || 25000)},00
              </p>
            </div>
          </div>

          {/* Table: Riwayat Pengeluaran Usaha (Screen 13 Figma) */}
          <div className="bg-white/90 border border-gray-200 rounded-2xl p-5 shadow-xs backdrop-blur-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-800">Riwayat Pengeluaran Usaha</h3>
              <button
                onClick={() => setCategoryFilter(categoryFilter === 'Semua' ? 'Biaya Bahan Baku' : 'Semua')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#C4C4C4] hover:bg-gray-50 rounded-[8px] text-xs font-semibold text-gray-700 transition"
              >
                <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span>Filter Kategori</span>
              </button>
            </div>

            {/* Table with Maroon Header */}
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#830908] text-white font-semibold text-left">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Nama Bahan</th>
                    <th className="py-3 px-4">Harga</th>
                    <th className="py-3 px-4 text-center">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {expenses.map((exp, idx) => (
                    <tr key={exp.id || idx} className="hover:bg-gray-50 transition">
                      <td className="py-3 px-4 text-gray-700 font-mono text-[11px] whitespace-nowrap">
                        {exp.date} 13:20
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-800">{exp.title}</td>
                      <td className="py-3 px-4 font-bold text-gray-900 whitespace-nowrap">
                        {formatRp(exp.amount)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className="inline-block bg-[#FDF3D8] text-[#D97706] font-semibold text-[10px] px-3 py-1 rounded-full">
                          {exp.category || 'Biaya Bahan Baku'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination (Screen 13 Figma) */}
            <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-gray-600">
              <button className="px-2.5 py-1 text-gray-500 hover:text-gray-800">&lt; Back</button>
              <button className="w-7 h-7 rounded border border-gray-200 hover:bg-gray-50 flex items-center justify-center font-medium">
                1
              </button>
              <button className="w-7 h-7 rounded bg-[#830908] text-white flex items-center justify-center font-bold">
                2
              </button>
              <button className="w-7 h-7 rounded border border-gray-200 hover:bg-gray-50 flex items-center justify-center font-medium">
                3
              </button>
              <button className="w-7 h-7 rounded border border-gray-200 hover:bg-gray-50 flex items-center justify-center font-medium">
                4
              </button>
              <button className="w-7 h-7 rounded border border-gray-200 hover:bg-gray-50 flex items-center justify-center font-medium">
                5
              </button>
              <button className="px-2.5 py-1 text-gray-500 hover:text-gray-800">Next &gt;</button>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Catat Pengeluaran Baru & Hasil Analisis Bundling (Screen 13 Figma) */}
        <div className="w-full xl:w-[320px] shrink-0 space-y-6">
          {/* Card: Catat Pengeluaran Baru */}
          <div className="bg-white/95 border border-gray-200 rounded-2xl p-5 shadow-xs font-poppins">
            <h3 className="text-base font-bold text-gray-800 mb-4">Catat Pengeluaran Baru</h3>

            <form onSubmit={handleAddExpense} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Tanggal Belanja</label>
                <div className="relative">
                  <input
                    type="date"
                    name="date"
                    defaultValue={currentDateISO}
                    required
                    className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Kategori Biaya</label>
                <div className="relative">
                  <select
                    name="category"
                    className="w-full appearance-none bg-[#830908] text-white font-medium text-xs px-3 py-2.5 rounded-[8px] focus:outline-none cursor-pointer pr-8"
                  >
                    <option value="Biaya Bahan Baku" className="bg-white text-gray-800">Biaya Bahan Baku</option>
                    <option value="Kemasan (Box / Plastik / Cup)" className="bg-white text-gray-800">Kemasan (Box / Plastik / Cup)</option>
                    <option value="Operasional (Gas / Listrik / Air)" className="bg-white text-gray-800">Operasional (Gas / Listrik / Air)</option>
                    <option value="Peralatan / Inventori Kedai" className="bg-white text-gray-800">Peralatan / Inventori Kedai</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-white">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Nama Bahan</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Contoh: Tepung Terigu 2 kg"
                  required
                  className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="0"
                  required
                  min="500"
                  className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs font-bold text-gray-800 focus:outline-none focus:border-[#830908]"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 bg-[#830908] hover:bg-[#6c0706] text-white font-bold text-xs rounded-[8px] shadow-xs transition active:scale-95"
              >
                Simpan Pengeluaran
              </button>
            </form>
          </div>

          {/* Red Dashed Divider Line */}
          <div className="border-t border-dashed border-red-300 w-full" />

          {/* Card: Hasil Analisis Bundling (Screen 13 Figma) */}
          <div className="bg-white/95 border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3 font-poppins">
            <h3 className="text-base font-bold text-gray-800 text-center mb-1">Hasil Analisis Bundling</h3>

            {/* Bundling Card A (Solid Maroon #830908) */}
            <div className="bg-[#830908] text-white rounded-xl p-3.5 shadow-xs space-y-1">
              <p className="text-[11px] font-bold text-amber-200">Paket Bundling A :</p>
              <p className="text-xs font-bold text-white">Ayam Krispi Hemat + Es Teh</p>
              <div className="flex justify-between items-center pt-1 text-[11px]">
                <span className="text-white/80">Persentase Keterjualan</span>
                <span className="font-extrabold text-sm text-white">95%</span>
              </div>
            </div>

            {/* Bundling Card B (White with Maroon Border) */}
            <div className="bg-white border-2 border-[#830908] rounded-xl p-3.5 space-y-1">
              <p className="text-[11px] font-bold text-[#830908]">Paket Bundling B:</p>
              <p className="text-xs font-bold text-gray-800">Ayam Celup + Nasi Cokot</p>
              <div className="flex justify-between items-center pt-1 text-[11px]">
                <span className="text-gray-500">Persentase Keterjualan</span>
                <span className="font-extrabold text-sm text-[#830908]">85%</span>
              </div>
            </div>

            {/* Link to AI Analytics */}
            <div className="pt-2">
              <button
                type="button"
                className="w-full py-2 bg-[#F4F4F4] hover:bg-gray-200 text-[#830908] font-bold text-xs rounded-xl transition text-center block"
              >
                Lihat Selengkapnya &gt;&gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
