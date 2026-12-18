import React, { useState, useEffect, useCallback } from 'react';
import {
  AuthService,
  MenuService,
  TransactionService,
  ExpenseService,
  ReportService,
  RecommendationService,
  EmployeeService,
  QRISService,
  AiService
} from './services/api';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import PaymentModal from './components/PaymentModal';

import LoginPage from './pages/LoginPage';
import KasirPage from './pages/KasirPage';
import RekapPenjualanPage from './pages/RekapPenjualanPage';
import RiwayatTransaksiPage from './pages/RiwayatTransaksiPage';
import PengeluaranPage from './pages/PengeluaranPage';
import RekomendasiBundlingPage from './pages/RekomendasiBundlingPage';
import PengaturanPage from './pages/PengaturanPage';
import { DEFAULT_MENU_CATEGORY } from './constants/menuCategories';

const parsePeriodDays = (label) => {
  const match = String(label || '').match(/\d+/);
  return match ? Number(match[0]) : 30;
};

const parseBundleSize = (label) => {
  const match = String(label || '').match(/\d+/);
  return match ? Number(match[0]) : 4;
};

const EMPTY_EMPLOYEE_FORM = {
  id: null,
  username: '',
  password: '',
  name: '',
  role: 'Karyawan / Kasir',
  status: 'Aktif',
  avatar: '/assets/images/user-avatar.png',
  imageFile: null
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState({ name: 'Abdullah Zakiy', role: 'Karyawan', username: 'zakiy' });
  const [currentView, setCurrentView] = useState('kasir');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [settingsTab, setSettingsTab] = useState('menu');
  const [menuForm, setMenuForm] = useState({
    id: null,
    name: '',
    category: DEFAULT_MENU_CATEGORY,
    price: '',
    stock: 10,
    active: true,
    image: '/assets/images/ayam-krispi.png',
    imageFile: null,
    description: ''
  });
  const [employeeForm, setEmployeeForm] = useState({ ...EMPTY_EMPLOYEE_FORM });
  const [qrisData, setQrisData] = useState({
    storeName: 'Dapur Laziz',
    nmid: 'ID1020021500000',
    imageUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=00020101021126580014ID.LINKAJA.WWW01189360099900000000000215ID10200215000000303UMI51440014ID.CO.QRIS.WWW0215ID10200215000000303UMI5204581253033605802ID5912DAPUR+LAZIZ6009SURABAYA61056023162070703A016304'
  });

  const [menus, setMenus] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [summary, setSummary] = useState({
    total_omzet: 0,
    total_biaya: 0,
    estimasi_laba: 0,
    total_transaksi: 0,
    tunai_total: 0,
    qris_total: 0
  });
  const [recommendations, setRecommendations] = useState([]);

  const [cart, setCart] = useState([]);
  const [posCategory, setPosCategory] = useState('Semua');
  const [posSearch, setPosSearch] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  const [aiPeriod, setAiPeriod] = useState('30 Hari Terakhir');
  const [aiBundleSize, setAiBundleSize] = useState('Kombinasi 2 Menu');
  const [aiStrategy, setAiStrategy] = useState('best_seller');
  const [aiHppRatio, setAiHppRatio] = useState(0.6);
  const [aiFallback, setAiFallback] = useState(false);
  const [aiMeta, setAiMeta] = useState({
    ai_status: 'fallback',
    source: 'db-smart-fallback',
    fallback_reason: ''
  });
  const [aiHealth, setAiHealth] = useState(null);
  const [aiSettings, setAiSettings] = useState(null);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('TUNAI');
  const [cashReceived, setCashReceived] = useState('');

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const formatRp = (num) => "Rp " + Number(num || 0).toLocaleString("id-ID");

  const handleFetchBundling = useCallback(async (
    periodLabel = aiPeriod,
    sizeLabel = aiBundleSize,
    strategy = aiStrategy,
    hppRatio = aiHppRatio
  ) => {
    const period = parsePeriodDays(periodLabel);
    const bundleSize = parseBundleSize(sizeLabel);
    const res = await RecommendationService.getBundling(period, bundleSize, strategy, hppRatio);
    setRecommendations(res?.recommendations || []);
    setAiMeta({
      ai_status: res?.ai_status || 'fallback',
      source: res?.source || 'db-smart-fallback',
      fallback_reason: res?.fallback_reason || ''
    });
    return res;
  }, [aiPeriod, aiBundleSize, aiStrategy, aiHppRatio]);

  const handleRefreshAiHealth = useCallback(async () => {
    const data = await AiService.getSettings();
    if (data) {
      setAiSettings(data.settings || null);
      setAiHealth(data.ai_health || null);
      return data.ai_health || null;
    }
    const status = await AiService.getStatus();
    setAiHealth(status);
    return status;
  }, []);

  const handleSaveAiSettings = useCallback(async (payload) => {
    try {
      const res = await AiService.saveSettings(payload);
      if (res?.settings) setAiSettings(res.settings);
      if (res?.ai_health) setAiHealth(res.ai_health);
      if (res?.ai_health?.status === 'OK') {
        const msg = res.ai_health.model_substituted
          ? `Pengaturan disimpan, aktif memakai model substitusi ${res.ai_health.active_model}.`
          : `Pengaturan API disimpan & Gemini (${res.ai_health.active_model}) aktif.`;
        showToast(msg, res.ai_health.model_substituted ? 'warning' : 'success');
      } else {
        showToast(
          res?.ai_health?.last_error?.summary || res?.message || 'Pengaturan disimpan, tetapi koneksi Gemini bermasalah.',
          'warning'
        );
      }
      return res;
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan pengaturan API.', 'error');
      throw err;
    }
  }, [showToast]);

  const handleResetAiSettings = useCallback(async () => {
    try {
      const res = await AiService.resetSettings();
      if (res?.settings) setAiSettings(res.settings);
      if (res?.ai_health) setAiHealth(res.ai_health);
      showToast(res?.message || 'Pengaturan API dikembalikan ke default .env.', 'info');
      return res;
    } catch (err) {
      showToast(err.message || 'Gagal mereset pengaturan API.', 'error');
      return null;
    }
  }, [showToast]);

  const handleTestAiConnection = useCallback(async () => {
    try {
      const status = await AiService.testConnection();
      setAiHealth(status);
      if (status?.status === 'OK') {
        const msg = status.model_substituted
          ? `Gemini aktif dengan model substitusi ${status.active_model} (utama ${status.primary_model} sedang gangguan).`
          : `Gemini AI (${status.model}) aktif dan sehat.`;
        showToast(msg, status.model_substituted ? 'warning' : 'success');
      } else {
        showToast(status?.last_error?.summary || 'Layanan Gemini memerlukan perhatian.', 'warning');
      }
      return status;
    } catch (err) {
      showToast(err.message || 'Gagal menguji koneksi Gemini.', 'error');
      return null;
    }
  }, [showToast]);

  const loadData = useCallback(async () => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token) return;
    try {
      const [m, t, e, s, r, emps, logs, qris, aiInfo] = await Promise.all([
        MenuService.getMenus({ includeInactive: true }),
        TransactionService.getTransactions(),
        ExpenseService.getExpenses(),
        ReportService.getSummary('hari'),
        RecommendationService.getBundling(
          parsePeriodDays(aiPeriod),
          parseBundleSize(aiBundleSize),
          aiStrategy,
          aiHppRatio
        ),
        EmployeeService.getEmployees({ includeInactive: true }),
        EmployeeService.getActivityLogs(),
        QRISService.getQRIS(),
        AiService.getSettings()
      ]);
      setMenus(m || []);
      setTransactions(t || []);
      setExpenses(e || []);
      setSummary(s || {});
      setRecommendations(r?.recommendations || []);
      setAiMeta({
        ai_status: r?.ai_status || 'fallback',
        source: r?.source || 'db-smart-fallback',
        fallback_reason: r?.fallback_reason || ''
      });
      setEmployees(emps || []);
      setCurrentUser((prev) => {
        const emp = (emps || []).find((item) => item?.username === prev?.username);
        if (!emp?.avatar || prev?.avatar === emp.avatar) return prev;
        return { ...prev, avatar: emp.avatar };
      });
      setActivityLogs(logs || []);
      if (qris) setQrisData(qris);
      setAiSettings(aiInfo?.settings || null);
      setAiHealth(aiInfo?.ai_health || null);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  }, [aiPeriod, aiBundleSize, aiStrategy, aiHppRatio]);

  useEffect(() => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token) return;
    try {
      const savedUser = JSON.parse(localStorage.getItem('dapur_laziz_user') || 'null');
      if (savedUser && (savedUser.username || savedUser.name)) {
        setCurrentUser((prev) => ({ ...prev, ...savedUser }));
      }
    } catch {
    }
    setIsLoggedIn(true);
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadData();
    }
  }, [isLoggedIn, loadData]);

  const handleApplyBundle = useCallback(async (rec) => {
    try {
      const result = await RecommendationService.applyBundle(rec);
      const menuName = result?.menu?.name || rec?.title || 'Paket bundling';
      showToast(`Paket "${menuName}" berhasil diterapkan ke kasir!`, 'success');
      await loadData();
      setCurrentView('kasir');
      return result?.menu || null;
    } catch (err) {
      if (err?.response?.status === 409) {
        showToast(err.response.data?.message || 'Paket dengan nama yang sama sudah aktif.', 'warning');
        await loadData();
        setCurrentView('kasir');
        return err.response.data?.menu || null;
      }
      showToast(err?.message || 'Gagal menerapkan paket ke kasir.', 'error');
      return null;
    }
  }, [loadData, showToast]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const u = e.target.username.value;
    const p = e.target.password.value;
    try {
      const res = await AuthService.login(u, p);
      if (res?.token) {
        localStorage.setItem('dapur_laziz_token', res.token);
      }
      setIsLoggedIn(true);
      setCurrentUser(res.user_profile);
      showToast(`Selamat datang ${res.user_profile.name}!`, 'success');
      setCurrentView('kasir');
      await loadData();
    } catch {
      showToast('Login gagal! Periksa kembali username dan kata sandi Anda.', 'error');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Keluar dari aplikasi kasir Dapur Laziz?')) {
      AuthService.logout();
      localStorage.removeItem('dapur_laziz_token');
      setIsLoggedIn(false);
      showToast('Anda telah logout.', 'info');
    }
  };

  const addToCart = useCallback((item) => {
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
  }, [showToast]);

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.id === id) {
            const newQty = c.qty + delta;
            return newQty > 0 ? { ...c, qty: newQty } : null;
          }
          return c;
        })
        .filter(Boolean)
    );
  };

  const removeCartItem = (id) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const subtotal = cart.reduce((acc, c) => acc + (c.price * c.qty), 0);
  const totalTransaksi = Math.max(0, subtotal - discountAmount);
  const kembalian = (parseFloat(cashReceived) || 0) - totalTransaksi;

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
        uang_diterima: paymentMethod === 'TUNAI' ? parseFloat(cashReceived) : totalTransaksi,
        created_by: currentUser?.id ?? null
      };
      const res = await TransactionService.createTransaction(trxData);
      showToast(`Transaksi ${res.transaction_id} berhasil disimpan! (${paymentMethod})`, 'success');
      setCart([]);
      setDiscountAmount(0);
      setCashReceived('');
      setPaymentModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal memproses transaksi', 'error');
    }
  };

  const handleSaveMenu = async (e) => {
    e.preventDefault();
    try {
      await MenuService.saveMenu({
        id: menuForm.id,
        name: menuForm.name,
        category: menuForm.category,
        price: parseInt(menuForm.price, 10) || 0,
        stock: parseInt(menuForm.stock, 10) || 0,
        active: menuForm.active,
        image: menuForm.image,
        imageFile: menuForm.imageFile,
        description: menuForm.description
      });
      showToast(menuForm.id ? 'Menu berhasil diperbarui!' : 'Menu baru berhasil ditambahkan!', 'success');
      setMenuForm({
        id: null,
        name: '',
        category: DEFAULT_MENU_CATEGORY,
        price: '',
        stock: 10,
        active: true,
        image: '/assets/images/ayam-krispi.png',
        imageFile: null,
        description: ''
      });
      await loadData();
    } catch {
      showToast('Gagal menyimpan menu', 'error');
    }
  };

  const handleEditMenuClick = (item) => {
    setMenuForm({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      stock: item.stock,
      active: item.active !== false,
      image: item.image,
      imageFile: null,
      description: item.description || ''
    });
    setSettingsTab('menu');
  };

  const handleDeleteMenu = async (id) => {
    if (window.confirm('Hapus menu ini dari Kasir? Menu akan dipindahkan ke daftar Nonaktif.')) {
      await MenuService.deleteMenu(id);
      showToast('Menu berhasil dipindahkan ke daftar Nonaktif', 'info');
      await loadData();
    }
  };

  const handleRestoreMenu = async (item) => {
    try {
      await MenuService.saveMenu({ ...item, active: true });
      showToast('Menu berhasil dipulihkan ke daftar Aktif', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal memulihkan menu', 'error');
    }
  };

  const handleStockAdjust = async (id, delta) => {
    await MenuService.updateStock(id, delta);
    await loadData();
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!employeeForm.username || !employeeForm.password || !employeeForm.name) {
      showToast('Mohon lengkapi username, kata sandi, dan nama lengkap', 'warning');
      return;
    }
    try {
      await EmployeeService.addEmployee(employeeForm);
      showToast(`Akun karyawan ${employeeForm.name} berhasil dibuat!`, 'success');
      setEmployeeForm({ ...EMPTY_EMPLOYEE_FORM });
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal menambahkan karyawan', 'error');
    }
  };

  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    if (!employeeForm.id) return;
    if (!employeeForm.name || !employeeForm.username) {
      showToast('Mohon lengkapi nama lengkap dan username', 'warning');
      return;
    }
    if (employeeForm.password && employeeForm.password.length < 6) {
      showToast('Kata sandi minimal 6 karakter', 'warning');
      return;
    }
    try {
      const saved = await EmployeeService.updateEmployee(employeeForm.id, employeeForm);
      if (employeeForm.imageFile) {
        const withPhoto = await EmployeeService.updateEmployeePhoto(employeeForm.id, employeeForm.avatar, employeeForm.imageFile);
        if (withPhoto && currentUser?.username === withPhoto.username) {
          setCurrentUser((prev) => ({ ...prev, avatar: withPhoto.avatar }));
        }
      }
      showToast(`Akun karyawan ${saved?.name || employeeForm.name} berhasil diperbarui!`, 'success');
      setEmployeeForm({ ...EMPTY_EMPLOYEE_FORM });
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui data karyawan', 'error');
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (Number(currentUser?.id) === Number(id)) {
      showToast('Anda tidak dapat menonaktifkan akun Anda sendiri', 'warning');
      return;
    }
    if (window.confirm('Nonaktifkan akun karyawan ini? Akun akan dipindahkan ke daftar Nonaktif.')) {
      try {
        await EmployeeService.deleteEmployee(id);
        showToast('Akun karyawan berhasil dipindahkan ke daftar Nonaktif', 'info');
        await loadData();
      } catch (err) {
        showToast(err.message || 'Gagal menonaktifkan akun karyawan', 'error');
      }
    }
  };

  const handleRestoreEmployee = async (item) => {
    if (!item?.id) return;
    try {
      await EmployeeService.updateEmployee(item.id, { ...item, status: 'Aktif' });
      showToast(`Akun karyawan ${item.name || item.username} berhasil dipulihkan`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal memulihkan akun karyawan', 'error');
    }
  };

  const handleUpdateQRIS = async (e) => {
    e.preventDefault();
    await QRISService.updateQRIS(qrisData);
    showToast('Konfigurasi QRIS kedai berhasil diperbarui!', 'success');
    await loadData();
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    const f = e.target;
    const quantity = f.quantity.value;
    const expData = {
      tanggal: f.date.value,
      kategori: f.category.value,
      keterangan: f.title.value,
      nominal: parseFloat(f.amount.value) || 0,
      jumlah: quantity === '' ? null : Number(quantity),
      satuan: f.unit.value || null,
      created_by: currentUser?.id ?? null
    };
    try {
      await ExpenseService.createExpense(expData);
      showToast('Pencatatan pengeluaran usaha berhasil disimpan!', 'success');
      f.reset();
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal mencatat pengeluaran', 'error');
    }
  };

  const handleUpdateExpense = async (id, expData) => {
    try {
      await ExpenseService.updateExpense(id, { ...expData, created_by: currentUser?.id ?? null });
      showToast('Pengeluaran usaha berhasil diperbarui!', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui pengeluaran', 'error');
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await ExpenseService.deleteExpense(id);
      showToast('Pengeluaran usaha berhasil dihapus!', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus pengeluaran', 'error');
    }
  };

  if (!isLoggedIn) {
    return (
      <>
        {toast && (
          <div className="fixed top-4 right-4 z-50">
            <div className={`alert ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'} text-white text-xs py-2 px-4 rounded-xl shadow-lg`}>
              <span>{toast.message}</span>
            </div>
          </div>
        )}
        <LoginPage handleLoginSubmit={handleLoginSubmit} />
      </>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAF8F5] font-poppins text-[#2A1D1F]">
      {toast && (
        <div className="fixed top-20 right-6 z-50">
          <div className={`px-4 py-2.5 rounded-xl shadow-xl text-white text-xs font-semibold flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-red-600'
              : toast.type === 'warning'
              ? 'bg-amber-600'
              : toast.type === 'info'
              ? 'bg-blue-600'
              : 'bg-[#830908]'
          }`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        handleLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Header
          currentUser={currentUser}
          handleLogout={handleLogout}
          setSidebarOpen={setSidebarOpen}
          sidebarOpen={sidebarOpen}
          aiHealth={aiHealth}
          onAiHealthChange={setAiHealth}
        />

        <main className="flex-1 min-w-0">
          {currentView === 'kasir' && (
            <KasirPage
              menus={menus}
              transactions={transactions}
              cart={cart}
              addToCart={addToCart}
              updateCartQty={updateCartQty}
              removeCartItem={removeCartItem}
              subtotal={subtotal}
              totalTransaksi={totalTransaksi}
              discountAmount={discountAmount}
              setDiscountAmount={setDiscountAmount}
              posCategory={posCategory}
              setPosCategory={setPosCategory}
              posSearch={posSearch}
              setPosSearch={setPosSearch}
              setPaymentModalOpen={setPaymentModalOpen}
              formatRp={formatRp}
            />
          )}

          {currentView === 'rekapan' && (
            <RekapPenjualanPage
              summary={summary}
              transactions={transactions}
              expenses={expenses}
              menus={menus}
              recommendations={recommendations}
              formatRp={formatRp}
              setCurrentView={setCurrentView}
            />
          )}

          {currentView === 'riwayat' && (
            <RiwayatTransaksiPage
              transactions={transactions}
              formatRp={formatRp}
            />
          )}

          {currentView === 'pengeluaran' && (
            <PengeluaranPage
              expenses={expenses}
              transactions={transactions}
              handleAddExpense={handleAddExpense}
              handleUpdateExpense={handleUpdateExpense}
              handleDeleteExpense={handleDeleteExpense}
              formatRp={formatRp}
            />
          )}

          {currentView === 'ai-analytics' && (
            <RekomendasiBundlingPage
              recommendations={recommendations}
              aiPeriod={aiPeriod}
              setAiPeriod={setAiPeriod}
              aiBundleSize={aiBundleSize}
              setAiBundleSize={setAiBundleSize}
              aiStrategy={aiStrategy}
              setAiStrategy={setAiStrategy}
              aiHppRatio={aiHppRatio}
              setAiHppRatio={setAiHppRatio}
              aiFallback={aiFallback}
              setAiFallback={setAiFallback}
              aiMeta={aiMeta}
              onGenerateBundling={handleFetchBundling}
              menus={menus}
              addToCart={addToCart}
              onApplyBundle={handleApplyBundle}
              formatRp={formatRp}
              setCurrentView={setCurrentView}
              showToast={showToast}
            />
          )}

          {currentView === 'pengaturan' && (
            <PengaturanPage
              settingsTab={settingsTab}
              setSettingsTab={setSettingsTab}
              menus={menus}
              menuForm={menuForm}
              setMenuForm={setMenuForm}
              handleSaveMenu={handleSaveMenu}
              handleEditMenuClick={handleEditMenuClick}
              handleDeleteMenu={handleDeleteMenu}
              handleRestoreMenu={handleRestoreMenu}
              handleStockAdjust={handleStockAdjust}
              employees={employees}
              employeeForm={employeeForm}
              setEmployeeForm={setEmployeeForm}
              handleAddEmployee={handleAddEmployee}
              handleUpdateEmployee={handleUpdateEmployee}
              handleDeleteEmployee={handleDeleteEmployee}
              handleRestoreEmployee={handleRestoreEmployee}
              currentUser={currentUser}
              activityLogs={activityLogs}
              qrisData={qrisData}
              setQrisData={setQrisData}
              handleUpdateQRIS={handleUpdateQRIS}
              formatRp={formatRp}
              handleLogout={handleLogout}
              aiHealth={aiHealth}
              aiSettings={aiSettings}
              onRefreshAiHealth={handleRefreshAiHealth}
              onTestAiConnection={handleTestAiConnection}
              onSaveAiSettings={handleSaveAiSettings}
              onResetAiSettings={handleResetAiSettings}
            />
          )}
        </main>
      </div>

      <PaymentModal
        paymentModalOpen={paymentModalOpen}
        setPaymentModalOpen={setPaymentModalOpen}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        cashReceived={cashReceived}
        setCashReceived={setCashReceived}
        totalTransaksi={totalTransaksi}
        kembalian={kembalian}
        handleConfirmPayment={handleConfirmPayment}
        formatRp={formatRp}
        qrisData={qrisData}
      />
    </div>
  );
}
