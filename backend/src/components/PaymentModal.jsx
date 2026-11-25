import React from 'react';

export default function PaymentModal({
  paymentModalOpen,
  setPaymentModalOpen,
  paymentMethod,
  setPaymentMethod,
  cashReceived,
  setCashReceived,
  totalTransaksi,
  kembalian,
  handleConfirmPayment,
  formatRp,
  qrisData
}) {
  if (!paymentModalOpen) return null;

  const quickAmounts = [
    { label: 'Uang Pas', value: totalTransaksi },
    { label: 'Rp 20.000', value: 20000 },
    { label: 'Rp 50.000', value: 50000 },
    { label: 'Rp 100.000', value: 100000 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm font-poppins">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <h3 className="text-lg font-bold text-[#830908]">Konfirmasi Pembayaran</h3>
          <button
            onClick={() => setPaymentModalOpen(false)}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Total Display */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center mb-5">
          <p className="text-xs text-amber-800 font-medium uppercase tracking-wider mb-1">Total yang Harus Dibayar</p>
          <p className="text-3xl font-extrabold text-[#830908]">{formatRp(totalTransaksi)}</p>
        </div>

        {/* Payment Method Selector */}
        <div className="mb-5">
          <label className="text-xs font-semibold text-gray-700 block mb-2">Pilih Metode Pembayaran</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('TUNAI')}
              className={`py-3 px-4 rounded-xl border-2 font-semibold text-sm flex items-center justify-center gap-2 transition ${
                paymentMethod === 'TUNAI'
                  ? 'border-[#830908] bg-[#830908] text-white shadow-md'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>TUNAI / CASH</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('QRIS')}
              className={`py-3 px-4 rounded-xl border-2 font-semibold text-sm flex items-center justify-center gap-2 transition ${
                paymentMethod === 'QRIS'
                  ? 'border-[#830908] bg-[#830908] text-white shadow-md'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              <span>QRIS</span>
            </button>
          </div>
        </div>

        {/* Cash Payment Flow */}
        {paymentMethod === 'TUNAI' ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Nominal Uang Diterima</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-sm font-bold text-gray-400">Rp</span>
                <input
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="0"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-lg font-bold text-gray-800 focus:outline-none focus:border-[#830908] focus:bg-white"
                  autoFocus
                />
              </div>
            </div>

            {/* Quick Pills */}
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCashReceived(q.value.toString())}
                  className="text-xs font-medium px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                >
                  {q.label}
                </button>
              ))}
            </div>

            {/* Calculation Result */}
            <div className="p-3 bg-gray-50 rounded-xl space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Uang Diterima:</span>
                <span className="font-semibold">{formatRp(cashReceived || 0)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-1.5">
                <span className="font-bold text-gray-700">Kembalian:</span>
                <span className={`font-bold text-sm ${kembalian < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                  {kembalian < 0 ? `Kurang ${formatRp(Math.abs(kembalian))}` : formatRp(kembalian)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* QRIS Payment Flow */
          <div className="space-y-4 text-center">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl flex flex-col items-center">
              <p className="text-xs font-bold text-gray-800 mb-1">{qrisData?.storeName || 'Dapur Laziz'}</p>
              <p className="text-[10px] text-gray-500 font-mono mb-3">NMID: {qrisData?.nmid || 'ID1020021500000'}</p>
              <div className="w-48 h-48 bg-white p-2 rounded-xl shadow-inner border border-gray-200">
                <img
                  src={qrisData?.imageUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=DapurLaziz'}
                  alt="QRIS Barcode"
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="text-[11px] text-gray-500 mt-2">Scan menggunakan GoPay, OVO, ShopeePay, BCA, Mandiri, dll.</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => setPaymentModalOpen(false)}
            className="flex-1 py-3 border border-gray-300 hover:bg-gray-100 text-gray-700 font-semibold text-sm rounded-xl transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmPayment}
            disabled={paymentMethod === 'TUNAI' && kembalian < 0}
            className={`flex-1 py-3 text-white font-semibold text-sm rounded-xl transition shadow-md ${
              paymentMethod === 'TUNAI' && kembalian < 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-[#830908] hover:bg-[#6c0706]'
            }`}
          >
            Selesaikan Transaksi
          </button>
        </div>
      </div>
    </div>
  );
}
