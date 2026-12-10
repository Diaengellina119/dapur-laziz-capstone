import React, { useMemo, useState } from 'react';
import Pagination from '../components/Pagination';
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_FILTERS, EXPENSE_UNITS } from '../constants/expenseCategories';

const padDatePart = (value) => String(value).padStart(2, '0');

const formatDateKey = (date) => `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;

const toDateKey = (value) => {
  if (value == null || value === '') return '';
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : formatDateKey(value);
  const raw = String(value).trim();
  const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const slash = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slash) return `${slash[3]}-${padDatePart(slash[2])}-${padDatePart(slash[1])}`;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? '' : formatDateKey(parsed);
};

const getPeriodRange = (period) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayKey = formatDateKey(now);
  if (period === 'Hari ini') return [todayKey, todayKey];
  if (period === 'Minggu') {
    const start = new Date(year, month, now.getDate() - ((now.getDay() + 6) % 7));
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    return [formatDateKey(start), formatDateKey(end)];
  }
  if (period === 'Bulan') {
    const lastDay = new Date(year, month + 1, 0).getDate();
    return [`${year}-${padDatePart(month + 1)}-01`, `${year}-${padDatePart(month + 1)}-${padDatePart(lastDay)}`];
  }
  if (period === 'Tahun') return [`${year}-01-01`, `${year}-12-31`];
  return null;
};

const matchesFilter = (dateKey, range, searchDate) => {
  if (searchDate) return dateKey === searchDate;
  if (!range) return true;
  return Boolean(dateKey) && dateKey >= range[0] && dateKey <= range[1];
};

const getAmount = (item) => Number(item?.amount ?? item?.nominal ?? 0) || 0;
const getTotal = (item) => Number(item?.total ?? item?.total_bayar ?? 0) || 0;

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
  const currentDateISO = useMemo(() => formatDateKey(new Date()), []);
  const [selectedPeriod, setSelectedPeriod] = useState('Semua');
  const [searchDate, setSearchDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editForm, setEditForm] = useState({ tanggal: '', kategori: '', keterangan: '', nominal: 0, jumlah: '', satuan: '' });
  const itemsPerPage = 5;

  const range = useMemo(() => getPeriodRange(selectedPeriod), [selectedPeriod]);
  const filteredExpenses = useMemo(
    () =>
      expenses.filter(
        (item) =>
          matchesFilter(toDateKey(item.date), range, searchDate) &&
          (categoryFilter === 'Semua' || item.category === categoryFilter)
      ),
    [expenses, range, searchDate, categoryFilter]
  );
  const filteredTransactions = useMemo(
    () => transactions.filter((item) => matchesFilter(toDateKey(item.date), range, searchDate)),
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

  const openEdit = (item) => {
    setEditingExpense(item);
    setEditForm({
      tanggal: toDateKey(item.date),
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

              <div className="relative min-w-[235px] w-64">
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => selectDate(e.target.value)}
                  className="pl-8 pr-9 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908] w-full"
                  aria-label="Cari Berdasarkan Tanggal"
                />
                {searchDate && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchDate('');
                      setSelectedPeriod('Semua');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400 hover:text-gray-700"
                    aria-label="Reset filter tanggal"
                  >
                    x
                  </button>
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
                          {toDateKey(exp.date) || exp.date}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <span className="inline-block bg-[#FDF3D8] text-[#D97706] font-semibold text-[10px] px-3 py-1 rounded-full">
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

          <div className="border-t border-dashed border-red-300 w-full" />

          <div className="bg-white/95 border border-gray-200 rounded-2xl p-5 shadow-xs space-y-3 font-poppins">
            <h3 className="text-base font-bold text-gray-800 text-center mb-1">Hasil Analisis Bundling</h3>
            <div className="bg-[#830908] text-white rounded-xl p-3.5 shadow-xs space-y-1">
              <p className="text-[11px] font-bold text-amber-200">Paket Bundling A :</p>
              <p className="text-xs font-bold text-white">Ayam Krispi Hemat + Es Teh</p>
              <div className="flex justify-between items-center pt-1 text-[11px]">
                <span className="text-white/80">Persentase Keterjualan</span>
                <span className="font-extrabold text-sm text-white">95%</span>
              </div>
            </div>
            <div className="bg-white border-2 border-[#830908] rounded-xl p-3.5 space-y-1">
              <p className="text-[11px] font-bold text-[#830908]">Paket Bundling B:</p>
              <p className="text-xs font-bold text-gray-800">Ayam Celup + Nasi Cokot</p>
              <div className="flex justify-between items-center pt-1 text-[11px]">
                <span className="text-gray-500">Persentase Keterjualan</span>
                <span className="font-extrabold text-sm text-[#830908]">85%</span>
              </div>
            </div>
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
