import React, { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import Pagination from '../components/Pagination';
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_FILTERS, EXPENSE_UNITS } from '../constants/expenseCategories';
import { getPeriodRange, getTodayWibKey, matchesFilter, toWibDateKey } from '../utils/wibDate';

const getAmount = (item) => Number(item?.amount ?? item?.nominal ?? 0) || 0;
const getTotal = (item) => Number(item?.total ?? item?.total_bayar ?? 0) || 0;

const EXPENSE_CATEGORY_BADGES = {
  'Bahan Baku': 'bg-rose-100 text-rose-800 border border-rose-200',
  'Bahan Pendukung': 'bg-amber-100 text-amber-800 border border-amber-200',
  Kemasan: 'bg-sky-100 text-sky-800 border border-sky-200',
  Operasional: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
};

const DEFAULT_EXPENSE_BADGE = 'bg-rose-100 text-rose-800 border border-rose-200';

const formatJumlah = (item) => {
  const satuan = item?.satuan ? String(item.satuan).trim() : '';
  const jumlah = item?.jumlah;
  const hasJumlah = jumlah !== null && jumlah !== undefined && jumlah !== '';
  const angka = hasJumlah ? Number(jumlah) : null;
  if (!hasJumlah && !satuan) return '-';
  if (!hasJumlah) return satuan;
  const label = Number.isFinite(angka) ? angka.toLocaleString('id-ID', { maximumFractionDigits: 2 }) : String(jumlah);
  return satuan ? `${label} ${satuan}` : label;
};

