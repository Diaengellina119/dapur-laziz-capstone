import React, { useEffect, useRef, useState } from 'react';
import Pagination from '../components/Pagination';
import { DEFAULT_MENU_CATEGORY, MENU_CATEGORIES } from '../constants/menuCategories';
import { formatWibDateTime } from '../utils/wibDate';

const GEMINI_MODEL_PRESETS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.7-flash',
];

const isAdminRole = (role) => String(role || '').toLowerCase().includes('admin');

export default function PengaturanPage({
  settingsTab,
  setSettingsTab,
  menus,
  menuForm,
  setMenuForm,
  handleSaveMenu,
  handleEditMenuClick,
  handleDeleteMenu,
  handleRestoreMenu,
  handleStockAdjust,
  employees,
  employeeForm,
  setEmployeeForm,
  handleAddEmployee,
  handleUpdateEmployee,
  handleDeleteEmployee,
  handleRestoreEmployee,
  currentUser = null,
  activityLogs,
  qrisData,
  setQrisData,
  handleUpdateQRIS,
  formatRp,
  handleLogout,
  aiHealth = null,
  aiSettings = null,
  onRefreshAiHealth,
  onTestAiConnection,
  onSaveAiSettings,
  onResetAiSettings
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Aktif');
  const [menuPage, setMenuPage] = useState(1);
  const [employeeStatusFilter, setEmployeeStatusFilter] = useState('Aktif');
  const [employeePage, setEmployeePage] = useState(1);
  const [logPage, setLogPage] = useState(1);
  const itemsPerPage = 5;

  const [showEmployeePassword, setShowEmployeePassword] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [savingAi, setSavingAi] = useState(false);
  const [showAiKey, setShowAiKey] = useState(false);
  const [aiApiKeyInput, setAiApiKeyInput] = useState('');
  const [aiModelSelect, setAiModelSelect] = useState('gemini-3.5-flash-lite');
  const [aiCustomModel, setAiCustomModel] = useState('');
  const [aiFallbackModelsInput, setAiFallbackModelsInput] = useState('gemini-3.1-flash-lite, gemini-3.5-flash');
  const [aiTimeoutInput, setAiTimeoutInput] = useState(15000);

  useEffect(() => {
    if (!aiSettings) return;
    const primary = aiSettings.primary_model || 'gemini-3.5-flash-lite';
    if (GEMINI_MODEL_PRESETS.includes(primary)) {
      setAiModelSelect(primary);
      setAiCustomModel('');
    } else {
      setAiModelSelect('custom');
      setAiCustomModel(primary);
    }
    setAiFallbackModelsInput((aiSettings.fallback_models || []).join(', '));
    setAiTimeoutInput(aiSettings.timeout_ms || 15000);
  }, [aiSettings]);

  const handleRunAiTest = async () => {
    if (!onTestAiConnection || testingAi) return;
    setTestingAi(true);
    try {
      await onTestAiConnection();
    } finally {
      setTestingAi(false);
    }
  };

  const handleSubmitAiSettings = async (e) => {
    e.preventDefault();
    if (!onSaveAiSettings || savingAi) return;
    const primaryModel = aiModelSelect === 'custom' ? aiCustomModel.trim() : aiModelSelect;
    setSavingAi(true);
    try {
      await onSaveAiSettings({
        api_key: aiApiKeyInput.trim() || undefined,
        primary_model: primaryModel,
        fallback_models: aiFallbackModelsInput,
        timeout_ms: Number(aiTimeoutInput) || 15000,
        test_after_save: true,
      });
      setAiApiKeyInput('');
      setShowAiKey(false);
    } catch {
    } finally {
      setSavingAi(false);
    }
  };

  const handleRunAiReset = async () => {
    if (!onResetAiSettings || savingAi) return;
    if (!window.confirm('Kembalikan API Key dan model AI ke konfigurasi default backend/.env?')) return;
    setSavingAi(true);
    try {
      await onResetAiSettings();
      setAiApiKeyInput('');
      setShowAiKey(false);
    } finally {
      setSavingAi(false);
    }
  };

  const menuImagePreviewRef = useRef(null);
  useEffect(() => () => {
    if (menuImagePreviewRef.current) URL.revokeObjectURL(menuImagePreviewRef.current);
  }, []);
  useEffect(() => {
    if (!employeeForm.password) setShowEmployeePassword(false);
  }, [employeeForm.password]);

  const handleMenuImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (menuImagePreviewRef.current) URL.revokeObjectURL(menuImagePreviewRef.current);
    const previewUrl = URL.createObjectURL(file);
    menuImagePreviewRef.current = previewUrl;
    setMenuForm({ ...menuForm, image: previewUrl, imageFile: file });
  };

  const handleEmpPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEmployeeForm((prev) => ({ ...prev, avatar: String(reader.result), imageFile: file }));
    reader.readAsDataURL(file);
  };

  const startEditEmployee = (emp) => {
    setShowEmployeePassword(false);
    setEmployeeForm({
      id: emp.id,
      name: emp.name || emp.nama || '',
      username: emp.username || '',
      role: emp.role || 'Karyawan / Kasir',
      status: emp.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
      password: '',
      avatar: emp.avatar || '/assets/images/user-avatar.png',
      imageFile: null
    });
  };

  const cancelEditEmployee = () => {
    setShowEmployeePassword(false);
    setEmployeeForm({
      id: null,
      name: '',
      username: '',
      role: 'Karyawan / Kasir',
      status: 'Aktif',
      password: '',
      avatar: '/assets/images/user-avatar.png',
      imageFile: null
    });
  };

  const filteredMenus = menus.filter((m) => {
    const matchStatus = statusFilter === 'Aktif' ? m.active !== false : m.active === false;
    const matchCat = categoryFilter === 'Semua' || m.category === categoryFilter;
    const matchSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchCat && matchSearch;
  });
  const menuTotalPages = Math.max(1, Math.ceil(filteredMenus.length / itemsPerPage));
  const menuStartIndex = (menuPage - 1) * itemsPerPage;
  const paginatedMenus = filteredMenus.slice(menuStartIndex, menuStartIndex + itemsPerPage);

  const filteredEmployees = employees.filter((emp) => (
    employeeStatusFilter === 'Aktif' ? emp.is_active !== false : emp.is_active === false
  ));
  const activeAdminCount = employees.filter((emp) => emp.is_active !== false && isAdminRole(emp.role)).length;
  const employeeTotalPages = Math.max(1, Math.ceil(filteredEmployees.length / itemsPerPage));
  const employeeStartIndex = (employeePage - 1) * itemsPerPage;
  const paginatedEmployees = filteredEmployees.slice(employeeStartIndex, employeeStartIndex + itemsPerPage);

  const logTotalPages = Math.max(1, Math.ceil(activityLogs.length / itemsPerPage));
  const logStartIndex = (logPage - 1) * itemsPerPage;
  const paginatedLogs = activityLogs.slice(logStartIndex, logStartIndex + itemsPerPage);

  useEffect(() => {
    setMenuPage(1);
  }, [menus, searchTerm, categoryFilter, statusFilter]);
  useEffect(() => {
    setEmployeePage(1);
  }, [employees, employeeStatusFilter]);
  useEffect(() => {
    setLogPage(1);
  }, [activityLogs]);
  useEffect(() => {
    if (menuPage > menuTotalPages) setMenuPage(menuTotalPages);
  }, [menuPage, menuTotalPages]);
  useEffect(() => {
    if (employeePage > employeeTotalPages) setEmployeePage(employeeTotalPages);
  }, [employeePage, employeeTotalPages]);
  useEffect(() => {
    if (logPage > logTotalPages) setLogPage(logTotalPages);
  }, [logPage, logTotalPages]);

  return (
    <div className="relative min-h-screen w-full bg-[#FAF8F5] p-4 lg:p-6 font-poppins overflow-hidden">
      <div
        className="absolute inset-0 bg-repeat pointer-events-none opacity-[0.12] z-0"
        style={{ backgroundImage: "url('/assets/images/bg-pattern.png')", backgroundSize: '360px' }}
      />

      <div className="relative z-10 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">Pengaturan Sistem &amp; Kedai</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola menu &amp; harga, profil QRIS kedai, akun karyawan, dan preferensi aplikasi
          </p>

          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
            {[
              { id: 'menu', label: 'Kelola Menu & Harga' },
              { id: 'qris', label: 'Profil Kedai & QRIS' },
              { id: 'karyawan', label: 'Akun & Karyawan' },
              { id: 'ai', label: 'Pengaturan AI' },
              { id: 'panduan', label: 'Preferensi & Panduan' },
            ].map((tab) => {
              const isActive = settingsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSettingsTab(tab.id)}
                  className={`px-4 py-2 rounded-[8px] text-xs font-bold transition shadow-xs whitespace-nowrap ${
                    isActive
                      ? 'bg-[#830908] text-white'
                      : 'bg-white hover:bg-gray-50 text-gray-700 border border-[#C4C4C4]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {settingsTab === 'menu' && (
          <div className="flex flex-col xl:flex-row items-start gap-6 w-full">
            <div className="flex-1 min-w-0 w-full bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-gray-800">
                  Daftar Menu &amp; Harga Jual Dapur Laziz
                </h3>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      placeholder="Cari nama menu..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setMenuPage(1);
                      }}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                    />
                  </div>

                  <div className="relative shrink-0">
                    <select
                      value={categoryFilter}
                      onChange={(e) => {
                        setCategoryFilter(e.target.value);
                        setMenuPage(1);
                      }}
                      className="appearance-none bg-white border border-[#C4C4C4] text-gray-700 text-xs py-2 pl-3 pr-8 rounded-[8px] focus:outline-none cursor-pointer"
                    >
                      <option value="Semua">Semua Kategori</option>
                      {MENU_CATEGORIES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-500">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </span>
                  </div>

                  <div className="relative shrink-0">
                    <select
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setMenuPage(1);
                      }}
                      className="appearance-none bg-white border border-[#C4C4C4] text-gray-700 text-xs py-2 pl-3 pr-8 rounded-[8px] focus:outline-none cursor-pointer"
                      aria-label="Filter status menu"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-500">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-100 text-gray-700 font-bold text-left border-b border-gray-200">
                        <th className="py-3 px-4">Nama Menu</th>
                        <th className="py-3 px-4">Kategori</th>
                        <th className="py-3 px-4">Harga Jual</th>
                        <th className="py-3 px-4 text-center">Stok</th>
                        <th className="py-3 px-4 text-center">Sumber</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {paginatedMenus.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition">
                          <td className="py-3 px-4 font-bold text-gray-800">
                            <div className="flex items-center gap-2">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-7 h-7 rounded-md object-cover bg-gray-100 shrink-0"
                                onError={(e) => { e.target.src = '/assets/images/ayam-krispi.png'; }}
                              />
                              <span className="truncate max-w-[140px]">{item.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{item.category}</td>
                          <td className="py-3 px-4 font-bold text-gray-900 whitespace-nowrap">
                            {formatRp(item.price)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="inline-flex items-center gap-1.5 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                              <button
                                onClick={() => handleStockAdjust(item.id, -1)}
                                className="w-4 h-4 bg-white rounded text-gray-700 hover:bg-gray-200 text-xs font-bold"
                              >
                                -
                              </button>
                              <span className="font-bold text-gray-800 w-5 text-center">{item.stock}</span>
                              <button
                                onClick={() => handleStockAdjust(item.id, 1)}
                                className="w-4 h-4 bg-white rounded text-gray-700 hover:bg-gray-200 text-xs font-bold"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            {item.is_ai_generated === true ? (
                              <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 border border-purple-200 font-semibold text-[10px] px-2.5 py-1 rounded-full">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M10 1.6l2 4.4 4.8.5-3.6 3.2 1 4.7L10 12l-4.2 2.4 1-4.7L3.2 6.5 8 6l2-4.4z" />
                                </svg>
                                Rekomendasi AI
                              </span>
                            ) : (
                              <span className="inline-block bg-gray-100 text-gray-600 border border-gray-200 font-semibold text-[10px] px-2.5 py-1 rounded-full">
                                Manual
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-gray-700 font-medium">
                              {item.active !== false ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditMenuClick(item)}
                                className="px-2.5 py-1 border border-gray-300 hover:bg-gray-100 rounded text-gray-700 font-medium text-[11px]"
                              >
                                Edit
                              </button>
                              {statusFilter === 'Nonaktif' ? (
                                <button
                                  type="button"
                                  onClick={() => handleRestoreMenu?.(item)}
                                  className="px-2.5 py-1 border border-emerald-300 hover:bg-emerald-600 hover:text-white rounded text-emerald-700 font-medium text-[11px] transition"
                                >
                                  Pulihkan
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMenu?.(item.id)}
                                  className="px-2.5 py-1 border border-red-300 hover:bg-red-600 hover:text-white rounded text-red-600 font-medium text-[11px] transition"
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={menuPage}
                  totalPages={menuTotalPages}
                  onPageChange={setMenuPage}
                  totalItems={filteredMenus.length}
                  itemsPerPage={itemsPerPage}
                  label="menu"
                />
              </div>
            </div>

            <div className="w-full xl:w-[320px] shrink-0 space-y-4 font-poppins">
              <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-gray-800">
                    {menuForm.id ? 'Edit Menu' : 'Tambah / Edit Menu'}
                  </h3>
                  {menuForm.id && (
                    <button
                      onClick={() => {
                        if (menuImagePreviewRef.current) {
                          URL.revokeObjectURL(menuImagePreviewRef.current);
                          menuImagePreviewRef.current = null;
                        }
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
                      }}
                      className="text-xs text-gray-400 hover:text-gray-600 underline"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveMenu} className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-700 block mb-1">Nama Menu</label>
                    <input
                      type="text"
                      value={menuForm.name}
                      onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                      placeholder="Contoh: Ayam Krispi Hemat"
                      required
                      className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-700 block mb-1">Kategori</label>
                    <div className="relative">
                      <select
                        value={menuForm.category}
                        onChange={(e) => {
                          const category = e.target.value;
                          setMenuForm({
                            ...menuForm,
                            category,
                            description: category === 'Paket' ? (menuForm.description || '') : ''
                          });
                        }}
                        className="w-full appearance-none px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none cursor-pointer pr-8"
                      >
                        {MENU_CATEGORIES.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </span>
                    </div>
                  </div>

                  {menuForm.category === 'Paket' && (
                    <div>
                      <label className="text-xs text-gray-700 block mb-1">Deskripsi Singkat</label>
                      <input
                        type="text"
                        value={menuForm.description || ''}
                        onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                        placeholder="Contoh: Ayam Krispi + Nasi + Es Teh"
                        className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs focus:outline-none focus:border-[#830908]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-xs text-gray-700 block mb-1">Harga Jual (Rp)</label>
                    <input
                      type="number"
                      value={menuForm.price}
                      onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                      placeholder="0"
                      required
                      min="0"
                      className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] text-xs font-bold text-gray-800 focus:outline-none focus:border-[#830908]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-700 block mb-1">Gambar Menu (Unggah dari Perangkat)</label>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleMenuImageChange}
                      className="w-full text-xs text-gray-600 file:mr-2 file:px-2 file:py-1.5 file:border file:border-[#C4C4C4] file:rounded-[8px] file:bg-white file:text-xs file:font-medium file:text-gray-700 hover:file:bg-gray-50"
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <img
                        src={menuForm.image || '/assets/images/ayam-krispi.png'}
                        alt="Pratinjau gambar menu"
                        className="w-14 h-14 rounded-lg object-cover bg-gray-100 border border-gray-200 shrink-0"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/assets/images/ayam-krispi.png';
                        }}
                      />
                      <p className="text-[11px] text-gray-500 leading-snug">
                        {menuForm.imageFile ? menuForm.imageFile.name : 'Belum ada gambar dipilih.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="kasirActive"
                      checked={menuForm.active}
                      onChange={(e) => setMenuForm({ ...menuForm, active: e.target.checked })}
                      className="w-4 h-4 text-[#830908] rounded border-gray-300"
                    />
                    <label htmlFor="kasirActive" className="text-xs text-gray-700">
                      Tampilkan di Kasir (Aktif)
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-2.5 bg-[#830908] hover:bg-[#6c0706] text-white font-bold text-xs rounded-[8px] shadow-xs transition active:scale-95"
                  >
                    Simpan Menu
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {settingsTab === 'qris' && (
          <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl p-6 max-w-xl mx-auto shadow-xs space-y-5">
            <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2">
              Profil Kedai &amp; Pengaturan QRIS
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div className="w-40 h-40 bg-white p-2 rounded-xl shadow-xs border border-gray-200 shrink-0">
                <img
                  src={qrisData.imageUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=DapurLaziz'}
                  alt="QRIS Barcode"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-1 text-center sm:text-left text-xs">
                <p className="font-bold text-gray-800 text-sm">{qrisData.storeName || 'Dapur Laziz'}</p>
                <p className="text-gray-500 font-mono">NMID: {qrisData.nmid || 'ID1020021500000'}</p>
                <p className="text-gray-500 text-[11px] pt-1">
                  Barcode ini otomatis ditampilkan pada layar kasir ketika pelanggan memilih pembayaran non-tunai QRIS.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateQRIS} className="space-y-3.5 text-xs">
              <div>
                <label className="text-gray-700 block mb-1 font-medium">Nama Toko pada QRIS</label>
                <input
                  type="text"
                  value={qrisData.storeName}
                  onChange={(e) => setQrisData({ ...qrisData, storeName: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                />
              </div>

              <div>
                <label className="text-gray-700 block mb-1 font-medium">Nomor NMID</label>
                <input
                  type="text"
                  value={qrisData.nmid}
                  onChange={(e) => setQrisData({ ...qrisData, nmid: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                />
              </div>

              <div>
                <label className="text-gray-700 block mb-1 font-medium">URL Gambar Barcode</label>
                <input
                  type="text"
                  value={qrisData.imageUrl}
                  onChange={(e) => setQrisData({ ...qrisData, imageUrl: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#830908] hover:bg-[#6c0706] text-white font-bold rounded-[8px] shadow-xs transition"
              >
                Simpan Perubahan QRIS
              </button>
            </form>
          </div>
        )}

        {settingsTab === 'karyawan' && (
          <div className="space-y-6">
            <div className="flex flex-col xl:flex-row items-start gap-6 w-full">
              <div className="flex-1 min-w-0 w-full bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                  <h3 className="text-base font-bold text-gray-800">Manajemen Akun Pengguna &amp; Karyawan</h3>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <select
                        value={employeeStatusFilter}
                        onChange={(e) => {
                          setEmployeeStatusFilter(e.target.value);
                          setEmployeePage(1);
                        }}
                        className="appearance-none bg-white border border-[#C4C4C4] text-gray-700 text-xs py-1.5 pl-3 pr-8 rounded-[8px] focus:outline-none cursor-pointer"
                        aria-label="Filter status karyawan"
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Nonaktif">Nonaktif</option>
                      </select>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">{filteredEmployees.length} Karyawan</span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-100 text-gray-700 font-bold text-left border-b border-gray-200">
                        <th className="py-2.5 px-3">Foto &amp; Nama</th>
                        <th className="py-2.5 px-3">Kode Karyawan</th>
                        <th className="py-2.5 px-3">Username</th>
                        <th className="py-2.5 px-3">Peran</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                        <th className="py-2.5 px-3 text-center">Login Terakhir</th>
                        <th className="py-2.5 px-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {paginatedEmployees.map((emp) => {
                        const isSelf = Number(currentUser?.id) === Number(emp.id)
                          || Boolean(currentUser?.username && currentUser.username === emp.username);
                        const isLastActiveAdmin = emp.is_active !== false && isAdminRole(emp.role) && activeAdminCount <= 1;
                        const deleteDisabled = isSelf || isLastActiveAdmin;

                        return (
                          <tr key={emp.id} className="hover:bg-gray-50 transition">
                            <td className="py-2.5 px-3 font-bold text-gray-800">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={emp.avatar || '/assets/images/user-avatar.png'}
                                  alt={emp.name}
                                  className="w-8 h-8 rounded-full object-cover border border-amber-200 shrink-0 shadow-xs"
                                  onError={(e) => {
                                    e.target.src = '/assets/images/user-avatar.png';
                                  }}
                                />
                                <span>{emp.name}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-gray-600">{emp.employeeCode}</td>
                            <td className="py-2.5 px-3 font-mono text-gray-600">{emp.username}</td>
                            <td className="py-2.5 px-3 text-gray-600">{emp.role}</td>
                            <td className="py-2.5 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                emp.status === 'Nonaktif'
                                  ? 'bg-gray-200 text-gray-600'
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {emp.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center text-gray-500 whitespace-nowrap">
                              {formatWibDateTime(emp.last_login_at ?? emp.lastLogin)}
                            </td>
                            <td className="py-2.5 px-3 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEditEmployee(emp)}
                                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-[#830908] border border-amber-200 rounded text-[11px] font-semibold transition"
                                >
                                  Edit
                                </button>
                                {employeeStatusFilter === 'Nonaktif' ? (
                                  <button
                                    type="button"
                                    onClick={() => handleRestoreEmployee?.(emp)}
                                    className="px-2.5 py-1 border border-emerald-300 text-emerald-700 font-semibold text-[11px] rounded hover:bg-emerald-600 hover:text-white transition"
                                  >
                                    Pulihkan
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={deleteDisabled}
                                    onClick={() => handleDeleteEmployee?.(emp.id)}
                                    title={
                                      isSelf
                                        ? 'Tidak dapat menonaktifkan akun sendiri'
                                        : isLastActiveAdmin
                                        ? 'Admin aktif terakhir tidak dapat dinonaktifkan'
                                        : undefined
                                    }
                                    className={`px-2.5 py-1 border border-red-300 text-red-600 font-semibold text-[11px] rounded transition ${
                                      deleteDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600 hover:text-white'
                                    }`}
                                  >
                                    Hapus
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  currentPage={employeePage}
                  totalPages={employeeTotalPages}
                  onPageChange={setEmployeePage}
                  totalItems={filteredEmployees.length}
                  itemsPerPage={itemsPerPage}
                  label="karyawan"
                />
              </div>

              <div className="w-full xl:w-[320px] shrink-0 bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs font-poppins">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-gray-800">
                    {employeeForm.id ? 'Edit Akun Karyawan' : 'Tambah Akun Karyawan'}
                  </h3>
                  {employeeForm.id && (
                    <span className="text-[10px] font-semibold text-[#830908] bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
                      Mode Edit
                    </span>
                  )}
                </div>
                <form onSubmit={employeeForm.id ? handleUpdateEmployee : handleAddEmployee} className="space-y-3 text-xs">
                  <div>
                    <label className="text-gray-700 block mb-1">Nama Lengkap</label>
                    <input
                      type="text"
                      value={employeeForm.name}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                      placeholder="Contoh: Siti Rahma"
                      required
                      className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                    />
                  </div>

                  <div>
                    <label className="text-gray-700 block mb-1">Username</label>
                    <input
                      type="text"
                      value={employeeForm.username}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, username: e.target.value })}
                      placeholder="sitirahma"
                      required
                      className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                    />
                  </div>

                  <div className="relative">
                    <label className="text-gray-700 block mb-1">
                      {employeeForm.id ? 'Ubah Kata Sandi' : 'Kata Sandi'}
                    </label>
                    <input
                      type={showEmployeePassword ? 'text' : 'password'}
                      value={employeeForm.password}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
                      placeholder={employeeForm.id ? 'Kosongkan jika tidak ingin mengubah kata sandi' : 'Minimal 6 karakter'}
                      required={!employeeForm.id}
                      className="w-full px-3 py-2 pr-10 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEmployeePassword((prev) => !prev)}
                      className="absolute right-0 top-5 bottom-0 flex items-center pr-3 text-gray-500 hover:text-[#830908]"
                      aria-label={showEmployeePassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      title={showEmployeePassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showEmployeePassword ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29-7.25-7.25M3 3l18 18" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>

                  <div>
                    <label className="text-gray-700 block mb-1">Peran Akses</label>
                    <select
                      value={employeeForm.role}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none cursor-pointer"
                    >
                      {Array.from(new Set([employeeForm.role, 'Karyawan / Kasir', 'Staff Dapur', 'Admin Sistem'].filter(Boolean))).map((roleOption) => (
                        <option key={roleOption} value={roleOption}>{roleOption}</option>
                      ))}
                    </select>
                  </div>

                  {employeeForm.id && (
                    <div>
                      <label className="text-gray-700 block mb-1">Status</label>
                      <select
                        value={employeeForm.status}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, status: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none cursor-pointer"
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Nonaktif">Nonaktif</option>
                      </select>
                    </div>
                  )}

                  {employeeForm.id && (
                    <div>
                      <label className="text-gray-700 block mb-1">Foto Profil</label>
                      <div className="mt-1 flex items-center gap-3">
                        <img
                          src={employeeForm.avatar || '/assets/images/user-avatar.png'}
                          alt="Pratinjau foto profil"
                          className="w-12 h-12 rounded-full object-cover border-2 border-[#830908] shadow-sm shrink-0 bg-gray-100"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/assets/images/user-avatar.png';
                          }}
                        />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <input
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleEmpPhotoChange}
                            aria-label="Unggah foto profil karyawan"
                            className="w-full text-[11px] text-gray-600 file:mr-2 file:px-2 file:py-1 file:border file:border-[#C4C4C4] file:rounded-[8px] file:bg-white file:text-[11px] file:font-medium file:text-gray-700 hover:file:bg-gray-50"
                          />
                          <p className="text-[10px] text-gray-500 truncate">
                            {employeeForm.imageFile ? employeeForm.imageFile.name : 'Belum ada foto baru dipilih.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full mt-2 py-2.5 bg-[#830908] hover:bg-[#6c0706] text-white font-bold rounded-[8px] shadow-xs transition"
                  >
                    {employeeForm.id ? 'Simpan Perubahan' : 'Simpan Akun'}
                  </button>

                  {employeeForm.id && (
                    <button
                      type="button"
                      onClick={cancelEditEmployee}
                      className="w-full py-2.5 bg-white border border-[#C4C4C4] text-gray-700 font-bold rounded-[8px] hover:bg-gray-50 transition"
                    >
                      Batal
                    </button>
                  )}
                </form>
              </div>
            </div>

            <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-gray-800">Log Aktivitas Operasional Karyawan</h3>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-bold text-left border-b border-gray-200">
                      <th className="py-2.5 px-3">Waktu</th>
                      <th className="py-2.5 px-3">Pengguna</th>
                      <th className="py-2.5 px-3">Aktivitas</th>
                      <th className="py-2.5 px-3 text-center">Tipe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-500 font-mono text-[11px] whitespace-nowrap">{log.timestamp}</td>
                        <td className="py-2 px-3 font-bold text-gray-800">{log.user}</td>
                        <td className="py-2 px-3 text-gray-700">{log.activity}</td>
                        <td className="py-2 px-3 text-center">
                          <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-mono uppercase">
                            {log.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={logPage}
                totalPages={logTotalPages}
                onPageChange={setLogPage}
                totalItems={activityLogs.length}
                itemsPerPage={itemsPerPage}
                label="aktivitas"
              />
            </div>
          </div>
        )}

        {settingsTab === 'ai' && (
          <div className="flex flex-col xl:flex-row items-start gap-6 w-full">
            <div className="flex-1 min-w-0 w-full bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                  <h3 className="font-bold text-gray-800 text-base">Status Layanan AI Chatbot (Gemini)</h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Pantau apakah API Key Gemini sehat, memakai model cadangan, terkena limit (429), atau perlu diganti.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold self-start sm:self-auto ${
                    aiHealth?.status === 'OK'
                      ? 'bg-emerald-100 text-emerald-800'
                      : aiHealth?.status === 'KEY_ACTION_REQUIRED' || aiHealth?.status === 'MODEL_UNAVAILABLE'
                      ? 'bg-red-100 text-red-800'
                      : aiHealth?.status === 'RATE_LIMITED' || aiHealth?.status === 'NETWORK_ERROR'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {aiHealth?.status === 'OK'
                    ? aiHealth.model_substituted
                      ? 'Aktif (Model Substitusi)'
                      : 'Aktif & Sehat'
                    : aiHealth?.status === 'KEY_ACTION_REQUIRED'
                    ? 'Perlu Ganti API Key'
                    : aiHealth?.status === 'MODEL_UNAVAILABLE'
                    ? 'Model Tidak Tersedia (404)'
                    : aiHealth?.status === 'RATE_LIMITED'
                    ? 'Kuota Penuh Sementara (429)'
                    : aiHealth?.status === 'NETWORK_ERROR'
                    ? 'Gangguan Koneksi'
                    : 'Belum Diuji / Mode Lokal'}
                </span>
              </div>

              {aiHealth?.model_substituted ? (
                <div className="p-3 rounded-lg border text-[11px] bg-amber-50 border-amber-200 text-amber-900">
                  <span className="font-bold">Substitusi Otomatis Aktif: </span>
                  Model utama ({aiHealth.primary_model}) gagal ({aiHealth.substitution_reason}), sistem otomatis beralih ke{' '}
                  <span className="font-semibold">{aiHealth.active_model}</span>.
                </div>
              ) : aiHealth?.last_error?.summary ? (
                <div
                  className={`p-3 rounded-lg border text-[11px] ${
                    aiHealth.action_required
                      ? 'bg-red-50 border-red-200 text-red-800'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <span className="font-bold">Catatan Terakhir: </span>
                  {aiHealth.last_error.summary}
                </div>
              ) : (
                <p className="text-[11px] text-gray-600">
                  {aiHealth?.status === 'OK'
                    ? 'API Key Gemini aktif dan merespons normal.'
                    : 'Klik "Test Koneksi Gemini" atau simpan pengaturan untuk memverifikasi API Key.'}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500">Model Aktif</p>
                  <p className="font-bold text-gray-800 truncate">{aiHealth?.active_model || aiHealth?.model || '-'}</p>
                  {aiHealth?.fallback_models?.length > 0 && (
                    <p className="text-[9px] text-gray-500 truncate mt-0.5">
                      Cadangan: {aiHealth.fallback_models.join(', ')}
                    </p>
                  )}
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500">Request / Token Hari Ini</p>
                  <p className="font-bold text-gray-800">
                    {aiHealth ? `${aiHealth.requests_today} req · ${aiHealth.tokens_today} tok` : '-'}
                  </p>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500">Pemakaian 1 Menit</p>
                  <p className="font-bold text-gray-800">
                    {aiHealth ? `${aiHealth.rpm_last_minute} RPM · ${aiHealth.tpm_last_minute} TPM` : '-'}
                  </p>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-[10px] text-gray-500">Fallback / 429 Hari Ini</p>
                  <p className="font-bold text-gray-800">
                    {aiHealth ? `${aiHealth.fallback_count_today} fallback · ${aiHealth.rate_limit_count_today}x 429` : '-'}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600">
                <div>
                  <span className="font-semibold text-gray-700">API Key Aktif: </span>
                  <span className="font-mono text-gray-800">
                    {aiSettings?.api_key_configured ? aiSettings.api_key_masked : 'Belum diatur'}
                  </span>
                  {aiSettings?.api_key_configured && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-white border border-gray-200 text-[10px] font-semibold text-gray-600">
                      {aiSettings.api_key_source === 'database' ? 'Database' : '.env'}
                    </span>
                  )}
                </div>
                <span>
                  {aiSettings?.updated_at
                    ? `Diubah ${new Date(aiSettings.updated_at).toLocaleString('id-ID')}${aiSettings.updated_by ? ` (${aiSettings.updated_by})` : ''}`
                    : 'Memakai konfigurasi default .env'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-gray-500">
                  Sukses terakhir:{' '}
                  {aiHealth?.last_ok_at ? new Date(aiHealth.last_ok_at).toLocaleString('id-ID') : 'Belum ada'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onRefreshAiHealth?.()}
                    className="px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-[#C4C4C4] rounded-[8px] font-semibold transition"
                  >
                    Muat Ulang
                  </button>
                  <button
                    type="button"
                    onClick={handleRunAiTest}
                    disabled={testingAi}
                    className="px-3.5 py-1.5 bg-[#830908] hover:bg-[#6c0706] disabled:opacity-60 text-white rounded-[8px] font-semibold transition"
                  >
                    {testingAi ? 'Menguji...' : 'Test Koneksi Gemini'}
                  </button>
                </div>
              </div>
            </div>

            <div className="w-full xl:w-[380px] shrink-0 bg-white/95 border border-[#C4C4C4] rounded-2xl p-5 shadow-xs text-xs space-y-4">
              <div className="border-b border-gray-100 pb-2.5">
                <h3 className="text-sm font-bold text-gray-800">Pengaturan API Gemini</h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Ganti API key atau model chatbot langsung dari web tanpa mengubah kode.
                </p>
              </div>

              <form onSubmit={handleSubmitAiSettings} className="space-y-3.5">
                <div>
                  <label className="text-gray-700 font-medium block mb-1">API Key Gemini Baru</label>
                  <div className="relative">
                    <input
                      type={showAiKey ? 'text' : 'password'}
                      value={aiApiKeyInput}
                      onChange={(e) => setAiApiKeyInput(e.target.value)}
                      placeholder={
                        aiSettings?.api_key_configured
                          ? 'Kosongkan jika tidak ingin mengganti key'
                          : 'Masukkan Gemini API Key...'
                      }
                      autoComplete="off"
                      className="w-full px-3 py-2 pr-14 bg-white border border-[#C4C4C4] rounded-[8px] font-mono text-[11px] focus:outline-none focus:border-[#830908]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAiKey((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-500 hover:text-[#830908]"
                    >
                      {showAiKey ? 'Sembunyi' : 'Lihat'}
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">
                    API key disimpan terenkripsi di database dan tidak pernah ditampilkan utuh.
                  </p>
                </div>

                <div>
                  <label className="text-gray-700 font-medium block mb-1">Model Utama</label>
                  <select
                    value={aiModelSelect}
                    onChange={(e) => setAiModelSelect(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908] cursor-pointer"
                  >
                    {GEMINI_MODEL_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                    <option value="custom">Model kustom lainnya...</option>
                  </select>
                </div>

                {aiModelSelect === 'custom' && (
                  <div>
                    <label className="text-gray-700 font-medium block mb-1">Nama Model Kustom</label>
                    <input
                      type="text"
                      value={aiCustomModel}
                      onChange={(e) => setAiCustomModel(e.target.value)}
                      placeholder="Contoh: gemini-3.8-flash"
                      required
                      className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] font-mono text-[11px] focus:outline-none focus:border-[#830908]"
                    />
                  </div>
                )}

                <div>
                  <label className="text-gray-700 font-medium block mb-1">Model Cadangan (Substitusi Otomatis)</label>
                  <input
                    type="text"
                    value={aiFallbackModelsInput}
                    onChange={(e) => setAiFallbackModelsInput(e.target.value)}
                    placeholder="gemini-3.1-flash-lite, gemini-3.5-flash"
                    className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] font-mono text-[11px] focus:outline-none focus:border-[#830908]"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    Pisahkan dengan koma; otomatis dicoba berurutan jika model utama gagal/limit.
                  </p>
                </div>

                <div>
                  <label className="text-gray-700 font-medium block mb-1">Batas Timeout (ms)</label>
                  <input
                    type="number"
                    min="3000"
                    max="60000"
                    step="500"
                    value={aiTimeoutInput}
                    onChange={(e) => setAiTimeoutInput(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#C4C4C4] rounded-[8px] focus:outline-none focus:border-[#830908]"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="submit"
                    disabled={savingAi}
                    className="w-full py-2.5 bg-[#830908] hover:bg-[#6c0706] disabled:opacity-60 text-white font-bold rounded-[8px] shadow-xs transition active:scale-95"
                  >
                    {savingAi ? 'Menyimpan & Menguji...' : 'Simpan & Uji Koneksi'}
                  </button>

                  {aiSettings?.has_db_override && (
                    <button
                      type="button"
                      onClick={handleRunAiReset}
                      disabled={savingAi}
                      className="w-full py-2 bg-white hover:bg-gray-50 disabled:opacity-60 text-gray-700 border border-[#C4C4C4] font-semibold rounded-[8px] transition"
                    >
                      Reset ke Default .env
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {settingsTab === 'panduan' && (
          <div className="bg-white/95 border border-[#C4C4C4] rounded-2xl p-6 shadow-xs space-y-5 font-poppins">
            <h3 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2">
              Panduan Penggunaan Website Dapur Laziz
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
                <h4 className="font-bold text-[#830908]">1. Alur Transaksi Kasir (POS)</h4>
                <p className="text-gray-700 leading-relaxed">
                  Pilih kategori menu, lalu klik pada menu untuk menambahkan ke keranjang. Masukkan diskon jika ada, lalu klik <strong>Lanjutkan Pembayaran</strong> untuk konfirmasi pembayaran Tunai atau QRIS.
                </p>
              </div>

              <div className="p-4 bg-red-50 rounded-xl border border-red-200 space-y-1.5">
                <h4 className="font-bold text-[#830908]">2. Rekap Penjualan &amp; Laba</h4>
                <p className="text-gray-700 leading-relaxed">
                  Pantau Total Omzet, Total Pengeluaran, dan Estimasi Laba Bersih. Visualisasi metode pembayaran menampilkan diagram lingkaran porsi Tunai vs QRIS.
                </p>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-1.5">
                <h4 className="font-bold text-emerald-900">3. Pengeluaran Usaha</h4>
                <p className="text-gray-700 leading-relaxed">
                  Catat belanja harian bahan baku kulakan, minyak goreng, dan operasional. Biaya ini langsung mengurangi omzet pada perhitungan laba bersih.
                </p>
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 space-y-1.5">
                <h4 className="font-bold text-blue-900">4. Analisis Bundling AI</h4>
                <p className="text-gray-700 leading-relaxed">
                  Sistem AI menganalisis menu yang sering dibeli bersamaan. Anda dapat langsung mengklik <strong>Terapkan ke Kasir</strong> untuk memasukkan paket bundling ke transaksi.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[#C4C4C4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <h4 className="font-bold text-gray-800">Status &amp; Pengaturan API AI (Gemini)</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Kelola API key Gemini, model utama, model cadangan, dan cek kesehatan koneksi asisten Si Ladziz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsTab('ai')}
                className="px-3.5 py-2 bg-[#830908] hover:bg-[#6c0706] text-white font-semibold rounded-[8px] shrink-0 transition"
              >
                Buka Pengaturan AI
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-700">
              <h4 className="font-bold text-gray-800 mb-2">Profil Usaha &amp; Pengembang</h4>
              <p><strong>Nama Usaha:</strong> Ayam Geprek dan Celup Dapur Laziz (Ibu Titin Sofia / Abdulloh Zakiy)</p>
              <p><strong>Frontend Developer:</strong> Dia Engellina Putri (A26-CS240)</p>
              <p><strong>Backend Developer:</strong> Stevan Agustin Purba</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
