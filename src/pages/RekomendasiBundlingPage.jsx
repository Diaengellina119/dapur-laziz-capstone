import React, { useState } from 'react';

export default function RekomendasiBundlingPage({
  recommendations,
  aiPeriod,
  setAiPeriod,
  aiBundleSize,
  setAiBundleSize,
  aiFallback,
  setAiFallback,
  menus,
  addToCart,
  formatRp,
  setCurrentView,
  showToast
}) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      showToast('Analisis Bundling AI berhasil dimuat ulang!', 'success');
    }, 600);
  };

  const handleApplyToPOS = (rec) => {
    // Add custom bundle or top item to cart
    addToCart({
      id: 880 + rec.id,
      name: rec.title,
      price: rec.price || 26000,
      stock: 50,
      category: 'Paket'
    });
    showToast(`Paket "${rec.title}" berhasil ditambahkan ke keranjang kasir!`, 'success');
    setCurrentView('kasir');
  };

  const sortedMenus = [...menus].sort((a, b) => (b.sold || 0) - (a.sold || 0));

  return (
    <div className="p-4 lg:p-6 w-full font-poppins space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: AI Filter Controls & Maroon Bundle Cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header & Controls Panel (Gambar 10) */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-gray-800">
                Pengaturan Analisis Bundling Berbasis AI
              </h2>
              <span className="bg-[#E67E22] text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
                AI Powered
              </span>
            </div>

            {/* Filter Dropdowns with proper padding so chevron is not cramped (Gambar 10) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 pt-1">
              {/* Dropdown 1: Periode Data Penjualan */}
              <div className="flex-1">
                <label className="text-[11px] font-bold text-gray-600 block mb-1">
                  Periode Data Penjualan
                </label>
                <div className="relative">
                  <select
                    value={aiPeriod}
                    onChange={(e) => setAiPeriod(e.target.value)}
                    className="w-full appearance-none bg-[#830908] hover:bg-[#6c0706] text-white font-semibold text-xs py-2.5 pl-3.5 pr-10 rounded-xl cursor-pointer shadow-sm focus:outline-none"
                  >
                    <option value="30 Hari Terakhir" className="bg-white text-gray-800 font-normal">30 Hari Terakhir</option>
                    <option value="60 Hari Terakhir" className="bg-white text-gray-800 font-normal">60 Hari Terakhir</option>
                    <option value="90 Hari Terakhir" className="bg-white text-gray-800 font-normal">90 Hari Terakhir</option>
                  </select>
                  {/* Chevron with proper right spacing */}
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-white">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Dropdown 2: Ukuran Paket */}
              <div className="flex-1">
                <label className="text-[11px] font-bold text-gray-600 block mb-1">
                  Ukuran Paket
                </label>
                <div className="relative">
                  <select
                    value={aiBundleSize}
                    onChange={(e) => setAiBundleSize(e.target.value)}
                    className="w-full appearance-none bg-[#830908] hover:bg-[#6c0706] text-white font-semibold text-xs py-2.5 pl-3.5 pr-10 rounded-xl cursor-pointer shadow-sm focus:outline-none"
                  >
                    <option value="Kombinasi 2 Menu" className="bg-white text-gray-800 font-normal">Kombinasi 2 Menu</option>
                    <option value="Kombinasi 3 Menu" className="bg-white text-gray-800 font-normal">Kombinasi 3 Menu</option>
                    <option value="Kombinasi 4 Menu" className="bg-white text-gray-800 font-normal">Kombinasi 4 Menu</option>
                  </select>
                  {/* Chevron with proper right spacing */}
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-white">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Orange Action Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="py-2.5 px-6 bg-[#E67E22] hover:bg-[#d35400] text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95 shrink-0"
              >
                {isGenerating ? 'Menganalisis...' : 'Buat Bundling'}
              </button>
            </div>

            {/* AI Fallback Simulator Switch */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-gray-500">
              <span>Simulasi Fallback UI (Jika Server AI offline):</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiFallback}
                  onChange={(e) => setAiFallback(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#830908]"></div>
              </label>
            </div>
          </div>

          {/* AI Output Section Header */}
          <div>
            <h3 className="text-base font-bold text-gray-800">
              Hasil Rekomendasi Paket Bundling
            </h3>
            <p className="text-xs text-gray-500">
              Dihasilkan otomatis dari analisis riwayat transaksi dan asosiasi menu terlaris
            </p>
          </div>

          {/* Fallback Notice if enabled */}
          {aiFallback && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-center gap-2">
              <span>⚠️ Mode Fallback Aktif: Menampilkan rule-based heuristic bundling standar kedai.</span>
            </div>
          )}

          {/* Bundle Cards: Solid Maroon #830908 Backgrounds Plek Ketiplek Figma (Gambar 10) */}
          <div className="space-y-3.5">
            {recommendations.map((rec, index) => {
              const isFirst = index === 0;
              return (
                <div
                  key={rec.id}
                  className="bg-[#830908] text-white rounded-2xl p-4 sm:p-5 shadow-md relative overflow-hidden transition hover:shadow-lg"
                >
                  {/* Top Bar inside card */}
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2 flex-1">
                      <h4 className="text-xs sm:text-sm font-bold tracking-tight text-white leading-snug">
                        {rec.title}
                      </h4>
                      {isFirst && (
                        <span className="text-amber-300 text-sm" title="Paket Teratas">
                          👑
                        </span>
                      )}
                    </div>

                    {/* Badge */}
                    <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shrink-0 shadow-sm">
                      {rec.badge || (isFirst ? 'Paling Disarankan' : 'Kombinasi 3 Menu')}
                    </span>
                  </div>

                  {/* Reason explanation */}
                  <p className="text-[11px] sm:text-xs text-white/90 leading-relaxed font-normal mt-1">
                    <strong className="text-amber-200">Alasan :</strong> {rec.reason}
                  </p>

                  {/* Price and Apply Button */}
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/20">
                    <div>
                      <span className="text-[10px] text-white/75 uppercase tracking-wider block">Harga Paket</span>
                      <span className="text-sm sm:text-base font-extrabold text-white">
                        {formatRp(rec.price || 26000)}
                      </span>
                    </div>

                    <button
                      onClick={() => handleApplyToPOS(rec)}
                      className="bg-white hover:bg-amber-100 text-[#830908] font-bold text-xs px-3.5 py-1.5 rounded-xl shadow transition active:scale-95"
                    >
                      Terapkan ke Kasir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Orange Refresh Button at Bottom (Gambar 10) */}
          <div className="text-center pt-2">
            <button
              onClick={handleGenerate}
              className="py-2.5 px-8 bg-[#E67E22] hover:bg-[#d35400] text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95"
            >
              Muat Ulang Bundling
            </button>
          </div>
        </div>

        {/* Right 1 Col: Menu Terlaris (Gambar 10) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-gray-800">Menu Terlaris</h3>
            <p className="text-xs text-gray-400">Dasar data rekomendasi AI</p>
          </div>

          <div className="space-y-3">
            {sortedMenus.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 transition hover:bg-amber-50/40"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-white border border-gray-200">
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
                  <p className="text-xs text-[#830908] font-bold">{formatRp(item.price)}</p>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">
                    Terjual <strong className="text-gray-800">{item.sold || 100}</strong>
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Link to Sales History */}
          <div className="pt-2 border-t border-gray-100 text-center">
            <button
              onClick={() => setCurrentView('riwayat')}
              className="text-xs font-bold text-[#830908] hover:underline"
            >
              Lihat Riwayat Penjualan &gt;&gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