export default function PengeluaranPage({
  expenses,
  transactions,
  handleAddExpense,
  handleUpdateExpense,
  handleDeleteExpense,
  formatRp
}) {
  const currentDateISO = useMemo(() => getTodayWibKey(), []);
  const [selectedPeriod, setSelectedPeriod] = useState('Semua');
  const [searchDate, setSearchDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editForm, setEditForm] = useState({ tanggal: '', kategori: '', keterangan: '', nominal: 0, jumlah: '', satuan: '' });
  const dateInputRef = useRef(null);
  const itemsPerPage = 5;

  const range = useMemo(() => getPeriodRange(selectedPeriod), [selectedPeriod]);
  const filteredExpenses = useMemo(
    () =>
      expenses.filter(
        (item) =>
          matchesFilter(toWibDateKey(item.date), range, searchDate) &&
          (categoryFilter === 'Semua' || item.category === categoryFilter)
      ),
    [expenses, range, searchDate, categoryFilter]
  );
  const filteredTransactions = useMemo(
    () => transactions.filter((item) => matchesFilter(toWibDateKey(item.date), range, searchDate)),
    [transactions, range, searchDate]
  );

  const totalExpense = filteredExpenses.reduce((acc, item) => acc + getAmount(item), 0);
  const totalOmzet = filteredTransactions.reduce((acc, item) => acc + getTotal(item), 0);
  const estimasiLaba = totalOmzet - totalExpense;
  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / itemsPerPage));
  const paginated = filteredExpenses.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const categories = EXPENSE_CATEGORY_FILTERS;

  const selectPeriod = (period) => {
    setSelectedPeriod(period);
    setSearchDate('');
    setCurrentPage(1);
  };

  const selectDate = (value) => {
    setSearchDate(value);
    setSelectedPeriod('');
    setCurrentPage(1);
  };

  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    try {
      input.showPicker?.();
    } catch {
      input.focus();
    }
  };

  const openEdit = (item) => {
    setEditingExpense(item);
    setEditForm({
      tanggal: toWibDateKey(item.date),
      kategori: item.category || '',
      keterangan: item.title || '',
      nominal: getAmount(item),
      jumlah: item.jumlah ?? '',
      satuan: item.satuan || ''
    });
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    await handleUpdateExpense(editingExpense.id, editForm);
    setEditingExpense(null);
  };

  const handleDownloadXlsx = () => {
    const periodLabel = searchDate
      ? `tanggal-${searchDate}`
      : (selectedPeriod || 'semua').toLowerCase().replace(/\s+/g, '-');
    const categoryLabel = categoryFilter.toLowerCase().replace(/\s+/g, '-');
    const dateStamp = getTodayWibKey() || new Date().toISOString().slice(0, 10);
    const generatedAt = new Date().toLocaleString('id-ID');
    const periodSummary = searchDate ? `Tanggal: ${searchDate}` : `Periode: ${selectedPeriod || 'Semua'}`;

    const headerMeta = [
      ['LAPORAN PENGELUARAN USAHA - DAPUR LADZIZ'],
      ['Halal, Bergizi, Ladzizz | Sistem Kasir & Operasional Kedai'],
      [`${periodSummary} | Kategori: ${categoryFilter}`],
      [
        `Total Pengeluaran: ${formatRp(totalExpense)} | Estimasi Laba Bersih: ${formatRp(estimasiLaba)} | Diekspor pada: ${generatedAt}`,
      ],
      [],
      ['No', 'Tanggal', 'Kategori', 'Nama Pengeluaran', 'Jumlah', 'Total Harga (Rp)'],
    ];

    const dataRows = filteredExpenses.map((exp, index) => [
      index + 1,
      toWibDateKey(exp.date) || exp.date || '-',
      exp.category || 'Bahan Baku',
      exp.title || '-',
      formatJumlah(exp),
      getAmount(exp),
    ]);

    const firstDataRowExcel = headerMeta.length + 1;
    const lastDataRowExcel = firstDataRowExcel + dataRows.length - 1;
    const totalRowIndex = headerMeta.length + dataRows.length;

    const sheetRows = [
      ...headerMeta,
      ...dataRows,
      ['', '', '', '', `TOTAL (${filteredExpenses.length} Pengeluaran)`, 0],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetRows);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 5 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: 5 } },
    ];

    ws['!cols'] = [
      { wch: 5 },  // No
      { wch: 15 }, // Tanggal
      { wch: 20 }, // Kategori
      { wch: 40 }, // Nama Pengeluaran
      { wch: 16 }, // Jumlah
      { wch: 18 }, // Total Harga
    ];

    for (let r = headerMeta.length; r < headerMeta.length + dataRows.length; r++) {
      const cellRef = XLSX.utils.encode_cell({ r, c: 5 });
      if (ws[cellRef]) {
        ws[cellRef].t = 'n';
        ws[cellRef].z = '#,##0';
      }
    }

    const totalCellRef = XLSX.utils.encode_cell({ r: totalRowIndex, c: 5 });
    ws[totalCellRef] = {
      t: 'n',
      f: dataRows.length > 0 ? `SUM(F${firstDataRowExcel}:F${lastDataRowExcel})` : '0',
      v: totalExpense,
      z: '#,##0',
    };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pengeluaran Usaha');

    XLSX.writeFile(wb, `rekap-pengeluaran-dapur-ladziz-${categoryLabel}-${periodLabel}-${dateStamp}.xlsx`);
  };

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
                {['Semua', 'Hari ini', 'Minggu', 'Bulan', 'Tahun'].map((p) => (
                  <button
                    key={p}
                    onClick={() => selectPeriod(p)}
                    className={`px-4 py-1.5 rounded-[8px] text-xs font-semibold transition ${
                      selectedPeriod === p
                        ? 'bg-[#830908] text-white shadow-xs'
                        : 'bg-white hover:bg-gray-50 text-gray-700 border border-[#C4C4C4]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[235px] w-64" onClick={openDatePicker}>
                <input
                  ref={dateInputRef}
                  type="date"
                  value={searchDate}
                  onChange={(e) => selectDate(e.target.value)}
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
                      setCurrentPage(1);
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Total Biaya Pengeluaran</p>
              <p className="text-2xl font-black text-[#1F1607]">{formatRp(totalExpense)},00</p>
            </div>
            <div className="bg-[#F6C85F] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <p className="text-xs font-bold text-[#1F1607] mb-2">Estimasi Laba Bersih</p>
              <p className="text-2xl font-black text-[#1F1607]">{formatRp(estimasiLaba)},00</p>
            </div>
          </div>

          <div className="bg-white/90 border border-gray-200 rounded-2xl p-5 shadow-xs backdrop-blur-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-gray-800">Riwayat Pengeluaran Usaha</h3>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 border border-[#C4C4C4] rounded-[8px] text-xs font-semibold text-gray-700 bg-white"
                  aria-label="Filter kategori pengeluaran"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category === 'Semua' ? 'Semua Kategori' : category}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleDownloadXlsx}
                  disabled={filteredExpenses.length === 0}
                  className="px-3 py-1.5 rounded-[8px] bg-[#830908] text-white text-xs font-semibold hover:bg-[#690706] disabled:opacity-50 disabled:cursor-not-allowed transition whitespace-nowrap"
                >
                  Unduh Rekap
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#830908] text-white font-semibold text-left">
                    <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                    <th className="py-3 px-4 text-center">Kategori</th>
                    <th className="py-3 px-4">Nama Pengeluaran</th>
                    <th className="py-3 px-4 text-center whitespace-nowrap">Jumlah</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Total Harga</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-10 text-gray-400">
                        Tidak ada pengeluaran ditemukan.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((exp) => (
                      <tr key={exp.id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4 text-gray-700 font-mono text-[11px] whitespace-nowrap">
                          {toWibDateKey(exp.date) || exp.date}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <span className={`inline-block font-semibold text-[10px] px-3 py-1 rounded-full ${EXPENSE_CATEGORY_BADGES[exp.category] || DEFAULT_EXPENSE_BADGE}`}>
                            {exp.category || 'Bahan Baku'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-800">{exp.title}</td>
                        <td className="py-3 px-4 text-center text-gray-700 whitespace-nowrap">{formatJumlah(exp)}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900 whitespace-nowrap">{formatRp(exp.amount)}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(exp)}
                              className="px-2.5 py-1 rounded-[8px] border border-[#830908] text-[#830908] font-semibold text-[10px] hover:bg-[#830908] hover:text-white transition"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Hapus pengeluaran "${exp.title}"?`)) handleDeleteExpense(exp.id);
                              }}
                              className="px-2.5 py-1 rounded-[8px] border border-red-300 text-red-600 font-semibold text-[10px] hover:bg-red-600 hover:text-white transition"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={filteredExpenses.length}
              itemsPerPage={itemsPerPage}
              label="pengeluaran"
            />
          </div>
        </div>

        <div className="w-full xl:w-[320px] shrink-0 space-y-6">
          <div className="bg-white/95 border border-gray-200 rounded-2xl p-5 shadow-xs font-poppins">
            <h3 className="text-base font-bold text-gray-800 mb-4">Catat Pengeluaran Baru</h3>
            <form onSubmit={handleAddExpense} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Tanggal Belanja</label>
                <input
                  type="date"
                  name="date"
                  defaultValue={currentDateISO}
                  required
                  className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Kategori Biaya</label>
                <select
                  name="category"
                  defaultValue={EXPENSE_CATEGORIES[0]}
                  className="w-full appearance-none bg-[#830908] text-white font-medium text-xs px-3 py-2.5 rounded-[8px] focus:outline-none cursor-pointer pr-8"
                >
                  {EXPENSE_CATEGORIES.map((category) => (
                    <option key={category} value={category} className="bg-white text-gray-800">
                      {category}
                    </option>
                  ))}
                </select>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">Jumlah</label>
                  <input
                    type="number"
                    name="quantity"
                    step="0.01"
                    min="0"
                    placeholder="0"
                    className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">Satuan</label>
                  <select
                    name="unit"
                    defaultValue=""
                    className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                  >
                    <option value="">-</option>
                    {EXPENSE_UNITS.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="0"
                  required
                  min="1"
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

        </div>
      </div>

      {editingExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submitEdit} className="w-full max-w-md bg-white rounded-2xl shadow-xl p-5 space-y-3 font-poppins">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-800">Edit Pengeluaran</h3>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600"
                aria-label="Tutup edit pengeluaran"
              >
                x
              </button>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={editForm.tanggal}
                onChange={(e) => setEditForm({ ...editForm, tanggal: e.target.value })}
                className="w-full px-3 py-2 border border-[#C4C4C4] rounded-[8px] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Kategori</label>
              <select
                required
                value={editForm.kategori}
                onChange={(e) => setEditForm({ ...editForm, kategori: e.target.value })}
                className="w-full px-3 py-2 border border-[#C4C4C4] rounded-[8px] text-xs bg-white"
              >
                <option value="" disabled>Pilih kategori</option>
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Nama Bahan</label>
              <input
                type="text"
                required
                value={editForm.keterangan}
                onChange={(e) => setEditForm({ ...editForm, keterangan: e.target.value })}
                className="w-full px-3 py-2 border border-[#C4C4C4] rounded-[8px] text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Jumlah</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={editForm.jumlah}
                  onChange={(e) => setEditForm({ ...editForm, jumlah: e.target.value })}
                  className="w-full px-3 py-2 border border-[#C4C4C4] rounded-[8px] text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Satuan</label>
                <select
                  value={editForm.satuan}
                  onChange={(e) => setEditForm({ ...editForm, satuan: e.target.value })}
                  className="w-full px-3 py-2 border border-[#C4C4C4] rounded-[8px] text-xs bg-white"
                >
                  <option value="">-</option>
                  {EXPENSE_UNITS.map((unit) => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1">Nominal (Rp)</label>
              <input
                type="number"
                required
                min="1"
                value={editForm.nominal}
                onChange={(e) => setEditForm({ ...editForm, nominal: e.target.value })}
                className="w-full px-3 py-2 border border-[#C4C4C4] rounded-[8px] text-xs font-bold"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#830908] text-white font-bold text-xs rounded-[8px] hover:bg-[#6c0706] transition"
            >
              Simpan Perubahan
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
