import React, { useEffect, useState } from 'react';
import MenuCard from '../components/MenuCard';
import Pagination from '../components/Pagination';
import { POS_CATEGORIES } from '../constants/menuCategories';

export default function KasirPage({
  menus,
  transactions = [],
  cart,
  addToCart,
  updateCartQty,
  removeCartItem,
  subtotal,
  totalTransaksi,
  discountAmount,
  setDiscountAmount,
  posCategory,
  setPosCategory,
  posSearch,
  setPosSearch,
  setPaymentModalOpen,
  formatRp
}) {
  const categories = POS_CATEGORIES;
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const notaNumber = `#${String(transactions.length + 1).padStart(4, '0')}`;
  const cartQtyById = cart.reduce((acc, item) => {
    acc[item.id] = (acc[item.id] || 0) + Number(item.qty || 0);
    return acc;
  }, {});

  const filteredMenus = menus.filter((item) => {
    const category = String(item?.category ?? '').trim().toLowerCase();
    const name = String(item?.name ?? '').toLowerCase();
    const selected = String(posCategory ?? '').toLowerCase();

    let matchCat = selected === 'semua' || category === selected;

    if (!matchCat && category === 'makanan') {
      if (selected === 'ayam') matchCat = name.includes('ayam');
      if (selected === 'paket') matchCat = name.includes('paket');
      if (selected === 'nasi cokot') matchCat = name.includes('nasi cokot') || name.includes('nasi');
      if (selected === 'add on') matchCat = name.includes('sambel') || name.includes('tambahan');
      if (selected === 'minuman') matchCat = name.includes('es ') || name.includes('teh');
    }

    const matchSearch = name.includes(String(posSearch ?? '').toLowerCase());
    return matchCat && matchSearch && item.active !== false;
  });
  const totalPages = Math.max(1, Math.ceil(filteredMenus.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMenus = filteredMenus.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [posSearch, posCategory]);
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-start gap-5 w-full">
        <div className="flex-1 min-w-0 w-full lg:w-[68%] xl:w-[70%] space-y-4">
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full">
            <div className="relative w-full sm:w-[190px] shrink-0">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Cari Nama Menu"
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
                className="w-full pl-8 pr-7 py-2 bg-white border border-[#C4C4C4] rounded-[10px] text-xs focus:outline-none focus:border-[#830908] shadow-xs text-gray-800 placeholder-gray-400"
              />
              {posSearch && (
                <button
                  onClick={() => setPosSearch('')}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-xs text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 shrink-0">
              {categories.map((cat) => {
                const isActive = posCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setPosCategory(cat)}
                    className={`px-3 sm:px-3.5 py-2 rounded-[10px] text-xs font-semibold whitespace-nowrap transition shadow-xs ${
                      isActive
                        ? 'bg-[#830908] text-white shadow-xs'
                        : 'bg-white hover:bg-gray-50 text-gray-800 border border-[#C4C4C4]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredMenus.length === 0 ? (
            <div className="bg-white/90 border border-dashed border-gray-300 rounded-2xl p-10 text-center backdrop-blur-xs">
              <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-2 text-amber-800 text-base">
                🔍
              </div>
              <p className="text-gray-700 font-semibold text-xs">Tidak ada menu yang sesuai.</p>
              <p className="text-gray-400 text-[11px] mt-0.5">Coba gunakan kata kunci pencarian atau kategori lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5 w-full">
              {paginatedMenus.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  availableStock={Math.max(0, Number(item.stock ?? 0) - (cartQtyById[item.id] || 0))}
                  onAddToCart={addToCart}
                  formatRp={formatRp}
                />
              ))}
            </div>
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredMenus.length}
            itemsPerPage={itemsPerPage}
            label="menu"
          />
        </div>

        <div className="w-full lg:w-[32%] xl:w-[30%] lg:max-w-[360px] shrink-0 sticky top-4 lg:top-0 bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-xs font-poppins">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3.5">
            <h3 className="text-base font-bold text-gray-800">Pesanan Baru</h3>
            <span className="bg-red-50 text-[#830908] font-bold text-xs px-2.5 py-1 rounded-full border border-red-100">
              {notaNumber}
            </span>
          </div>

          <div className="min-h-[190px] max-h-[320px] overflow-y-auto space-y-2 pr-1">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <p className="text-xs font-medium">Belum ada item dipilih</p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Pilih menu di sebelah kiri untuk menambahkan
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-xl border border-gray-100 gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{item.name}</p>
                    <p className="text-[11px] text-[#830908] font-semibold">{formatRp(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateCartQty(item.id, -1);
                      }}
                      className="w-5 h-5 rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 flex items-center justify-center text-xs font-bold transition"
                    >
                      -
                    </button>
                    <span className="w-5 text-center text-xs font-bold text-gray-800">{item.qty}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateCartQty(item.id, 1);
                      }}
                      className="w-5 h-5 rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 flex items-center justify-center text-xs font-bold transition"
                    >
                      +
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCartItem(item.id);
                      }}
                      className="w-5 h-5 rounded-md text-red-500 hover:bg-red-50 flex items-center justify-center text-xs ml-0.5 transition"
                      title="Hapus"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-100 mt-3 pt-3 space-y-1.5">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-800">{formatRp(subtotal)}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>Diskon</span>
              <div className="flex items-center gap-1">
                <span>-</span>
                <input
                  type="number"
                  min="0"
                  value={discountAmount || ''}
                  onChange={(e) => setDiscountAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="0"
                  className="w-20 text-right px-1.5 py-0.5 border border-gray-200 rounded text-xs focus:outline-none focus:border-[#830908]"
                />
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-gray-200 pt-2.5">
              <span className="text-xs sm:text-sm font-bold text-gray-800">Total Transaksi</span>
              <span className="text-lg sm:text-xl font-extrabold text-[#830908]">
                {formatRp(totalTransaksi)}
              </span>
            </div>
          </div>

          <button
            onClick={() => setPaymentModalOpen(true)}
            disabled={cart.length === 0}
            className={`w-full mt-4 py-2.5 sm:py-3 rounded-[10px] font-bold text-xs tracking-wide transition shadow-sm ${
              cart.length === 0
                ? 'bg-[#E5E7EB] text-gray-400 cursor-not-allowed shadow-none'
                : 'bg-[#830908] hover:bg-[#6c0706] text-white active:scale-95'
            }`}
          >
            Lanjutkan Pembayaran
          </button>
        </div>
      </div>
    </div>
  );
}
