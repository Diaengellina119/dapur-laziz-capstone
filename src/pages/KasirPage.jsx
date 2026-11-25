import React from 'react';

export default function KasirPage({
  menus,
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
  const categories = ['Semua', 'Makanan', 'Minuman', 'Paket'];

  const filteredMenus = menus.filter((item) => {
    const matchCategory = posCategory === 'Semua' || item.category === posCategory;
    const matchSearch = item.name.toLowerCase().includes(posSearch.toLowerCase());
    return matchCategory && matchSearch && item.active !== false;
  });

  return (
    <div
      className="p-4 lg:p-6 w-full min-h-screen font-poppins relative bg-cover bg-center"
      style={{ backgroundImage: "url('/assets/images/bg-pattern.png')" }}
    >
      {/* Side-by-side flex container: Pesanan Baru NEVER drops below menu catalog */}
      <div className="flex flex-col lg:flex-row items-start gap-6 w-full">
        {/* Left Side: Search Bar, Category Filters & Menu Catalog Grid */}
        <div className="flex-1 min-w-0 w-full">
          {/* Top Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
            {/* Search Input with Internal Search Icon and Proper Spacing */}
            <div className="relative flex-1 min-w-[220px]">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                placeholder="Cari menu makanan atau minuman..."
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#C4C4C4] rounded-[10px] text-xs focus:outline-none focus:border-[#830908] shadow-xs text-gray-800 placeholder-gray-400"
              />
              {posSearch && (
                <button
                  onClick={() => setPosSearch('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Pills (Semua, Makanan, Minuman, Paket) */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
              {categories.map((cat) => {
                const isActive = posCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setPosCategory(cat)}
                    className={`px-5 py-2.5 rounded-[10px] text-xs font-semibold transition shadow-xs ${
                      isActive
                        ? 'bg-[#830908] text-white shadow-sm'
                        : 'bg-white hover:bg-gray-50 text-gray-800 border border-[#C4C4C4]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Menu Catalog Grid: 4 Columns as in Figma */}
          {filteredMenus.length === 0 ? (
            <div className="bg-white/90 border border-dashed border-gray-300 rounded-2xl p-12 text-center backdrop-blur-xs">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-3 text-amber-800 text-lg">
                🔍
              </div>
              <p className="text-gray-700 font-semibold text-sm">Tidak ada menu yang sesuai.</p>
              <p className="text-gray-400 text-xs mt-1">Coba gunakan kata kunci pencarian atau kategori lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMenus.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                >
                  {/* Food Image with Stock Badge */}
                  <div className="relative w-full h-36 bg-gray-50 overflow-hidden">
                    <img
                      src={item.image || '/assets/images/ayam-krispi.png'}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      onError={(e) => {
                        e.target.src = '/assets/images/ayam-krispi.png';
                      }}
                    />
                    <span className="absolute top-2 right-2 bg-[#830908] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                      Stok: {item.stock}
                    </span>
                  </div>

                  {/* Menu Details & Action */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4
                        className="text-xs font-bold text-gray-800 line-clamp-1 title"
                        title={item.name}
                      >
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-0.5">{item.category}</p>
                      <p className="text-sm font-extrabold text-[#830908] mt-1.5">
                        {formatRp(item.price)}
                      </p>
                    </div>

                    <button
                      onClick={() => addToCart(item)}
                      disabled={item.stock <= 0}
                      className={`w-full mt-3 py-2 px-3 rounded-[8px] text-xs font-semibold flex items-center justify-center gap-1 transition active:scale-95 ${
                        item.stock <= 0
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-[#830908] hover:bg-[#6c0706] text-white shadow-xs'
                      }`}
                    >
                      <span>+</span>
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Pesanan Baru Cart Panel (Sticky Side-by-Side as in Figma Gambar 3) */}
        <div className="w-full lg:w-[360px] xl:w-[390px] shrink-0 sticky top-20 bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-xs font-poppins">
          {/* Cart Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <h3 className="text-base font-bold text-gray-800">Pesanan Baru</h3>
            <span className="bg-red-50 text-[#830908] font-bold text-xs px-2.5 py-1 rounded-full border border-red-100">
              #0001
            </span>
          </div>

          {/* Cart Items List */}
          <div className="min-h-[200px] max-h-[340px] overflow-y-auto space-y-2.5 pr-1">
            {cart.length === 0 ? (
              <div className="py-14 text-center text-gray-400">
                <p className="text-xs font-medium">Belum ada item dipilih</p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Pilih menu di sebelah kiri untuk menambahkan
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100 gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{item.name}</p>
                    <p className="text-[11px] text-[#830908] font-semibold">{formatRp(item.price)}</p>
                  </div>

                  {/* Quantity Increment/Decrement Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => updateCartQty(item.id, -1)}
                      className="w-6 h-6 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 flex items-center justify-center text-xs font-bold transition"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-gray-800">{item.qty}</span>
                    <button
                      onClick={() => updateCartQty(item.id, 1)}
                      className="w-6 h-6 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 flex items-center justify-center text-xs font-bold transition"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeCartItem(item.id)}
                      className="w-6 h-6 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center text-xs ml-1 transition"
                      title="Hapus"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Price Calculation Summary */}
          <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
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
                  className="w-24 text-right px-2 py-0.5 border border-gray-200 rounded text-xs focus:outline-none focus:border-[#830908]"
                />
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-gray-200 pt-3">
              <span className="text-sm font-bold text-gray-800">Total Transaksi</span>
              <span className="text-xl font-extrabold text-[#830908]">
                {formatRp(totalTransaksi)}
              </span>
            </div>
          </div>

          {/* Action Button: Lanjutkan Pembayaran */}
          <button
            onClick={() => setPaymentModalOpen(true)}
            disabled={cart.length === 0}
            className={`w-full mt-5 py-3 rounded-[10px] font-bold text-xs tracking-wide transition shadow-sm ${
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
