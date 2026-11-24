import React, { useState, useEffect } from 'react';
import { AuthService, MenuService, TransactionService, ExpenseService, ReportService, RecommendationService } from './services/api';

export default function App() {
  // Session & Navigation State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState({ name: 'Abdullah Zakiy', role: 'Karyawan' });
  const [currentView, setCurrentView] = useState('kasir'); // 'kasir' | 'rekapan' | 'riwayat' | 'pengeluaran' | 'ai-analytics' | 'pengaturan'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data States
  const [menus, setMenus] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total_omzet: 0, total_biaya: 0, estimasi_laba: 0, total_transaksi: 0, tunai_total: 0, qris_total: 0 });
  const [recommendations, setRecommendations] = useState([]);

  // POS State
  const [cart, setCart] = useState([]);
  const [posCategory, setPosCategory] = useState('Semua');
  const [posSearch, setPosSearch] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  // Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('TUNAI');
  const [cashReceived, setCashReceived] = useState('');

  // AI Fallback Simulator
  const [aiFallback, setAiFallback] = useState(false);

  // Toast / Feedback State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const formatRp = (num) => "Rp " + Number(num || 0).toLocaleString("id-ID");

  // Helper gambar statis bawaan frontend (mengabaikan kolom image database)
  const getMenuImage = (item) => {
    const name = (item?.name || '').toLowerCase();
    const category = (item?.category || '').toLowerCase();

    if (name.includes('ayam') || category === 'paket') {
      return '/assets/ayam-krispi.png';
    }
    return '/assets/menu-card.png';
  };

  // Load Initial Data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [m, t, e, s, r] = await Promise.all([
        MenuService.getMenus(),
        TransactionService.getTransactions(),
        ExpenseService.getExpenses(),
        ReportService.getSummary('hari'),
        RecommendationService.getBundling(30)
      ]);
      setMenus(m);
      setTransactions(t);
      setExpenses(e);
      setSummary(s);
      setRecommendations(r.recommendations || []);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Login handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const u = e.target.username.value;
    const p = e.target.password.value;
    try {
      const res = await AuthService.login(u, p);
      setIsLoggedIn(true);
      setCurrentUser(res.user_profile);
      showToast(`Selamat datang ${res.user_profile.name}!`, 'success');
      setCurrentView('kasir');
    } catch {
      showToast('Login Gagal! Silakan hubungi Owner untuk verifikasi.', 'error');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Keluar dari aplikasi kasir Dapur Laziz?')) {
      AuthService.logout();
      setIsLoggedIn(false);
      showToast('Anda telah logout.', 'info');
    }
  };

  // Cart operations
  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        if (existing.qty >= item.stock) {
          showToast(`Stok ${item.name} tersisa ${item.stock}`, 'warning');
          return prev;
        }
        return prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) => prev.map((c) => {
      if (c.id === id) {
        const newQty = c.qty + delta;
        return newQty > 0 ? { ...c, qty: newQty } : null;
      }
      return c;
    }).filter(Boolean));
  };

  const removeCartItem = (id) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const subtotal = cart.reduce((acc, c) => acc + (c.price * c.qty), 0);
  const totalTransaksi = Math.max(0, subtotal - discountAmount);
  const kembalian = (parseFloat(cashReceived) || 0) - totalTransaksi;

  // Checkout & Save Transaction
  const handleConfirmPayment = async () => {
    if (paymentMethod === 'TUNAI' && (parseFloat(cashReceived) || 0) < totalTransaksi) {
      alert('Transaksi Ditolak! Uang yang diterima kurang dari total transaksi.');
      return;
    }

    try {
      const trxData = {
        tanggal: new Date().toISOString(),
        items: cart,
        total_bayar: totalTransaksi,
        metode_bayar: paymentMethod,
        uang_diterima: paymentMethod === 'TUNAI' ? parseFloat(cashReceived) : totalTransaksi
      };
      const res = await TransactionService.createTransaction(trxData);
      showToast(`Transaksi ${res.transaction_id} berhasil disimpan! (${paymentMethod})`, 'success');
      setCart([]);
      setDiscountAmount(0);
      setCashReceived('');
      setPaymentModalOpen(false);
      await loadData();
    } catch {
      showToast('Gagal memproses transaksi', 'error');
    }
  };

  // Create Expense handler
  const handleAddExpense = async (e) => {
    e.preventDefault();
    const f = e.target;
    const expData = {
      tanggal: f.date.value,
      kategori: f.category.value,
      keterangan: f.title.value,
      nominal: parseFloat(f.amount.value) || 0
    };
    try {
      await ExpenseService.createExpense(expData);
      showToast('Pencatatan pengeluaran usaha berhasil disimpan!', 'success');
      f.reset();
      await loadData();
    } catch {
      showToast('Gagal mencatat pengeluaran', 'error');
    }
  };

  // ================= VIEW: LOGIN PAGE =================
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center relative bg-white overflow-hidden font-poppins">
        {toast && (
          <div className="toast toast-top toast-end z-50">
            <div className={`alert ${toast.type === 'error' ? 'alert-error' : 'alert-success'} text-white text-xs py-2 px-4 shadow`}>
              <span>{toast.message}</span>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none" style={{ backgroundImage: "url('/assets/bg-pattern.png')" }} />
        <div className="relative z-10 w-full max-w-[430px] mx-4 bg-white border border-[#C4C4C4] rounded-[16px] p-8 shadow-xl flex flex-col items-center">
          <div className="w-[140px] h-[180px] mb-4 flex items-center justify-center">
            <img src="/assets/logo.png" alt="Dapur Ladziz" className="max-h-full object-contain" onError={(e) => { e.target.src = 'https://placehold.co/140x180/830908/ffffff?text=Dapur+Laziz'; }} />
          </div>
          <h1 className="text-3xl font-semibold text-[#2A1D1F] tracking-wide mb-6">Login</h1>
          <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
            <input 
              name="username" 
              type="text" 
              defaultValue="zakiy" 
              placeholder="Username" 
              required 
              className="w-full h-12 bg-[#F5F5F5] border border-[#C4C4C4] rounded-[10px] px-4 text-sm focus:outline-none focus:border-[#830908]"
            />
            <input 
              name="password" 
              type="password" 
              defaultValue="dapurlaziz123" 
              placeholder="Kata sandi" 
              required 
              className="w-full h-12 bg-[#F5F5F5] border border-[#C4C4C4] rounded-[10px] px-4 text-sm focus:outline-none focus:border-[#830908]"
            />
            <button type="submit" className="w-full h-12 bg-[#830908] hover:bg-[#AB1D1C] text-white font-medium text-sm tracking-wider rounded-[10px] shadow transition">
              Masuk
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-6 text-center">Demo: <span className="font-semibold text-[#830908]">zakiy</span> / <span className="font-semibold text-[#830908]">dapurlaziz123</span></p>
        </div>
      </div>
    );
  }

  // ================= VIEW: MAIN APP =================
  return (
    <div className="min-h-screen flex flex-col bg-white font-poppins text-[#2A1D1F]">
      {/* Toast */}
      {toast && (
        <div className="toast toast-top toast-end z-50">
          <div className={`alert ${toast.type === 'error' ? 'alert-error' : toast.type === 'warning' ? 'alert-warning' : 'alert-success'} text-white text-xs py-2 px-4 shadow`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="h-20 bg-white border-b border-[#EBEBEB] px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-[#2A1D1F] hover:bg-gray-100 rounded-lg">
            <img src="/assets/hamburger.svg" alt="Menu" className="w-7 h-7" onError={(e) => { e.target.style.display='none'; }} />
            <span className="sr-only">Menu</span>
          </button>
          <div>
            <h2 className="text-xl font-semibold text-[#240e0f] leading-none">Dapur Ladziz</h2>
            <p className="text-xs text-[#DC0C0B] font-medium tracking-wide mt-1">Halal, Bergizi, Ladzizz</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 text-sm font-semibold text-[#2A1D1F]">
            <img src="/assets/calendar.svg" alt="Calendar" className="w-5 h-5" />
            <span>24 November 2026</span>
          </div>

          <div className="flex items-center gap-3">
            <img src="/assets/avatar.png" alt="Avatar" className="w-10 h-10 rounded-full border border-gray-300 object-cover" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-[#2A1D1F] leading-tight">{currentUser.name}</p>
              <p className="text-xs text-gray-500">{currentUser.role}</p>
            </div>
            <button onClick={handleLogout} className="text-xs text-red-600 hover:underline ml-2">Keluar</button>
          </div>
        </div>
      </header>

      {/* BODY (SIDEBAR + MAIN CONTENT) */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* SIDEBAR */}
        <aside className={`${sidebarOpen ? 'block' : 'hidden lg:flex'} w-64 bg-[#F5F5F5] border-r border-[#C4C4C4] flex-col justify-between py-6 z-30 fixed lg:static inset-y-20 left-0`}>
          <div className="space-y-4 px-3">
            <div className="px-3 flex items-center gap-3 mb-4">
              <img src="/assets/logo.png" alt="Logo" className="w-9 h-9 object-contain" />
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase">POS System</p>
                <p className="text-sm font-bold text-[#830908]">Dapur Ladziz</p>
              </div>
            </div>

            <nav className="space-y-1.5">
              {[
                { id: 'kasir', label: 'Kasir (POS)', icon: 'fa-cash-register' },
                { id: 'rekapan', label: 'Rekap Keuangan', icon: 'fa-chart-pie' },
                { id: 'riwayat', label: 'Riwayat Transaksi', icon: 'fa-receipt' },
                { id: 'pengeluaran', label: 'Pengeluaran Usaha', icon: 'fa-file-invoice-dollar' },
                { id: 'ai-analytics', label: 'Analisis AI', icon: 'fa-wand-magic-sparkles', badge: 'AI' },
                { id: 'pengaturan', label: 'Akun & Kedai', icon: 'fa-gear' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-[10px] text-sm font-semibold transition ${
                    currentView === item.id 
                      ? 'bg-white text-[#830908] border border-[#830908] shadow-sm' 
                      : 'text-[#2A1D1F] hover:bg-gray-200'
                  }`}
                >
                  <i className={`fa-solid ${item.icon} w-5`}></i>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && <span className="badge badge-warning badge-xs">{item.badge}</span>}
                </button>
              ))}
            </nav>
          </div>

          <div className="px-4 pt-4 border-t border-gray-300">
            <button onClick={handleLogout} className="w-full flex items-center gap-2 text-sm text-red-600 hover:text-red-700 py-2">
              <i className="fa-solid fa-right-from-bracket"></i>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* MAIN VIEW CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#FAFAFA]">
          
          {/* ================= VIEW 1: KASIR ================= */}
          {currentView === 'kasir' && (
            <div className="flex flex-col xl:flex-row gap-6">
              {/* Menu Catalog */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <input
                    type="text"
                    value={posSearch}
                    onChange={(e) => setPosSearch(e.target.value)}
                    placeholder="Cari menu makanan atau minuman..."
                    className="flex-1 h-12 bg-white border border-[#C4C4C4] rounded-[10px] px-4 text-sm shadow-sm focus:outline-none focus:border-[#830908]"
                  />
                  <div className="flex gap-2">
                    {['Semua', 'Makanan', 'Minuman', 'Paket'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setPosCategory(cat)}
                        className={`px-4 py-2.5 rounded-[10px] text-sm font-semibold transition ${
                          posCategory === cat ? 'bg-[#830908] text-white' : 'bg-white border border-[#C4C4C4] text-[#2A1D1F] hover:bg-gray-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {menus
                    .filter((m) => (posCategory === 'Semua' || m.category === posCategory) && m.name.toLowerCase().includes(posSearch.toLowerCase()))
                    .map((item) => (
                      <div
                        key={item.id}
                        onClick={() => addToCart(item)}
                        className="bg-white border border-[#C4C4C4] rounded-[10px] overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                      >
                        <div className="h-36 relative bg-gray-100">
                          <img 
                            src={getMenuImage(item)} 
                            alt={item.name} 
                            className="w-full h-full object-cover" 
                            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/assets/menu-card.png'; }} 
                          />
                          <span className={`absolute top-2 right-2 badge ${item.stock < 10 ? 'badge-error' : 'badge-ghost'} badge-sm text-white`}>
                            Stok: {item.stock}
                          </span>
                        </div>
                        <div className="p-3 text-center">
                          <p className="text-sm font-medium text-[#2A1D1F] truncate">{item.name}</p>
                          <p className="text-base font-bold text-[#830908] mt-1">{formatRp(item.price)}</p>
                          <button className="btn btn-xs bg-[#830908] text-white mt-2 w-full rounded">
                            + Tambah
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Cart Drawer */}
              <div className="w-full xl:w-[400px] bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm h-fit sticky top-24">
                <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
                  <h3 className="text-lg font-semibold text-[#2A1D1F]">Pesanan Baru</h3>
                  <span className="text-sm font-bold text-[#830908] bg-red-50 px-2.5 py-1 rounded">#0001</span>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <div className="py-12 text-center text-gray-400">
                      <p className="text-sm">Belum ada item dipilih</p>
                    </div>
                  ) : (
                    cart.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-3 bg-[#F5F5F5] rounded-[10px]">
                        <div className="flex items-center gap-3">
                          <img 
                            src={getMenuImage(c)} 
                            alt={c.name} 
                            className="w-10 h-10 rounded object-cover" 
                            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/assets/menu-card.png'; }} 
                          />
                          <div>
                            <p className="text-xs font-semibold text-[#2A1D1F]">{c.name}</p>
                            <p className="text-xs font-bold text-[#830908]">{formatRp(c.price)}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <button onClick={() => updateCartQty(c.id, -1)} className="w-5 h-5 bg-white border rounded text-xs">-</button>
                              <span className="text-xs font-bold">{c.qty}</span>
                              <button onClick={() => updateCartQty(c.id, 1)} className="w-5 h-5 bg-white border rounded text-xs">+</button>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-[#2A1D1F]">{formatRp(c.price * c.qty)}</p>
                          <button onClick={() => removeCartItem(c.id)} className="text-xs text-red-500 hover:underline mt-2">Hapus</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#2A1D1F]">{formatRp(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Diskon</span>
                    <span className="font-semibold text-green-600">- {formatRp(discountAmount)}</span>
                  </div>
                  <div className="divider my-1"></div>
                  <div className="flex justify-between text-base font-bold text-[#2A1D1F]">
                    <span>Total Transaksi</span>
                    <span className="text-xl text-[#830908]">{formatRp(totalTransaksi)}</span>
                  </div>
                  <button
                    disabled={cart.length === 0}
                    onClick={() => { setPaymentMethod('TUNAI'); setCashReceived(''); setPaymentModalOpen(true); }}
                    className="w-full mt-4 h-12 bg-[#830908] hover:bg-[#AB1D1C] disabled:bg-gray-300 text-white font-semibold text-sm rounded-[10px] transition"
                  >
                    Lanjutkan Pembayaran
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= VIEW 2: REKAPAN ================= */}
          {currentView === 'rekapan' && (
            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#2A1D1F]">Rekap Keuangan</h2>
                  <p className="text-sm text-gray-500">Omzet, Total Transaksi, dan Estimasi Laba Sederhana</p>
                </div>
              </div>

              {/* 3 Metric Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                <div className="bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm">
                  <span className="text-sm font-semibold text-gray-600">Total Penjualan (Omzet)</span>
                  <p className="text-3xl font-bold text-[#2A1D1F] mt-2">{formatRp(summary.total_omzet)}</p>
                  <p className="text-xs text-gray-400 mt-2">Sum seluruh transaksi terkonfirmasi</p>
                </div>
                <div className="bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm">
                  <span className="text-sm font-semibold text-gray-600">Total Transaksi</span>
                  <p className="text-3xl font-bold text-[#2A1D1F] mt-2">{summary.total_transaksi} Pesanan</p>
                  <p className="text-xs text-gray-400 mt-2">Transaksi berhasil tersimpan</p>
                </div>
                <div className="bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm">
                  <span className="text-sm font-semibold text-gray-600">Estimasi Laba Sederhana</span>
                  <p className="text-3xl font-bold text-[#830908] mt-2">{formatRp(summary.estimasi_laba)}</p>
                  <p className="text-xs text-gray-400 mt-2">Omzet ({formatRp(summary.total_omzet)}) - Biaya ({formatRp(summary.total_biaya)})</p>
                </div>
              </div>

              {/* Middle Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Stok Tersisa */}
                <div className="lg:col-span-4 bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm">
                  <h3 className="text-base font-semibold text-[#2A1D1F]">Stok Tersisa</h3>
                  <p className="text-xs text-red-500 italic mb-4">*tampil jika stok kurang dari 20</p>
                  <div className="space-y-3 text-sm">
                    {menus.filter(m => m.stock < 20).map(m => (
                      <div key={m.id} className="flex justify-between py-1.5 border-b border-gray-100">
                        <span>{m.name}</span>
                        <span className="badge badge-error text-white font-bold">{m.stock} sisa</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Metode Pembayaran */}
                <div className="lg:col-span-4 bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm">
                  <h3 className="text-base font-semibold text-[#2A1D1F] mb-4">Metode Pembayaran</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-xs text-red-600 font-semibold">Tunai (Cash)</p>
                      <p className="text-lg font-bold text-[#830908]">+{formatRp(summary.tunai_total)}</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-blue-600 font-semibold">QRIS Manual</p>
                      <p className="text-lg font-bold text-blue-700">+{formatRp(summary.qris_total)}</p>
                    </div>
                  </div>
                </div>

                {/* Menu Terlaris */}
                <div className="lg:col-span-4 bg-white border border-[#EBEBEB] rounded-[14px] p-5 shadow-sm">
                  <h3 className="text-base font-semibold text-[#2A1D1F] mb-4">Menu Terlaris</h3>
                  <div className="space-y-3">
                    {menus.slice(0, 3).map(m => (
                      <div key={m.id} className="flex items-center gap-3 p-2 bg-[#F5F5F5] rounded-[10px]">
                        <img 
                          src={getMenuImage(m)} 
                          alt={m.name} 
                          className="w-10 h-10 rounded object-cover" 
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/assets/menu-card.png'; }} 
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{m.name}</p>
                          <p className="text-xs font-bold text-[#830908]">{formatRp(m.price)}</p>
                        </div>
                        <span className="text-xs font-semibold">{m.sold} Porsi</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= VIEW 3: RIWAYAT TRANSAKSI ================= */}
          {currentView === 'riwayat' && (
            <div className="bg-white border border-[#EBEBEB] rounded-[14px] p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-[#2A1D1F] mb-4">Riwayat Penjualan</h2>
              <div className="overflow-x-auto">
                <table className="table w-full text-sm">
                  <thead>
                    <tr className="bg-[#F5F5F5] text-gray-600">
                      <th>ID / Tanggal</th>
                      <th>Menu Pesanan</th>
                      <th>Total</th>
                      <th>Metode</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(t => (
                      <tr key={t.id} className="hover:bg-gray-50 border-b border-gray-100">
                        <td>
                          <span className="font-bold text-[#830908]">{t.id}</span>
                          <div className="text-[11px] text-gray-400">{t.date}</div>
                        </td>
                        <td>{t.items}</td>
                        <td className="font-bold">{formatRp(t.total)}</td>
                        <td>
                          <span className={`badge ${t.method === 'QRIS' ? 'badge-info' : 'badge-error'} text-white badge-sm`}>
                            {t.method}
                          </span>
                        </td>
                        <td><span className="badge badge-success text-white badge-xs">Selesai</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= VIEW 4: PENGELUARAN USAHA ================= */}
          {currentView === 'pengeluaran' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-8 bg-white border border-[#EBEBEB] rounded-[14px] p-6 shadow-sm">
                <h2 className="text-xl font-bold text-[#2A1D1F] mb-4">Riwayat Pengeluaran Usaha</h2>
                <div className="overflow-x-auto">
                  <table className="table w-full text-sm">
                    <thead>
                      <tr className="bg-[#F5F5F5] text-gray-600">
                        <th>Tanggal</th>
                        <th>Keterangan</th>
                        <th>Nominal</th>
                        <th>Kategori</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map(e => (
                        <tr key={e.id} className="hover:bg-gray-50 border-b border-gray-100">
                          <td className="text-xs text-gray-600">{e.date}</td>
                          <td className="font-semibold">{e.title}</td>
                          <td className="font-bold text-[#830908]">{formatRp(e.amount)}</td>
                          <td><span className="badge badge-ghost text-xs">{e.category}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Form Input Expense */}
              <div className="xl:col-span-4 bg-white border border-[#EBEBEB] rounded-[14px] p-6 shadow-sm h-fit">
                <h3 className="text-lg font-bold text-[#2A1D1F] mb-4">Catat Pengeluaran Baru</h3>
                <form onSubmit={handleAddExpense} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tanggal</label>
                    <input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} required className="w-full h-11 bg-[#F5F5F5] border rounded px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Kategori</label>
                    <select name="category" className="w-full h-11 bg-[#F5F5F5] border rounded px-3 text-sm">
                      <option value="Bahan Baku / Kulakan">Bahan Baku / Kulakan</option>
                      <option value="Kemasan (Box / Plastik / Cup)">Kemasan (Box / Plastik / Cup)</option>
                      <option value="Operasional (Gas / Listrik / Air)">Operasional (Gas / Listrik / Air)</option>
                      <option value="Operasional Lainnya">Operasional Lainnya</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Nama Pengeluaran</label>
                    <input name="title" type="text" placeholder="Contoh: Ayam Broiler 5kg" required className="w-full h-11 bg-[#F5F5F5] border rounded px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Nominal (Rp)</label>
                    <input name="amount" type="number" min="1" placeholder="Contoh: 125000" required className="w-full h-11 bg-[#F5F5F5] border rounded px-3 text-sm" />
                  </div>
                  <button type="submit" className="w-full h-12 bg-[#830908] hover:bg-[#AB1D1C] text-white font-semibold text-sm rounded-[10px] transition mt-2">
                    Simpan Pengeluaran
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================= VIEW 5: ANALISIS AI ================= */}
          {currentView === 'ai-analytics' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#EBEBEB] rounded-[14px] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-[#2A1D1F]">Pengaturan Analisis Bundling Berbasis AI</h2>
                  <span className="badge badge-warning">AI Powered</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Periode Data</label>
                    <select className="w-full h-11 bg-[#830908] text-white rounded px-3 text-sm">
                      <option>30 Hari Terakhir</option>
                      <option>7 Hari Terakhir</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Ukuran Paket</label>
                    <select className="w-full h-11 bg-[#830908] text-white rounded px-3 text-sm">
                      <option>Kombinasi 4 Menu</option>
                      <option>Kombinasi 3 Menu</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button onClick={() => showToast('Model AI berhasil menganalisis riwayat transaksi!')} className="w-full h-11 bg-[#DB781D] text-white font-bold rounded text-sm">
                      Buat Bundling
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs text-gray-500">
                  <span>Simulasi Fallback UI (Jika Server AI offline):</span>
                  <label className="cursor-pointer label gap-2 p-0">
                    <span className="label-text text-xs">Simulasi AI Down</span>
                    <input type="checkbox" checked={aiFallback} onChange={(e) => setAiFallback(e.target.checked)} className="toggle toggle-xs toggle-warning" />
                  </label>
                </div>
              </div>

              {aiFallback && (
                <div className="p-4 bg-amber-50 border border-amber-300 rounded-[12px] text-amber-800 text-xs">
                  <strong>Peringatan Fallback:</strong> Layanan AI sedang tidak tersedia. Menampilkan aturan paket cadangan tanpa merusak fungsionalitas pencatatan keuangan kedai.
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-[#2A1D1F]">Hasil Rekomendasi Paket Bundling</h3>
                {recommendations.map(r => (
                  <div key={r.id} className={`bg-white border rounded-[14px] p-5 shadow-sm ${r.isTop ? 'border-2 border-[#830908]' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-base font-bold text-[#830908]">{r.title}</h4>
                      <span className="badge badge-warning text-xs">{r.badge}</span>
                    </div>
                    <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded mb-3"><strong>Alasan:</strong> {r.reason}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">Harga Paket: <strong className="text-[#830908]">{formatRp(r.price)}</strong></span>
                      <button onClick={() => { addToCart({ id: Date.now(), name: r.title, price: r.price, stock: 99, image: '/assets/ayam-krispi.png' }); setCurrentView('kasir'); showToast('Bundling ditambahkan ke kasir!'); }} className="btn btn-xs bg-[#830908] text-white">
                        Terapkan ke Kasir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= VIEW 6: PENGATURAN ================= */}
          {currentView === 'pengaturan' && (
            <div className="max-w-3xl space-y-6">
              <div className="bg-white border border-[#EBEBEB] rounded-[14px] p-6 shadow-sm">
                <h2 className="text-xl font-bold text-[#2A1D1F] mb-4">Profil Kedai & Akun</h2>
                <div className="space-y-2 text-sm bg-gray-50 p-4 rounded-lg">
                  <p><span className="text-gray-500">Nama Usaha:</span> <strong>Ayam Geprek dan Celup Dapur Laziz</strong></p>
                  <p><span className="text-gray-500">Pemilik:</span> <strong>Ibu Titin Sofia</strong></p>
                  <p><span className="text-gray-500">PIC Operasional:</span> <strong>Abdulloh Zakiy (081287722540)</strong></p>
                  <p><span className="text-gray-500">Frontend Developer:</span> <strong>Dia Engellina Putri (A26-CS240)</strong></p>
                  <p><span className="text-gray-500">Backend Developer:</span> <strong>Stevan Agustin Purba</strong></p>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* PAYMENT MODAL */}
      {paymentModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] max-w-md w-full p-6 shadow-xl">
            <div className="flex justify-between items-center pb-3 border-b mb-4">
              <h3 className="font-bold text-lg">Konfirmasi Pembayaran</h3>
              <button onClick={() => setPaymentModalOpen(false)} className="btn btn-sm btn-circle btn-ghost">✕</button>
            </div>

            <div className="bg-red-50 p-4 rounded-lg text-center mb-4">
              <span className="text-xs text-gray-500 uppercase font-semibold">Total Tagihan</span>
              <p className="text-3xl font-extrabold text-[#830908]">{formatRp(totalTransaksi)}</p>
            </div>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setPaymentMethod('TUNAI')}
                className={`flex-1 py-2 rounded text-sm font-bold ${paymentMethod === 'TUNAI' ? 'bg-[#830908] text-white' : 'bg-gray-100'}`}
              >
                Tunai (Cash)
              </button>
              <button
                onClick={() => setPaymentMethod('QRIS')}
                className={`flex-1 py-2 rounded text-sm font-bold ${paymentMethod === 'QRIS' ? 'bg-[#830908] text-white' : 'bg-gray-100'}`}
              >
                QRIS Toko
              </button>
            </div>

            {paymentMethod === 'TUNAI' ? (
              <div className="space-y-3">
                <input
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="Masukkan nominal uang diterima"
                  className="w-full h-12 border rounded px-4 text-lg font-bold"
                />
                <div className="p-3 bg-gray-50 rounded flex justify-between text-sm">
                  <span>Kembalian:</span>
                  <strong className={kembalian < 0 ? 'text-red-600' : 'text-green-700'}>
                    {kembalian < 0 ? `Uang Kurang ${formatRp(Math.abs(kembalian))}` : formatRp(kembalian)}
                  </strong>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-2 space-y-2">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=DAPUR_LAZIZ_QRIS_STATIC" alt="QRIS" className="w-36 h-36" />
                <p className="text-xs text-gray-500 text-center">Periksa bukti transfer pembeli sebelum konfirmasi.</p>
              </div>
            )}

            <button
              onClick={handleConfirmPayment}
              className="w-full mt-6 h-12 bg-[#830908] text-white font-bold rounded-[10px] hover:bg-[#AB1D1C]"
            >
              Konfirmasi Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
}