import React, { useMemo, useRef, useState } from 'react';
import { getPeriodRange, getTodayWibKey, matchesFilter, toWibDateKey } from '../utils/wibDate';

const getTransactionDate = (item) => toWibDateKey(item.tanggal ?? item.date ?? item.created_at ?? item.timestamp);
const getExpenseDate = (item) => toWibDateKey(item.tanggal ?? item.date ?? item.created_at);
const getTransactionTotal = (item) => Number(item.total_bayar ?? item.total ?? item.amount ?? 0) || 0;
const getExpenseAmount = (item) => Number(item.nominal ?? item.amount ?? 0) || 0;
const getSoldCount = (item) => Number(item.sold ?? item.terjual ?? 0) || 0;

export default function RekapPenjualanPage({
  transactions,
  expenses,
  menus,
  recommendations = [],
  formatRp,
  setCurrentView
}) {
  const [selectedPeriod, setSelectedPeriod] = useState('Semua');
  const [searchDate, setSearchDate] = useState('');
  const [chartFilter, setChartFilter] = useState('Tahun');
  const [activeChartIndex, setActiveChartIndex] = useState(null);
  const dateInputRef = useRef(null);

  const range = useMemo(() => getPeriodRange(selectedPeriod), [selectedPeriod]);
  const filteredTransactions = useMemo(
    () => transactions.filter((item) => matchesFilter(getTransactionDate(item), range, searchDate)),
    [transactions, range, searchDate]
  );
  const filteredExpenses = useMemo(
    () => expenses.filter((item) => matchesFilter(getExpenseDate(item), range, searchDate)),
    [expenses, range, searchDate]
  );

  const totalOmzet = filteredTransactions.reduce((acc, item) => acc + getTransactionTotal(item), 0);
  const totalTransaksi = filteredTransactions.length;
  const totalBiaya = filteredExpenses.reduce((acc, item) => acc + getExpenseAmount(item), 0);
  const estimasiLaba = totalOmzet - totalBiaya;
  const tunaiTotal = filteredTransactions
    .filter((item) => {
      const method = String(item.metode_bayar ?? item.method ?? item.payment_method ?? '').toLowerCase();
      return method === 'tunai' || method === 'cash';
    })
    .reduce((acc, item) => acc + getTransactionTotal(item), 0);
  const qrisTotal = filteredTransactions
    .filter((item) => String(item.metode_bayar ?? item.method ?? item.payment_method ?? '').toLowerCase() === 'qris')
    .reduce((acc, item) => acc + getTransactionTotal(item), 0);

  const totalMetode = tunaiTotal + qrisTotal || 1;
  const tunaiPercent = Math.round((tunaiTotal / totalMetode) * 100);

  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    try {
      input.showPicker?.();
    } catch {
      input.focus();
    }
  };

  const sortedMenus = [...menus].sort((a, b) => getSoldCount(b) - getSoldCount(a));
  const topBundling = Array.isArray(recommendations) ? recommendations.slice(0, 3) : [];

  const lowStockItems = menus
    .filter((m) => Number(m.stock ?? 0) < 20)
    .sort((a, b) => Number(a.stock ?? 0) - Number(b.stock ?? 0));

  const chartData = useMemo(() => {
    const todayKey = getTodayWibKey();
    const [cy, cm] = todayKey.split('-').map(Number);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const totalsByKey = {};

    transactions.forEach((item) => {
      const dateKey = getTransactionDate(item);
      if (!dateKey) return;
      const [y, m, d] = dateKey.split('-').map(Number);
      if (!y || !m || !d) return;
      const total = getTransactionTotal(item);

      if (chartFilter === 'Minggu') {
        if (y === cy && m === cm) {
          const week = Math.ceil(d / 7);
          totalsByKey[week] = (totalsByKey[week] || 0) + total;
        }
        return;
      }

      if (chartFilter === 'Bulan') {
        if (y === cy) {
          totalsByKey[m] = (totalsByKey[m] || 0) + total;
        }
        return;
      }

      totalsByKey[y] = (totalsByKey[y] || 0) + total;
    });

    if (chartFilter === 'Minggu') {
      const daysInMonth = new Date(cy, cm, 0).getDate();
      const weekCount = Math.ceil(daysInMonth / 7);
      return Array.from({ length: weekCount }, (_, i) => {
        const week = i + 1;
        return { label: `Minggu ${week}`, value: totalsByKey[week] || 0 };
      });
    }

    if (chartFilter === 'Bulan') {
      return monthNames.map((name, i) => {
        const month = i + 1;
        return { label: name, value: totalsByKey[month] || 0 };
      });
    }

    return Array.from({ length: 5 }, (_, i) => {
      const year = cy - 4 + i;
      return { label: String(year), value: totalsByKey[year] || 0 };
    });
  }, [transactions, chartFilter]);

  const chartSubtitle = useMemo(() => {
    const todayKey = getTodayWibKey();
    const [cy] = todayKey.split('-').map(Number);
    if (chartFilter === 'Minggu') return 'Total penjualan bulan ini (per minggu)';
    if (chartFilter === 'Bulan') return `Total penjualan Tahun ${cy}`;
    return 'Total penjualan 5 tahun terakhir';
  }, [chartFilter]);

  const maxChartValue = Math.max(...chartData.map((d) => d.value), 0);

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 flex flex-col xl:flex-row items-start gap-6 w-full">
        <div className="flex-1 min-w-0 w-full space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-gray-800">Pilih Periode</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                {['Semua', 'Hari ini', 'Minggu', 'Bulan', 'Tahun'].map((p) => {
                  const isActive = selectedPeriod === p;
                  return (
                    <button
                      key={p}
                      onClick={() => {
                        setSelectedPeriod(p);
                        setSearchDate('');
                      }}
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

              <div className="relative min-w-[235px] w-64" onClick={openDatePicker}>
                <input
                  ref={dateInputRef}
                  type="date"
                  value={searchDate}
                  onChange={(e) => {
                    setSearchDate(e.target.value);
                    setSelectedPeriod('');
                  }}
                  className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                  aria-label="Cari Berdasarkan Tanggal"
                />
                <div className="flex min-w-[235px] w-64 items-center rounded-[8px] border border-[#C4C4C4] bg-white py-2 pl-3 pr-9 text-xs cursor-pointer">
                  <span className={`truncate ${searchDate ? 'text-gray-800' : 'text-gray-400'}`}>
                    {searchDate || 'Cari Berdasarkan Tanggal'}
                  </span>
                </div>
                {searchDate ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchDate('');
                      setSelectedPeriod('Semua');
                    }}
                    className="absolute right-2 top-1/2 z-20 -translate-y-1/2 text-sm font-bold text-gray-400 hover:text-gray-700"
                    aria-label="Reset filter tanggal"
                  >
                    x
                  </button>
                ) : (
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4">
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between min-w-0">
              <p className="text-xs font-bold text-[#1F1607] mb-2 break-words">Total Penjualan (Omzet)</p>
              <p className="text-lg lg:text-xl xl:text-[22px] leading-tight tabular-nums font-black text-[#1F1607] break-words">
                {formatRp(totalOmzet)},00
              </p>
            </div>

            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between min-w-0">
              <p className="text-xs font-bold text-[#1F1607] mb-2 break-words">Total Transaksi</p>
              <p className="text-lg lg:text-xl xl:text-[22px] leading-tight tabular-nums font-black text-[#1F1607] break-words">
                {totalTransaksi} Pesanan
              </p>
            </div>

            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between min-w-0">
              <p className="text-xs font-bold text-[#1F1607] mb-2 break-words">Total Pengeluaran</p>
              <p className="text-lg lg:text-xl xl:text-[22px] leading-tight tabular-nums font-black text-[#1F1607] break-words">
                {formatRp(totalBiaya)},00
              </p>
            </div>

            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between min-w-0">
              <p className="text-xs font-bold text-[#1F1607] mb-2 break-words">Estimasi Laba Bersih</p>
              <p className="text-lg lg:text-xl xl:text-[22px] leading-tight tabular-nums font-black text-[#1F1607] break-words">
                {formatRp(estimasiLaba)},00
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            <div className="bg-[#FFF5DC] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-800">Metode Pembayaran</h3>
              </div>

              <div className="flex items-center justify-between text-xs font-bold mt-2">
                <span className="text-[#830908]">Tunai: +{formatRp(tunaiTotal)}</span>
              </div>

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

          <div className="bg-white/80 border border-gray-200 rounded-2xl p-5 shadow-xs backdrop-blur-xs">
            <div className="flex items-center justify-between mb-4 gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-gray-800">Total Penjualan</h3>
                <p className="text-[11px] text-gray-400">{chartSubtitle}</p>
              </div>

              <div className="relative shrink-0">
                <select
                  value={chartFilter}
                  onChange={(e) => {
                    setChartFilter(e.target.value);
                    setActiveChartIndex(null);
                  }}
                  className="appearance-none bg-[#830908] text-white text-xs font-semibold pl-3 pr-8 py-1.5 rounded-[8px] shadow-xs cursor-pointer focus:outline-none"
                  aria-label="Filter grafik total penjualan"
                >
                  <option value="Minggu">Minggu</option>
                  <option value="Bulan">Bulan</option>
                  <option value="Tahun">Tahun</option>
                </select>
                <svg className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-white pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <div className="h-44 w-full flex items-end gap-2 sm:gap-3 pt-8 border-b border-l border-gray-200 px-2 relative">
              <div className="absolute top-2 left-0 right-0 border-b border-dashed border-gray-200 pointer-events-none" />
              <div className="absolute top-1/2 left-0 right-0 border-b border-dashed border-gray-200 pointer-events-none" />

              {chartData.map((d, idx) => {
                const heightPercent = maxChartValue > 0 ? (d.value / maxChartValue) * 100 : 0;
                const isActive = activeChartIndex === idx;
                const barHeight = d.value === 0 ? '3px' : `${Math.max(heightPercent, 4)}%`;
                return (
                  <div
                    key={`${chartFilter}-${d.label}`}
                    className="flex-1 flex flex-col items-center h-full justify-end relative min-w-0"
                    onMouseEnter={() => setActiveChartIndex(idx)}
                    onMouseLeave={() => setActiveChartIndex(null)}
                    onClick={() => setActiveChartIndex((prev) => (prev === idx ? null : idx))}
                  >
                    {isActive && (
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-20 bg-gray-900 text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-md shadow-sm whitespace-nowrap pointer-events-none">
                        <p>{d.label}</p>
                        <p className="text-amber-200">{formatRp(d.value)}</p>
                      </div>
                    )}
                    <div
                      className={`w-full max-w-[28px] rounded-t-sm transition-all duration-300 cursor-pointer ${isActive ? 'bg-[#830908]' : 'bg-[#EA5455] hover:bg-[#830908]'} ${d.value === 0 ? 'opacity-60' : ''}`}
                      style={{ height: barHeight }}
                    />
                    <span className="text-[8px] sm:text-[9px] text-gray-400 mt-2 whitespace-nowrap block text-center leading-none">
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w-full xl:w-[320px] shrink-0 space-y-6">
          <div className="bg-white/90 border border-gray-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-gray-800">Menu Terlaris</h3>

            <div className="space-y-3">
              {sortedMenus.slice(0, 4).map((item) => (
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
                    <div className="flex items-center gap-1 min-w-0">
                      <p className="text-xs font-bold text-gray-800 truncate">{item.name}</p>
                      {item.is_ai_generated === true && (
                        <span className="shrink-0 bg-purple-100 text-purple-700 border border-purple-200 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                          AI
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#830908] font-bold mt-0.5">{formatRp(item.price)}</p>
                    <p className="text-[11px] text-gray-700 font-medium mt-0.5">
                      Terjual <span className="font-bold">{getSoldCount(item)}</span>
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
                Lihat Riwayat Transaksi &gt;&gt;
              </button>
            </div>
          </div>

          <div className="bg-white/95 border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3 font-poppins">
            <h3 className="text-base font-bold text-gray-800 text-center mb-1">Hasil Analisis Bundling</h3>

            {topBundling.length === 0 ? (
              <p className="text-xs text-gray-500 text-center leading-relaxed">
                Belum ada rekomendasi bundling. Buka halaman Analisis AI untuk memuat rekomendasi terbaru.
              </p>
            ) : (
              topBundling.map((rec, index) => (
                <div
                  key={rec.id ?? index}
                  className={
                    index === 0
                      ? 'bg-[#830908] text-white rounded-xl p-3.5 shadow-xs space-y-1'
                      : 'bg-white border-2 border-[#830908] rounded-xl p-3.5 space-y-1'
                  }
                >
                  <p className={`text-[11px] font-bold ${index === 0 ? 'text-amber-200' : 'text-[#830908]'}`}>
                    Paket Bundling {String.fromCharCode(65 + index)} :
                  </p>
                  <p className={`text-xs font-bold ${index === 0 ? 'text-white' : 'text-gray-800'}`}>{rec.title}</p>
                  <div className="flex justify-between items-center gap-2 pt-1 text-[11px]">
                    <span className={`text-xs font-bold whitespace-nowrap shrink-0 ${index === 0 ? 'text-white/80' : 'text-gray-500'}`}>
                      {rec.price ? formatRp(rec.price) : 'Harga belum tersedia'}
                    </span>
                    <span className={`text-xs font-semibold text-right truncate min-w-0 ${index === 0 ? 'text-white' : 'text-[#830908]'}`}>
                      {rec.badge || 'Rekomendasi AI'}
                    </span>
                  </div>
                </div>
              ))
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('ai-analytics')}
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
