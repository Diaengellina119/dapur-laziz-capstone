import React, { useState } from 'react';

const DEFAULT_MENU_IMAGE = '/assets/images/ayam-krispi.png';

export default function RekomendasiBundlingPage({
  recommendations = [],
  aiPeriod,
  setAiPeriod,
  aiBundleSize,
  setAiBundleSize,
  aiFallback,
  setAiFallback,
  aiMeta = {},
  onGenerateBundling,
  menus = [],
  formatRp,
  setCurrentView,
  showToast,
  onApplyBundle
}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [applyingId, setApplyingId] = useState(null);

  const top3Recommendations = recommendations.slice(0, 3);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await onGenerateBundling?.(aiPeriod, aiBundleSize);
      if (res?.ai_status === 'fallback') {
        showToast('Layanan AI tidak aktif, menampilkan rekomendasi cadangan.', 'warning');
      } else {
        showToast('Analisis Bundling AI berhasil dimuat ulang!', 'success');
      }
    } catch (err) {
      console.error('Gagal memuat rekomendasi bundling:', err);
      showToast('Gagal memuat rekomendasi bundling.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApplyToPOS = async (rec) => {
    if (applyingId !== null) return;
    setApplyingId(rec.id);
    try {
      await onApplyBundle?.(rec);
    } finally {
      setApplyingId(null);
    }
  };

  const sortedMenus = [...menus].sort((a, b) => (b.sold || 0) - (a.sold || 0));

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 flex flex-col xl:flex-row items-start gap-6 w-full">
        <div className="flex-1 min-w-0 w-full space-y-6">
          <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-gray-800">
                Pengaturan Analisis Bundling Berbasis AI
              </h2>
              {aiMeta?.source && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                  Sumber: {aiMeta.source}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 pt-1">
              <div className="flex-1">
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Periode Data Penjualan
                </label>
                <div className="relative">
                  <select
                    value={aiPeriod}
                    onChange={(e) => setAiPeriod(e.target.value)}
                    className="w-full appearance-none bg-[#830908] hover:bg-[#6c0706] text-white font-medium text-xs py-2.5 pl-4 pr-10 rounded-[8px] cursor-pointer shadow-xs focus:outline-none"
                  >
                    <option value="30 Hari Terakhir" className="bg-white text-gray-800">30 Hari Terakhir</option>
                    <option value="60 Hari Terakhir" className="bg-white text-gray-800">60 Hari Terakhir</option>
                    <option value="90 Hari Terakhir" className="bg-white text-gray-800">90 Hari Terakhir</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-white">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex-1">
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Ukuran Paket
                </label>
                <div className="relative">
                  <select
                    value={aiBundleSize}
                    onChange={(e) => setAiBundleSize(e.target.value)}
                    className="w-full appearance-none bg-[#830908] hover:bg-[#6c0706] text-white font-medium text-xs py-2.5 pl-4 pr-10 rounded-[8px] cursor-pointer shadow-xs focus:outline-none"
                  >
                    <option value="Kombinasi 2 Menu" className="bg-white text-gray-800">Kombinasi 2 Menu</option>
                    <option value="Kombinasi 3 Menu" className="bg-white text-gray-800">Kombinasi 3 Menu</option>
                    <option value="Kombinasi 4 Menu" className="bg-white text-gray-800">Kombinasi 4 Menu</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-white">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="py-2.5 px-7 bg-[#E67E22] hover:bg-[#d35400] disabled:opacity-60 text-white font-bold text-xs rounded-[8px] shadow-xs transition active:scale-95 shrink-0"
              >
                {isGenerating ? 'Menganalisis...' : 'Buat Bundling'}
              </button>
            </div>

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

          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-800">
              Hasil Rekomendasi Paket Bundling
            </h3>
            <span className="text-xs font-semibold text-[#830908] bg-red-50 border border-red-100 px-2.5 py-0.5 rounded-full">
              Top 3 Terpilih
            </span>
          </div>

          {aiFallback && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-center gap-2">
              <span>
                Mode Fallback Aktif: Menampilkan rekomendasi cadangan kedai
                {aiMeta?.fallback_reason ? ` (${aiMeta.fallback_reason})` : ''}.
              </span>
            </div>
          )}

          <div className="space-y-3">
            {top3Recommendations.map((rec, index) => {
              const isTop = index === 0;
              const bundleItems = Array.isArray(rec.items) ? rec.items.slice(0, 3) : [];
              const isApplying = applyingId === rec.id;
              return (
                <div
                  key={rec.id}
                  className="bg-[#830908] text-white rounded-[10px] p-4 sm:p-4.5 shadow-xs relative transition hover:shadow-md"
                >
                  {bundleItems.length > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                      {bundleItems.map((menu, menuIndex) => (
                        <div
                          key={`${rec.id}-${menu.id ?? menuIndex}`}
                          className="w-16 h-16 rounded-lg overflow-hidden border-2 border-white/30 bg-white/10 shrink-0"
                          title={menu.nama_menu}
                        >
                          <img
                            src={menu.image_url || DEFAULT_MENU_IMAGE}
                            alt={menu.nama_menu || `Menu ${menuIndex + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_MENU_IMAGE;
                            }}
                          />
                        </div>
                      ))}
                      <div className="flex-1 min-w-0 flex flex-wrap gap-1">
                        {bundleItems.map((menu, menuIndex) => (
                          <span
                            key={`${rec.id}-label-${menu.id ?? menuIndex}`}
                            className="text-[10px] leading-tight bg-white/15 border border-white/20 text-white/95 rounded-full px-2 py-0.5 truncate max-w-full"
                          >
                            {menu.nama_menu}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3 mb-1">
                    <h4 className="text-xs sm:text-sm font-bold text-white leading-snug flex-1">
                      {rec.title}
                    </h4>
                    {isTop && (
                      <span className="text-amber-300 text-base shrink-0" title="Paket Teratas">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 1.6l2 4.4 4.8.5-3.6 3.2 1 4.7L10 12l-4.2 2.4 1-4.7L3.2 6.5 8 6l2-4.4z" />
                        </svg>
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] sm:text-xs text-white/95 leading-relaxed font-normal mt-1">
                    <span className="font-bold text-amber-200">Alasan :</span> {rec.reason}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/20">
                    <div>
                      <span className="text-[10px] text-white/75 block">Harga Paket</span>
                      <span className="text-sm font-extrabold text-white">
                        {formatRp(rec.price || 0)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApplyToPOS(rec)}
                      disabled={isApplying}
                      className="bg-white hover:bg-amber-100 disabled:opacity-60 text-[#830908] font-bold text-xs px-3.5 py-1.5 rounded-[6px] shadow-xs transition active:scale-95"
                    >
                      {isApplying ? 'Menerapkan...' : 'Terapkan ke Kasir'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="py-2.5 px-8 bg-[#E67E22] hover:bg-[#d35400] disabled:opacity-60 text-white font-bold text-xs rounded-[8px] shadow-xs transition active:scale-95"
            >
              {isGenerating ? 'Memuat Ulang...' : 'Muat Ulang Bundling'}
            </button>
          </div>
        </div>

        <div className="w-full xl:w-[320px] shrink-0 bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-gray-800">Menu Terlaris</h3>

          <div className="space-y-3">
            {sortedMenus.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-2.5 bg-[#F9F9F9] rounded-xl border border-gray-100"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-white border border-gray-200">
                  <img
                    src={item.image || DEFAULT_MENU_IMAGE}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_MENU_IMAGE;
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
                    Terjual <span className="font-bold">{item.sold || 0}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setCurrentView('riwayat')}
              className="w-full py-2.5 bg-[#F4F4F4] hover:bg-gray-200 text-[#830908] font-bold text-xs rounded-xl transition text-center block"
            >
              Lihat Riwayat Penjualan &gt;&gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
