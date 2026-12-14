import React, { useState } from 'react';

const STRATEGY_OPTIONS = [
  {
    id: 'best_seller',
    label: 'Paling Laris',
    desc: 'Kombinasi menu terlaris dengan diskon bundling ringan (~8%)',
  },
  {
    id: 'mix_promo',
    label: 'Laris + Kurang Laku + Promo',
    desc: 'Menu laris menarik penjualan menu kurang laku (~15% promo)',
  },
  {
    id: 'slow_moving',
    label: 'Kurang Laku + Promo',
    desc: 'Promo diskon agresif (~20%) untuk mendorong menu kurang laku',
  },
];

export default function RekomendasiBundlingPage({
  recommendations = [],
  aiPeriod,
  setAiPeriod,
  aiBundleSize,
  setAiBundleSize,
  aiStrategy = 'best_seller',
  setAiStrategy,
  aiHppRatio = 0.6,
  setAiHppRatio,
  aiFallback,
  setAiFallback,
  aiMeta = {},
  onGenerateBundling,
  menus = [],
  addToCart,
  onApplyBundle,
  formatRp,
  setCurrentView,
  showToast
}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const top3Recommendations = recommendations.slice(0, 3);

  const triggerGenerate = async (
    nextPeriod = aiPeriod,
    nextSize = aiBundleSize,
    nextStrategy = aiStrategy,
    nextHpp = aiHppRatio
  ) => {
    setIsGenerating(true);
    try {
      const res = await onGenerateBundling?.(nextPeriod, nextSize, nextStrategy, nextHpp);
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

  const handleStrategySelect = (strategyId) => {
    setAiStrategy?.(strategyId);
    triggerGenerate(aiPeriod, aiBundleSize, strategyId, aiHppRatio);
  };

  const handleHppChange = (newRatio) => {
    setAiHppRatio?.(newRatio);
    triggerGenerate(aiPeriod, aiBundleSize, aiStrategy, newRatio);
  };

  const handleApplyToPOS = (rec) => {
    if (onApplyBundle) {
      onApplyBundle(rec);
      return;
    }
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
  const activeStrategyInfo = STRATEGY_OPTIONS.find((s) => s.id === aiStrategy) || STRATEGY_OPTIONS[0];

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 flex flex-col xl:flex-row items-start gap-6 w-full">
        {/* Left: AI Controls & Bundling Cards */}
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

            {/* Segmented Buttons: Strategi Bundling */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">
                Strategi Rekomendasi Bundling
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-gray-100 rounded-xl border border-gray-200">
                {STRATEGY_OPTIONS.map((opt) => {
                  const active = aiStrategy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => handleStrategySelect(opt.id)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold transition text-center ${
                        active
                          ? 'bg-[#830908] text-white shadow-xs'
                          : 'text-gray-700 hover:bg-white/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-gray-500">{activeStrategyInfo.desc}</p>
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

              <div className="sm:w-36">
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Asumsi HPP / Modal
                </label>
                <select
                  value={aiHppRatio}
                  onChange={(e) => handleHppChange(Number(e.target.value))}
                  className="w-full bg-white border border-gray-300 text-gray-800 font-semibold text-xs py-2.5 px-3 rounded-[8px] cursor-pointer focus:outline-none"
                >
                  <option value={0.4}>40% (Margin 60%)</option>
                  <option value={0.5}>50% (Margin 50%)</option>
                  <option value={0.6}>60% (Default)</option>
                  <option value={0.7}>70% (Margin 30%)</option>
                  <option value={0.75}>75% (Margin 25%)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => triggerGenerate()}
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

          <div className="space-y-4">
            {top3Recommendations.map((rec, index) => {
              const isTop = index === 0;
              const pc = rec.profit_comparison;
              const profitUp = pc && pc.profit_diff >= 0;
              const isExpanded = expandedId === rec.id;
              const hematRp =
                rec.normal_price && rec.normal_price > rec.price
                  ? rec.normal_price - rec.price
                  : pc?.discount_amount || 0;

              return (
                <div
                  key={rec.id}
                  onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                  className="bg-[#830908] text-white rounded-[12px] p-4 sm:p-5 shadow-xs relative transition hover:shadow-md space-y-3 cursor-pointer select-none"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-1">
                      {rec.badge && (
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wide bg-amber-300 text-[#830908] px-2 py-0.5 rounded-full">
                          {rec.badge}
                        </span>
                      )}
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {rec.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isTop && (
                        <span className="text-amber-300 text-lg" title="Paket Teratas">
                          👑
                        </span>
                      )}
                      <span className="text-[11px] font-semibold bg-white/15 px-2.5 py-1 rounded-md text-white/90">
                        {isExpanded ? 'Tutup Rincian ▲' : 'Lihat Rincian ▼'}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] sm:text-xs text-white/95 leading-relaxed font-normal">
                    <span className="font-bold text-amber-200">Alasan :</span> {rec.reason}
                  </p>

                  {/* Ringkasan Harga Awal vs Harga Setelah Promo */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-black/20 border border-white/15 rounded-lg p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-white/70 block">Harga Awal (Satuan)</span>
                      <span className="font-bold text-white/80 line-through">
                        {formatRp(rec.normal_price || rec.price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-amber-200 block">Harga Setelah Promo</span>
                      <span className="font-extrabold text-white text-sm">
                        {formatRp(rec.price || 26000)}
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex items-center sm:justify-end">
                      {hematRp > 0 ? (
                        <span className="text-[11px] font-bold bg-emerald-400 text-emerald-950 px-2.5 py-1 rounded-full">
                          Hemat {formatRp(hematRp)} ({pc?.discount_pct || Math.round((hematRp / rec.normal_price) * 100)}%)
                        </span>
                      ) : (
                        <span className="text-[11px] text-white/70">Paket Hemat</span>
                      )}
                    </div>
                  </div>

                  {/* Rincian Lengkap saat Card Diklik */}
                  {isExpanded && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="bg-white text-gray-800 rounded-xl p-3.5 space-y-3 text-xs cursor-default"
                    >
                      {Array.isArray(rec.items) && rec.items.length > 0 && (
                        <div className="space-y-1.5">
                          <h5 className="font-bold text-[#830908] text-xs">
                            Rincian Item &amp; Perhitungan Harga
                          </h5>
                          <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                            {rec.items.map((item) => (
                              <div
                                key={item.menu_id}
                                className="flex items-center justify-between px-3 py-2 bg-gray-50/70"
                              >
                                <div className="min-w-0 pr-2">
                                  <p className="font-semibold text-gray-800 truncate">
                                    {item.nama_menu}
                                  </p>
                                  <p className="text-[10px] text-gray-500">
                                    {item.kategori} • {item.tier || 'Menu'} ({item.total_sold ?? 0} terjual)
                                  </p>
                                </div>
                                <span className="font-bold text-gray-800 shrink-0">
                                  {formatRp(item.harga)}
                                </span>
                              </div>
                            ))}
                            <div className="flex items-center justify-between px-3 py-1.5 bg-white text-gray-600">
                              <span>Total Harga Awal</span>
                              <span className="font-semibold">{formatRp(rec.normal_price)}</span>
                            </div>
                            <div className="flex items-center justify-between px-3 py-1.5 bg-emerald-50 text-emerald-700">
                              <span>Potongan Promo Bundling</span>
                              <span className="font-bold">-{formatRp(hematRp)}</span>
                            </div>
                            <div className="flex items-center justify-between px-3 py-2 bg-red-50 text-[#830908] font-extrabold">
                              <span>Harga Akhir Bundling</span>
                              <span>{formatRp(rec.price)}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {rec.metrics && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                            <span className="text-gray-500 block text-[10px]">Dibeli Bareng</span>
                            <span className="font-bold text-gray-800">
                              {rec.metrics.co_occurrence}/{rec.metrics.total_transactions} trx
                            </span>
                          </div>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                            <span className="text-gray-500 block text-[10px]">Support</span>
                            <span className="font-bold text-gray-800">
                              {(rec.metrics.support * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                            <span className="text-gray-500 block text-[10px]">Confidence</span>
                            <span className="font-bold text-gray-800">
                              {(rec.metrics.confidence * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                            <span className="text-gray-500 block text-[10px]">Lift</span>
                            <span className="font-bold text-gray-800">
                              {rec.metrics.lift.toFixed(2)}x
                            </span>
                          </div>
                        </div>
                      )}

                      {pc && (
                        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 space-y-2 text-[11px]">
                          <div className="flex items-center justify-between font-bold text-gray-800">
                            <span>Simulasi Untung: Promo vs Tanpa Promo (HPP {Math.round(pc.hpp_ratio * 100)}%)</span>
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold ${
                                profitUp ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-200 text-amber-900'
                              }`}
                            >
                              Selisih: {profitUp ? '+' : ''}{formatRp(pc.profit_diff)}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="bg-white border border-gray-200 rounded-md p-2">
                              <span className="text-gray-500 block text-[10px]">
                                Tanpa Promo ({pc.baseline_units} paket • Omzet {formatRp(pc.revenue_without_promo)})
                              </span>
                              <span className="font-bold text-gray-800 text-xs">
                                Estimasi Laba: {formatRp(pc.profit_without_promo)}
                              </span>
                            </div>
                            <div className="bg-white border border-emerald-200 rounded-md p-2">
                              <span className="text-gray-500 block text-[10px]">
                                Dengan Promo ({pc.promo_units} paket, +{pc.uplift_pct}% • Omzet {formatRp(pc.revenue_with_promo)})
                              </span>
                              <span className="font-bold text-emerald-700 text-xs">
                                Estimasi Laba: {formatRp(pc.profit_with_promo)}
                              </span>
                            </div>
                          </div>

                          <p className="text-[11px] text-gray-700 leading-snug">
                            <span className="font-semibold">Keputusan Strategis:</span> {pc.verdict}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-white/20">
                    <span className="text-[11px] text-white/80">
                      {isExpanded ? 'Klik header kartu untuk menutup rincian' : 'Klik kartu untuk rincian item & simulasi untung'}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyToPOS(rec);
                      }}
                      className="bg-white hover:bg-amber-100 text-[#830908] font-bold text-xs px-3.5 py-1.5 rounded-[6px] shadow-xs transition active:scale-95"
                    >
                      Terapkan ke Kasir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => triggerGenerate()}
              disabled={isGenerating}
              className="py-2.5 px-8 bg-[#E67E22] hover:bg-[#d35400] disabled:opacity-60 text-white font-bold text-xs rounded-[8px] shadow-xs transition active:scale-95"
            >
              {isGenerating ? 'Memuat Ulang...' : 'Muat Ulang Bundling'}
            </button>
          </div>
        </div>

        {/* Right Sidebar: Menu Terlaris */}
        <div className="w-full xl:w-[320px] shrink-0 bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-800">Menu Terlaris</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Referensi performa penjualan item aktif saat ini
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {sortedMenus.slice(0, 6).map((item, idx) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-red-50 text-[#830908] font-bold text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{item.name}</p>
                    <p className="text-[10px] text-gray-400">{formatRp(item.price)}</p>
                  </div>
                </div>
                <span className="font-bold text-gray-700 shrink-0">
                  {item.sold || 0} terjual
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
