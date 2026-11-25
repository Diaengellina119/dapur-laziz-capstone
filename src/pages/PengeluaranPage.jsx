import React, { useState } from 'react';

export default function PengeluaranPage({ expenses, handleAddExpense, formatRp }) {
  const currentDateISO = new Date().toISOString().split('T')[0];
  const [selectedCategory, setSelectedCategory] = useState('Bahan Baku / Kulakan');

  const categories = [
    'Bahan Baku / Kulakan',
    'Kemasan (Box / Plastik / Cup)',
    'Operasional (Gas / Listrik / Air)',
    'Peralatan / Inventori Kedai',
    'Lain-lain'
  ];

  return (
    <div className="p-4 lg:p-6 w-full font-poppins space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Pengeluaran Usaha</h2>
        <p className="text-xs text-gray-500">Pencatatan pengeluaran modal, bahan baku, dan operasional harian Dapur Laziz</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Riwayat Pengeluaran Table */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-base font-bold text-gray-800">Riwayat Pengeluaran Usaha</h3>
            <span className="text-xs text-gray-500 font-medium">{expenses.length} Catatan</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-semibold text-left">
                  <th className="pb-3 px-3">Tanggal</th>
                  <th className="pb-3 px-3">Keterangan</th>
                  <th className="pb-3 px-3 text-right">Nominal</th>
                  <th className="pb-3 px-3">Kategori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-gray-50 transition">
                    <td className="py-3 px-3 text-gray-500 font-medium whitespace-nowrap">{exp.date}</td>
                    <td className="py-3 px-3 font-bold text-gray-800">{exp.title}</td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#830908] whitespace-nowrap">
                      {formatRp(exp.amount)}
                    </td>
                    <td className="py-3 px-3">
                      <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-[10px] font-semibold">
                        {exp.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Catat Pengeluaran Baru Form */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 h-fit font-poppins">
          <div className="border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-base font-bold text-gray-800">Catat Pengeluaran Baru</h3>
            <p className="text-xs text-gray-400">Tambahkan bukti belanja operasional</p>
          </div>

          <form onSubmit={handleAddExpense} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal</label>
              <input
                type="date"
                name="date"
                defaultValue={currentDateISO}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Kategori Biaya</label>
              <select
                name="category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Pengeluaran / Keterangan</label>
              <input
                type="text"
                name="title"
                placeholder="Contoh: Ayam Broiler 5kg"
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Nominal (Rp)</label>
              <input
                type="number"
                name="amount"
                placeholder="Contoh: 125000"
                required
                min="1000"
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-[#830908]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#830908] hover:bg-[#6c0706] text-white font-bold text-xs rounded-xl shadow transition active:scale-95"
            >
              Simpan Pengeluaran
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
