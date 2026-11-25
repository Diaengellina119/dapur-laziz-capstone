import React, { useState } from 'react';

export default function PengaturanPage({
  settingsTab,
  setSettingsTab,
  menus,
  menuForm,
  setMenuForm,
  handleSaveMenu,
  handleEditMenuClick,
  handleDeleteMenu,
  handleStockAdjust,
  employees,
  employeeForm,
  setEmployeeForm,
  handleAddEmployee,
  activityLogs,
  qrisData,
  setQrisData,
  handleUpdateQRIS,
  formatRp,
  handleLogout
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');

  const filteredMenus = menus.filter((m) => {
    const matchCat = categoryFilter === 'Semua' || m.category === categoryFilter;
    const matchSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="p-4 lg:p-6 w-full font-poppins space-y-6">
      {/* Header & Tabs Navigation (Gambar 8 & Wireframe 9) */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">Pengaturan Sistem &amp; Kedai</h2>
        <p className="text-xs text-gray-500">Kelola menu &amp; stok, akun karyawan, profil QRIS, dan panduan sistem</p>

        {/* 4 Tabs */}
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
          {[
            { id: 'menu', label: 'Kelola Menu & Harga' },
            { id: 'karyawan', label: 'Akun Karyawan' },
            { id: 'qris', label: 'Atur QRIS' },
            { id: 'panduan', label: 'Preferensi & Panduan' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSettingsTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition shadow-sm ${
                settingsTab === tab.id
                  ? 'bg-[#830908] text-white shadow-md'
                  : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= TAB 1: KELOLA MENU & STOK (GAMBAR 8 & WIREFRAME 9) ================= */}
      {settingsTab === 'menu' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Menu Table with Direct Stock Adjust */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-800">Daftar Menu &amp; Stok Dapur Laziz</h3>

              {/* Search & Filter */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Cari nama menu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#830908] w-40"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#830908]"
                >
                  <option value="Semua">Semua Kategori</option>
                  <option value="Makanan">Makanan</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Paket">Paket</option>
                </select>
              </div>
            </div>

            {/* Menus Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#830908] text-white font-semibold text-left">
                    <th className="py-3 px-3">Menu</th>
                    <th className="py-3 px-3">Kategori</th>
                    <th className="py-3 px-3 text-right">Harga</th>
                    <th className="py-3 px-3 text-center">Stok &amp; Kontrol</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMenus.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition">
                      <td className="py-3 px-3 font-bold text-gray-800">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-8 h-8 rounded-lg object-cover shrink-0 bg-gray-100"
                            onError={(e) => { e.target.src = '/assets/images/ayam-krispi.png'; }}
                          />
                          <span className="truncate max-w-[140px]">{item.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-gray-500 font-medium">{item.category}</td>
                      <td className="py-3 px-3 text-right font-extrabold text-[#830908] whitespace-nowrap">
                        {formatRp(item.price)}
                      </td>
                      {/* Direct Stock Adjustment with + / - buttons */}
                      <td className="py-3 px-3 text-center">
                        <div className="inline-flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-lg">
                          <button
                            onClick={() => handleStockAdjust(item.id, -1)}
                            className="w-5 h-5 rounded bg-white text-gray-700 hover:bg-gray-200 font-bold text-xs flex items-center justify-center shadow-xs"
                            title="Kurang Stok"
                          >
                            -
                          </button>
                          <span className="w-6 font-bold text-gray-900">{item.stock}</span>
                          <button
                            onClick={() => handleStockAdjust(item.id, 1)}
                            className="w-5 h-5 rounded bg-white text-gray-700 hover:bg-gray-200 font-bold text-xs flex items-center justify-center shadow-xs"
                            title="Tambah Stok"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.active !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {item.active !== false ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleEditMenuClick(item)}
                            className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded font-semibold text-[11px]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMenu(item.id)}
                            className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded font-semibold text-[11px]"
                          >
                            ✕
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Config Summary (Wireframe 9) */}
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-800">Gambar QRIS Kedai</p>
                  <p className="text-[10px] text-gray-500">Status: Terpasang ({qrisData.storeName || 'Dapur Laziz'})</p>
                </div>
                <button
                  onClick={() => setSettingsTab('qris')}
                  className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Ubah
                </button>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-800">Akun &amp; Karyawan</p>
                  <p className="text-[10px] text-gray-500">{employees.length} Akun Terdaftar</p>
                </div>
                <button
                  onClick={() => setSettingsTab('karyawan')}
                  className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Kelola
                </button>
              </div>
            </div>
          </div>

          {/* Right 1 Col: Tambah / Edit Menu Form (Wireframe 9) */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 h-fit font-poppins">
            <div className="border-b border-gray-100 pb-3 mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-800">
                  {menuForm.id ? 'Edit Data Menu' : 'Tambah Menu Baru'}
                </h3>
                <p className="text-xs text-gray-400">Atur harga, kategori, dan stok</p>
              </div>
              {menuForm.id && (
                <button
                  onClick={() => setMenuForm({ id: null, name: '', category: 'Makanan', price: '', stock: 10, active: true, image: '/assets/images/ayam-krispi.png' })}
                  className="text-xs text-gray-400 hover:text-gray-600 underline"
                >
                  Batal
                </button>
              )}
            </div>

            <form onSubmit={handleSaveMenu} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Menu</label>
                <input
                  type="text"
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  placeholder="Contoh: Ayam Krispi Hemat"
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Kategori</label>
                <select
                  value={menuForm.category}
                  onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                >
                  <option value="Makanan">Makanan</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Paket">Paket</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Harga Jual (Rp)</label>
                <input
                  type="number"
                  value={menuForm.price}
                  onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                  placeholder="Contoh: 20000"
                  required
                  min="0"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-[#830908]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Stok Awal</label>
                <input
                  type="number"
                  value={menuForm.stock}
                  onChange={(e) => setMenuForm({ ...menuForm, stock: e.target.value })}
                  placeholder="10"
                  required
                  min="0"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-[#830908]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Pilihan Gambar Menu</label>
                <select
                  value={menuForm.image}
                  onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                >
                  <option value="/assets/images/ayam-krispi.png">Ayam Krispi (ayam-krispi.png)</option>
                  <option value="/assets/images/menu-card.png">Menu Card Standard (menu-card.png)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={menuForm.active}
                  onChange={(e) => setMenuForm({ ...menuForm, active: e.target.checked })}
                  className="w-4 h-4 text-[#830908] rounded border-gray-300"
                />
                <label htmlFor="activeCheck" className="text-xs text-gray-700 font-medium">
                  Tampilkan di Katalog Kasir (Aktif)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#830908] hover:bg-[#6c0706] text-white font-bold text-xs rounded-xl shadow transition active:scale-95"
              >
                {menuForm.id ? 'Perbarui Menu' : 'Simpan Menu'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= TAB 2: AKUN KARYAWAN & LOG AKTIVITAS (GAMBAR 8 & 9) ================= */}
      {settingsTab === 'karyawan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Employee Table */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold text-gray-800">Daftar Akun Pengguna &amp; Karyawan</h3>
                <p className="text-xs text-gray-400">Pengguna yang memiliki hak akses ke sistem POS</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[#830908] text-white font-semibold text-left">
                      <th className="py-3 px-3">Nama Karyawan</th>
                      <th className="py-3 px-3">Username</th>
                      <th className="py-3 px-3">Peran / Jabatan</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-center">Login Terakhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-3 font-bold text-gray-800">{emp.name}</td>
                        <td className="py-3 px-3 font-mono text-gray-600 font-semibold">{emp.username}</td>
                        <td className="py-3 px-3 text-gray-700">{emp.role}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                            {emp.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-gray-500">{emp.lastLogin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right 1 Col: Tambah Akun Form */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 h-fit">
              <div className="border-b border-gray-100 pb-3 mb-4">
                <h3 className="text-base font-bold text-gray-800">Tambah Akun Karyawan</h3>
                <p className="text-xs text-gray-400">Buat username dan kata sandi baru</p>
              </div>

              <form onSubmit={handleAddEmployee} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={employeeForm.name}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                    placeholder="Contoh: Siti Rahma"
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Username Akses</label>
                  <input
                    type="text"
                    value={employeeForm.username}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, username: e.target.value })}
                    placeholder="Contoh: sitirahma"
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Kata Sandi</label>
                  <input
                    type="password"
                    value={employeeForm.password}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Peran Akses</label>
                  <select
                    value={employeeForm.role}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
                  >
                    <option value="Karyawan / Kasir">Karyawan / Kasir</option>
                    <option value="Staff Dapur">Staff Dapur</option>
                    <option value="Admin Sistem">Admin Sistem</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#830908] hover:bg-[#6c0706] text-white font-bold text-xs rounded-xl shadow transition active:scale-95"
                >
                  Simpan Akun
                </button>
              </form>
            </div>
          </div>

          {/* Log Aktivitas Karyawan (Diminta dalam instruksi user) */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-3">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-800">Log Aktivitas Operasional Karyawan</h3>
                <p className="text-xs text-gray-400">Riwayat login, transaksi POS, dan perubahan inventori di website</p>
              </div>
              <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                Realtime Log
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-semibold text-left">
                    <th className="pb-2.5 px-3">Waktu</th>
                    <th className="pb-2.5 px-3">Pengguna</th>
                    <th className="pb-2.5 px-3">Aktivitas Operasional</th>
                    <th className="pb-2.5 px-3 text-center">Tipe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 transition">
                      <td className="py-2.5 px-3 text-gray-500 font-mono text-[11px] whitespace-nowrap">{log.timestamp}</td>
                      <td className="py-2.5 px-3 font-bold text-gray-800">{log.user}</td>
                      <td className="py-2.5 px-3 text-gray-700">{log.activity}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px] font-mono uppercase">
                          {log.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: ATUR QRIS (GAMBAR 8 & 9) ================= */}
      {settingsTab === 'qris' && (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 max-w-2xl mx-auto space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-gray-800">Pengaturan QRIS Pembayaran Toko</h3>
            <p className="text-xs text-gray-400">Perbarui barcode QRIS statis atau dinamis yang tampil pada saat checkout kasir</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-gray-50 rounded-2xl border border-gray-200">
            <div className="w-44 h-44 bg-white p-2 rounded-xl shadow border border-gray-200 shrink-0">
              <img
                src={qrisData.imageUrl || 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=DapurLaziz'}
                alt="QRIS Preview"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1.5 text-center sm:text-left">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Preview Barcode Toko</p>
              <h4 className="text-lg font-black text-gray-900">{qrisData.storeName || 'Dapur Laziz'}</h4>
              <p className="text-xs font-mono text-gray-600">NMID: {qrisData.nmid || 'ID1020021500000'}</p>
              <p className="text-[11px] text-gray-500 pt-2">
                Barcode ini otomatis tampil saat pelanggan memilih metode pembayaran QRIS di layar POS Kasir.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateQRIS} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Toko pada QRIS</label>
              <input
                type="text"
                value={qrisData.storeName}
                onChange={(e) => setQrisData({ ...qrisData, storeName: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Nomor NMID</label>
              <input
                type="text"
                value={qrisData.nmid}
                onChange={(e) => setQrisData({ ...qrisData, nmid: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">URL Gambar Barcode QRIS</label>
              <input
                type="text"
                value={qrisData.imageUrl}
                onChange={(e) => setQrisData({ ...qrisData, imageUrl: e.target.value })}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#830908]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#830908] hover:bg-[#6c0706] text-white font-bold text-xs rounded-xl shadow transition active:scale-95"
            >
              Simpan Perubahan QRIS
            </button>
          </form>
        </div>
      )}

      {/* ================= TAB 4: PREFERENSI & PANDUAN PENGGUNAAN ================= */}
      {settingsTab === 'panduan' && (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-gray-800">Panduan Operasional Website Dapur Laziz</h3>
            <p className="text-xs text-gray-400">Petunjuk praktis bagi kasir dan pengelola kedai</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-2">
              <h4 className="text-sm font-bold text-[#830908] flex items-center gap-2">
                <span>🛒</span>
                <span>1. Alur Transaksi Kasir (POS)</span>
              </h4>
              <p className="text-xs text-gray-700 leading-relaxed">
                Pilih kategori (Makanan, Minuman, Paket), klik tombol <strong>+ Tambah</strong> pada menu. Pesanan akan otomatis muncul di panel sebelah kanan. Masukkan diskon jika ada, lalu klik <strong>Lanjutkan Pembayaran</strong> untuk memilih Tunai atau QRIS.
              </p>
            </div>

            <div className="p-4 bg-red-50/60 border border-red-200 rounded-2xl space-y-2">
              <h4 className="text-sm font-bold text-[#830908] flex items-center gap-2">
                <span>📊</span>
                <span>2. Rekap Penjualan &amp; Laba</span>
              </h4>
              <p className="text-xs text-gray-700 leading-relaxed">
                Halaman <strong>Rekap Penjualan</strong> menampilkan kartu KPI Omzet, Pengeluaran, dan Estimasi Laba Bersih harian. Terdapat diagram visualisasi metode pembayaran (Tunai vs QRIS) serta status sisa stok menu secara langsung.
              </p>
            </div>

            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-2">
              <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
                <span>💸</span>
                <span>3. Pencatatan Pengeluaran Usaha</span>
              </h4>
              <p className="text-xs text-gray-700 leading-relaxed">
                Gunakan menu <strong>Pengeluaran Usaha</strong> untuk mendata belanja harian seperti ayam broiler, minyak goreng, gas LPG, dan bumbu. Nominal yang dimasukkan akan otomatis mengurangi omzet untuk menghitung estimasi laba bersih.
              </p>
            </div>

            <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2">
              <h4 className="text-sm font-bold text-blue-900 flex items-center gap-2">
                <span>✨</span>
                <span>4. Analisis Rekomendasi Bundling AI</span>
              </h4>
              <p className="text-xs text-gray-700 leading-relaxed">
                Sistem AI menganalisis menu yang sering dibeli bersamaan. Anda dapat langsung mengklik <strong>Terapkan ke Kasir</strong> untuk memasukkan paket bundling rekomendasi ke dalam transaksi penjualan pelanggan.
              </p>
            </div>
          </div>

          {/* Profile & Developer Info Card */}
          <div className="p-5 bg-gray-50 border border-gray-200 rounded-2xl space-y-3">
            <h4 className="text-sm font-bold text-gray-800">Profil Kedai &amp; Pengembang Capstone</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-700">
              <div>
                <p><strong>Nama Usaha:</strong> Ayam Geprek &amp; Celup Dapur Laziz</p>
                <p><strong>Pemilik:</strong> Ibu Titin Sofia</p>
                <p><strong>PIC Operasional:</strong> Abdulloh Zakiy (081287722540)</p>
              </div>
              <div>
                <p><strong>Frontend Developer:</strong> Dia Engellina Putri (A26-CS240)</p>
                <p><strong>Backend Developer:</strong> Stevan Agustin Purba</p>
                <p><strong>Status Sistem:</strong> Production Ready Capstone 2026</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
