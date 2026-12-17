import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import Pagination from '../components/Pagination';

const getItems = (transaction) => (Array.isArray(transaction?.items) ? transaction.items : []);

const getItemName = (item) => item?.name ?? item?.nama_item ?? '-';
const getItemQty = (item) => Number(item?.qty ?? item?.jumlah ?? 0);
const getItemPrice = (item) => Number(item?.price ?? item?.harga_satuan ?? 0);
const getItemSubtotal = (item) => Number(item?.subtotal ?? getItemQty(item) * getItemPrice(item));

const getItemsText = (transaction) => {
  if (transaction?.items_text) return transaction.items_text;
  const items = getItems(transaction);
  if (items.length) return items.map((item) => `${getItemName(item)} (${getItemQty(item)}x)`).join(', ');
  return String(transaction?.items ?? '');
};

const getCashier = (transaction) => transaction?.cashier || 'Abdullah Zakiy';

const parseValidDate = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDateTime = (value) => {
  if (!value) return '-';
  const parsed = parseValidDate(value);
  if (!parsed) return String(value);
  return parsed.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const isSameCalendarDay = (dateObj, referenceDate) =>
  dateObj.getFullYear() === referenceDate.getFullYear() &&
  dateObj.getMonth() === referenceDate.getMonth() &&
  dateObj.getDate() === referenceDate.getDate();

const isSameCalendarMonth = (dateObj, referenceDate) =>
  dateObj.getFullYear() === referenceDate.getFullYear() &&
  dateObj.getMonth() === referenceDate.getMonth();

const isSameCalendarYear = (dateObj, referenceDate) =>
  dateObj.getFullYear() === referenceDate.getFullYear();

const isCashMethod = (method) => ['TUNAI', 'CASH'].includes(String(method || '').toUpperCase());

export default function RiwayatTransaksiPage({ transactions, formatRp }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState('Semua');
  const [filterPeriod, setFilterPeriod] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [printMode, setPrintMode] = useState(null);
  const itemsPerPage = 5;

  const now = new Date();

  const filtered = transactions.filter((t) => {
    const haystack = [String(t.id ?? ''), getItemsText(t), getCashier(t)].join(' ').toLowerCase();
    const matchSearch = haystack.includes(searchTerm.toLowerCase());

    const method = String(t.method || '').toUpperCase();
    const matchMethod =
      filterMethod === 'Semua' ||
      (filterMethod === 'Cash' && isCashMethod(method)) ||
      method === filterMethod.toUpperCase();

    const txDate = parseValidDate(t.date);
    let matchPeriod = true;
    if (filterPeriod === 'Hari ini') {
      matchPeriod = txDate ? isSameCalendarDay(txDate, now) : false;
    } else if (filterPeriod === 'Bulan') {
      matchPeriod = txDate ? isSameCalendarMonth(txDate, now) : false;
    } else if (filterPeriod === 'Tahun') {
      matchPeriod = txDate ? isSameCalendarYear(txDate, now) : false;
    }

    return matchSearch && matchMethod && matchPeriod;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [transactions, searchTerm, filterMethod, filterPeriod]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const handleDownloadXlsx = () => {
    const periodLabel = filterPeriod.toLowerCase().replace(/\s+/g, '-');
    const methodLabel = filterMethod.toLowerCase();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const generatedAt = new Date().toLocaleString('id-ID');

    const headerMeta = [
      ['LAPORAN RIWAYAT TRANSAKSI - DAPUR LADZIZ'],
      ['Halal, Bergizi, Ladzizz | Sistem Kasir & Operasional Kedai'],
      [
        `Filter Metode: ${filterMethod} | Periode: ${filterPeriod}${
          searchTerm ? ` | Pencarian: "${searchTerm}"` : ''
        }`,
      ],
      [`Total Transaksi: ${filtered.length} data | Diekspor pada: ${generatedAt}`],
      [],
      ['No', 'ID Transaksi', 'Tanggal & Waktu', 'Item Menu', 'Metode', 'Kasir', 'Status', 'Total Bayar (Rp)'],
    ];

    const dataRows = filtered.map((t, index) => [
      index + 1,
      t.id ?? '-',
      formatDateTime(t.date),
      getItemsText(t),
      t.method || '-',
      getCashier(t),
      t.status || 'Selesai',
      Number(t.total ?? 0),
    ]);

    const firstDataRowExcel = headerMeta.length + 1; // baris 7 (1-indexed)
    const lastDataRowExcel = firstDataRowExcel + dataRows.length - 1;
    const totalRowIndex = headerMeta.length + dataRows.length; // 0-indexed

    const sheetRows = [
      ...headerMeta,
      ...dataRows,
      ['', '', '', '', '', '', `TOTAL (${filtered.length} Transaksi)`, 0],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetRows);

    // Merge judul & metadata agar rapi memenuhi lebar tabel
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 7 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: 7 } },
    ];

    // Atur lebar kolom agar tidak terpotong
    ws['!cols'] = [
      { wch: 5 },  // No
      { wch: 22 }, // ID Transaksi
      { wch: 20 }, // Tanggal & Waktu
      { wch: 46 }, // Item Menu
      { wch: 12 }, // Metode
      { wch: 20 }, // Kasir
      { wch: 12 }, // Status
      { wch: 18 }, // Total Bayar
    ];

    // Format angka ribuan pada kolom Total Bayar (kolom H / index 7)
    for (let r = headerMeta.length; r < headerMeta.length + dataRows.length; r++) {
      const cellRef = XLSX.utils.encode_cell({ r, c: 7 });
      if (ws[cellRef]) {
        ws[cellRef].t = 'n';
        ws[cellRef].z = '#,##0';
      }
    }

    // Pasang rumus SUM asli Excel di baris total
    const totalCellRef = XLSX.utils.encode_cell({ r: totalRowIndex, c: 7 });
    const totalSum = filtered.reduce((acc, t) => acc + Number(t.total ?? 0), 0);
    ws[totalCellRef] = {
      t: 'n',
      f: dataRows.length > 0 ? `SUM(H${firstDataRowExcel}:H${lastDataRowExcel})` : '0',
      v: totalSum,
      z: '#,##0',
    };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Riwayat Transaksi');

    XLSX.writeFile(wb, `rekap-transaksi-dapur-ladziz-${methodLabel}-${periodLabel}-${dateStamp}.xlsx`);
  };

  const triggerPrintReceipt = (transaction) => {
    if (transaction) setSelectedTransaction(transaction);
    setPrintMode('receipt');

    const cleanup = () => {
      document.body.classList.remove('dl-printing');
      setPrintMode(null);
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);

    setTimeout(() => {
      document.body.classList.add('dl-printing');
      window.print();
    }, 150);
  };

  return (
    <>
      <style>{`
        .print-area {
          display: none;
        }
        @media print {
          body.dl-printing * {
            visibility: hidden !important;
          }
          body.dl-printing .print-area,
          body.dl-printing .print-area * {
            visibility: visible !important;
          }
          body.dl-printing .screen-area {
            display: none !important;
          }
          body.dl-printing .print-area {
            display: block !important;
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
        }
      `}</style>

      <div className="screen-area relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
        <div
          className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
          style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
        />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Riwayat Transaksi Penjualan</h2>
              <p className="text-xs text-gray-500">Daftar rekaman pesanan POS Dapur Laziz</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto justify-start xl:justify-end">
              <div className="relative">
                <svg
                  className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none"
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
                  className="pl-9 pr-4 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908] w-full sm:w-52"
                />
              </div>

              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                {['Semua', 'Cash', 'QRIS'].map((m) => (
                  <button
                    key={m}
                    type="button"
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

              <button
                type="button"
                onClick={handleDownloadXlsx}
                disabled={filtered.length === 0}
                className="px-3 py-2 rounded-[8px] bg-[#830908] text-white text-xs font-semibold hover:bg-[#690706] disabled:opacity-50 disabled:cursor-not-allowed transition whitespace-nowrap"
              >
                Unduh Rekap
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-white/80 border border-[#E5E2DC] rounded-xl px-3.5 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-gray-500 mr-1">Periode:</span>
              {['Semua', 'Hari ini', 'Bulan', 'Tahun'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFilterPeriod(p)}
                  className={`px-3 py-1 rounded-[8px] text-xs font-semibold transition ${
                    filterPeriod === p
                      ? 'bg-[#830908] text-white shadow-xs'
                      : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-gray-500">
              Menampilkan <strong className="text-gray-800">{filtered.length}</strong> transaksi
            </span>
          </div>

          <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#830908] text-white font-semibold text-left">
                    <th className="py-3.5 px-4">ID Transaksi</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Tanggal &amp; Waktu</th>
                    <th className="py-3.5 px-4">Item Menu</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap min-w-[120px]">Total Bayar</th>
                    <th className="py-3.5 px-4 text-center">Metode</th>
                    <th className="py-3.5 px-4">Kasir</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-10 text-gray-400">
                        Tidak ada transaksi ditemukan.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTransaction(t)}
                        className="hover:bg-[#FAF4F4] cursor-pointer transition align-top"
                        title="Klik baris untuk melihat detail struk"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-[#830908] whitespace-nowrap align-middle">{t.id}</td>
                        <td className="py-3 px-4 text-gray-600 whitespace-nowrap align-middle">{formatDateTime(t.date)}</td>
                        <td className="py-3 px-4 font-medium text-gray-800 whitespace-normal break-words leading-relaxed min-w-[220px] align-middle">{getItemsText(t)}</td>
                        <td className="py-3 px-4 text-right font-extrabold text-gray-900 whitespace-nowrap align-middle min-w-[120px]">{formatRp(t.total)}</td>
                        <td className="py-3 px-4 text-center align-middle">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              String(t.method || '').toUpperCase() === 'QRIS'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {t.method}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-700 font-medium whitespace-nowrap align-middle">{getCashier(t)}</td>
                        <td className="py-3 px-4 text-center align-middle">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                            {t.status || 'Selesai'}
                          </span>
                        </td>
                        <td
                          className="py-3 px-4 text-center align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedTransaction(t)}
                            className="px-2.5 py-1 rounded-[8px] border border-[#830908] text-[#830908] font-semibold text-[10px] hover:bg-[#830908] hover:text-white transition whitespace-nowrap"
                          >
                            Detail Struk
                          </button>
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
              totalItems={filtered.length}
              itemsPerPage={itemsPerPage}
              label="transaksi"
            />
          </div>
        </div>

        {selectedTransaction && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedTransaction(null)}
          >
            <div
              className="flex flex-col max-h-[85vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl font-poppins"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 flex items-center justify-between bg-[#830908] text-white px-5 py-4">
                <div>
                  <p className="text-sm font-bold">Detail Struk Transaksi</p>
                  <p className="text-[11px] text-white/80">{selectedTransaction.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTransaction(null)}
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-sm font-bold"
                  aria-label="Tutup detail struk"
                >
                  x
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 text-gray-600">
                  <p>
                    <span className="block text-[10px] uppercase tracking-wide text-gray-400">Tanggal</span>
                    <span className="font-semibold text-gray-800">{formatDateTime(selectedTransaction.date)}</span>
                  </p>
                  <p>
                    <span className="block text-[10px] uppercase tracking-wide text-gray-400">Kasir</span>
                    <span className="font-semibold text-gray-800">{getCashier(selectedTransaction)}</span>
                  </p>
                  <p>
                    <span className="block text-[10px] uppercase tracking-wide text-gray-400">Metode</span>
                    <span className="font-semibold text-gray-800">{selectedTransaction.method}</span>
                  </p>
                  <p>
                    <span className="block text-[10px] uppercase tracking-wide text-gray-400">Status</span>
                    <span className="font-semibold text-gray-800">{selectedTransaction.status || 'Selesai'}</span>
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <table className="w-full text-[11px]">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        <th className="py-2 px-3 text-left">Menu</th>
                        <th className="py-2 px-3 text-center whitespace-nowrap">Qty</th>
                        <th className="py-2 px-3 text-right whitespace-nowrap">Harga</th>
                        <th className="py-2 px-3 text-right whitespace-nowrap">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {getItems(selectedTransaction).length === 0 ? (
                        <tr>
                          <td colSpan="4" className="py-4 text-center text-gray-400">
                            Tidak ada item pada transaksi ini.
                          </td>
                        </tr>
                      ) : (
                        getItems(selectedTransaction).map((item, index) => (
                          <tr key={item.id ?? index} className="text-gray-700 align-top">
                            <td className="py-2 px-3 font-medium whitespace-normal break-words">{getItemName(item)}</td>
                            <td className="py-2 px-3 text-center whitespace-nowrap">{getItemQty(item)}</td>
                            <td className="py-2 px-3 text-right whitespace-nowrap">{formatRp(getItemPrice(item))}</td>
                            <td className="py-2 px-3 text-right font-semibold whitespace-nowrap">{formatRp(getItemSubtotal(item))}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="shrink-0 border-t border-dashed border-gray-300 px-5 py-4 flex items-center justify-between gap-3 bg-white">
                <div>
                  <span className="block text-[10px] font-bold text-gray-500">Total Bayar</span>
                  <span className="text-lg font-black text-[#830908]">{formatRp(selectedTransaction.total)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => triggerPrintReceipt(selectedTransaction)}
                  className="px-4 py-2 rounded-[8px] bg-[#830908] text-white text-xs font-semibold hover:bg-[#690706] transition"
                >
                  Cetak Struk
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="print-area">
        {printMode === 'receipt' && selectedTransaction && (
          <div style={{ width: '58mm', padding: '4px', fontFamily: 'monospace', fontSize: '11px' }}>
            <div style={{ textAlign: 'center', fontWeight: 'bold' }}>
              <div>DAPUR LADZIS</div>
              <div style={{ fontSize: '10px', fontWeight: 'normal' }}>Halal, Bergizi, Ladzizz</div>
            </div>
            <hr style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
            <div>ID: {selectedTransaction.id}</div>
            <div>Tgl: {formatDateTime(selectedTransaction.date)}</div>
            <div>Kasir: {getCashier(selectedTransaction)}</div>
            <div>Metode: {selectedTransaction.method}</div>
            <hr style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
            {getItems(selectedTransaction).map((item, idx) => (
              <div key={item.id ?? idx} style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
                <span>
                  {getItemName(item)} x{getItemQty(item)}
                </span>
                <span>{formatRp(getItemSubtotal(item))}</span>
              </div>
            ))}
            <hr style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '12px' }}>
              <span>TOTAL</span>
              <span>{formatRp(selectedTransaction.total)}</span>
            </div>
            <hr style={{ borderTop: '1px dashed #000', margin: '6px 0' }} />
            <div style={{ textAlign: 'center', fontSize: '10px' }}>Terima kasih atas kunjungan Anda</div>
          </div>
        )}
      </div>
    </>
  );
}