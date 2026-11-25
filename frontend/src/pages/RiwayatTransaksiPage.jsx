import React, { useState } from 'react';

export default function RiwayatTransaksiPage({ transactions, formatRp }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState('Semua');

  const filtered = transactions.filter((t) => {
    const matchSearch =
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.items.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.cashier && t.cashier.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchMethod = filterMethod === 'Semua' || t.method === filterMethod;
    return matchSearch && matchMethod;
  });

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      {/* Background pattern at 12% opacity (10-15%) */}
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 space-y-6">
        {/* Header & Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Riwayat Transaksi Penjualan</h2>
            <p className="text-xs text-gray-500">Daftar rekaman pesanan POS Dapur Laziz</p>
          </div>

          {/* Filter & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <div className="relative">
              <svg
                className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Cari ID / item / kasir..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908] w-full sm:w-56"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
              {['Semua', 'Cash', 'QRIS'].map((m) => (
                <button
                  key={m}
                  onClick={() => setFilterMethod(m)}
                  className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition ${
                    filterMethod === m
                      ? 'bg-white text-[#830908] shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transactions Table Card */}
        <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#830908] text-white font-semibold text-left">
                  <th className="py-3.5 px-4">ID Transaksi</th>
                  <th className="py-3.5 px-4">Tanggal &amp; Waktu</th>
                  <th className="py-3.5 px-4">Item Menu</th>
                  <th className="py-3.5 px-4 text-right">Total Bayar</th>
                  <th className="py-3.5 px-4 text-center">Metode</th>
                  <th className="py-3.5 px-4">Kasir</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-gray-400">
                      Tidak ada transaksi ditemukan.
                    </td>
                  </tr>
                ) : (
                  filtered.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-[#830908]">{t.id}</td>
                      <td className="py-3 px-4 text-gray-600">{t.date}</td>
                      <td className="py-3 px-4 font-medium text-gray-800 max-w-xs truncate">{t.items}</td>
                      <td className="py-3 px-4 text-right font-extrabold text-gray-900">{formatRp(t.total)}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            t.method === 'QRIS'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {t.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-700 font-medium">{t.cashier || 'Abdullah Zakiy'}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                          {t.status || 'Selesai'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Menampilkan {filtered.length} dari {transactions.length} transaksi</span>
            <div className="flex items-center gap-1.5">
              <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">
                &lt; Back
              </button>
              <button className="px-3 py-1 bg-[#830908] text-white rounded-lg font-bold">1</button>
              <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50">2</button>
              <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50">
                Next &gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
