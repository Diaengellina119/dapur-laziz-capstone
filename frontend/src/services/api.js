import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('dapur_laziz_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const MENU_STORAGE_KEY = 'dapur_laziz_menus';
const TRANSACTION_STORAGE_KEY = 'dapur_laziz_transactions';
const EMPLOYEE_STORAGE_KEY = 'dapur_laziz_employees';
const EXPENSE_STORAGE_KEY = 'dapur_laziz_expenses';
const CURRENT_USER_STORAGE_KEY = 'dapur_laziz_user';

let mockMenus = [
  { id: 1, name: "Ayam Krispi Hemat", category: "Ayam", price: 20000, stock: 5, sold: 100, active: true, image: "/assets/images/ayam-krispi.png" },
  { id: 2, name: "Ayam Celup Pedas", category: "Ayam", price: 22000, stock: 7, sold: 85, active: true, image: "/assets/images/ayam-krispi.png" },
  { id: 3, name: "Ayam Krispi Sedang", category: "Ayam", price: 24000, stock: 11, sold: 65, active: true, image: "/assets/images/menu-card.png" },
  { id: 4, name: "Ayam Krispi Jumbo", category: "Ayam", price: 28000, stock: 13, sold: 50, active: true, image: "/assets/images/menu-card.png" },
  { id: 5, name: "Nasi Cokot Geprek", category: "Nasi Cokot", price: 15000, stock: 9, sold: 72, active: true, image: "/assets/images/menu-card.png" },
  { id: 6, name: "Es Teh Manis", category: "Minuman", price: 4000, stock: 45, sold: 130, active: true, image: "/assets/images/menu-card.png" },
  { id: 7, name: "Es Jeruk Peras", category: "Minuman", price: 6000, stock: 30, sold: 80, active: true, image: "/assets/images/menu-card.png" },
  { id: 8, name: "Paket 1: Hemat Komplit", category: "Paket", description: "Ayam Krispi + Nasi + Es Teh", price: 26000, stock: 25, sold: 95, active: true, image: "/assets/images/ayam-krispi.png" },
];

let mockTransactions = [
  { id: "TRX-001", date: "24/11/2026 13:20", items: "Ayam Krispi Hemat x2, Es Teh x2", total: 48000, category: "Makanan", method: "Cash", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-002", date: "24/11/2026 12:45", items: "Ayam Celup Pedas x1, Nasi Cokot x1", total: 37000, category: "Makanan", method: "QRIS", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-003", date: "24/11/2026 12:10", items: "Paket 1: Hemat Komplit x1", total: 26000, category: "Paket", method: "Cash", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-004", date: "24/11/2026 11:35", items: "Ayam Krispi Sedang x2", total: 48000, category: "Makanan", method: "QRIS", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-005", date: "24/11/2026 10:50", items: "Es Jeruk Peras x3", total: 18000, category: "Minuman", method: "Cash", status: "Selesai", cashier: "Abdullah Zakiy" },
];

let mockExpenses = [
  { id: "EXP-01", date: "24/11/2026", title: "Ayam Broiler 5 kg", amount: 125000, category: "Bahan Baku", jumlah: 5, satuan: "kg" },
  { id: "EXP-02", date: "24/11/2026", title: "Minyak Goreng 2 Liter", amount: 30000, category: "Bahan Pendukung", jumlah: 2, satuan: "liter" },
  { id: "EXP-03", date: "23/11/2026", title: "Box Kemasan & Plastik", amount: 45000, category: "Kemasan", jumlah: null, satuan: null },
  { id: "EXP-04", date: "22/11/2026", title: "Refill Gas LPG 3kg", amount: 22000, category: "Operasional", jumlah: 1, satuan: "tabung" },
];

let mockEmployees = [
  { id: 1, employeeCode: "KRY-001", username: "zakiy", name: "Abdullah Zakiy", role: "Karyawan / Kasir", status: "Aktif", lastLogin: "25/11/2026 09:30", avatar: "/assets/images/user-avatar.png" },
  { id: 2, employeeCode: "KRY-002", username: "titin", name: "Ibu Titin Sofia", role: "Owner / Pemilik", status: "Aktif", lastLogin: "25/11/2026 08:15", avatar: "/assets/images/user-avatar.png" },
  { id: 3, employeeCode: "KRY-003", username: "enjel", name: "Dia Engellina", role: "Admin Sistem", status: "Aktif", lastLogin: "25/11/2026 09:45", avatar: "/assets/images/user-avatar.png" },
];

let mockActivityLogs = [
  { id: 1, timestamp: "25/11/2026 09:45", user: "Dia Engellina", activity: "Memperbarui preferensi tampilan & katalog menu", type: "system" },
  { id: 2, timestamp: "25/11/2026 09:30", user: "Abdullah Zakiy", activity: "Login sesi kasir shift pagi", type: "auth" },
  { id: 3, timestamp: "24/11/2026 13:20", user: "Abdullah Zakiy", activity: "Menyelesaikan transaksi POS TRX-001 (Rp 48.000)", type: "pos" },
  { id: 4, timestamp: "24/11/2026 12:45", user: "Abdullah Zakiy", activity: "Konfirmasi pembayaran QRIS TRX-002 (Rp 37.000)", type: "pos" },
  { id: 5, timestamp: "24/11/2026 11:00", user: "Ibu Titin Sofia", activity: "Mencatat pengeluaran belanja bahan EXP-01 (Rp 125.000)", type: "expense" },
];

let mockQRIS = {
  storeName: "Dapur Laziz",
  nmid: "ID1020021500000",
  imageUrl: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=00020101021126580014ID.LINKAJA.WWW01189360099900000000000215ID10200215000000303UMI51440014ID.CO.QRIS.WWW0215ID10200215000000303UMI5204581253033605802ID5912DAPUR+LAZIZ6009SURABAYA61056023162070703A016304"
};

const parseStoredList = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
};

const persistList = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
  }
};

const getCurrentUserId = () => {
  try {
    const user = JSON.parse(localStorage.getItem(CURRENT_USER_STORAGE_KEY) || 'null');
    const id = Number(user?.id ?? user?.user_profile?.id);
    if (Number.isInteger(id) && id > 0) return id;
  } catch {
  }
  return null;
};

const formatLogTimestamp = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleString('id-ID');
};

const normalizeActivityLog = (row, index) => ({
  id: row?.id ?? `${row?.tipe ?? row?.type ?? 'LOG'}-${row?.waktu ?? row?.timestamp ?? ''}-${index}`,
  timestamp: formatLogTimestamp(row?.waktu ?? row?.timestamp),
  user: row?.pengguna ?? row?.user ?? '',
  activity: row?.aktivitas ?? row?.activity ?? '',
  type: row?.tipe ?? row?.type ?? '',
});

const normalizeTransactionItem = (row) => ({
  id: row?.id ?? row?.menu_id ?? null,
  menu_id: row?.menu_id ?? row?.id ?? null,
  name: row?.name ?? row?.nama_item ?? '',
  nama_item: row?.nama_item ?? row?.name ?? '',
  qty: Number(row?.qty ?? row?.jumlah ?? 0),
  jumlah: Number(row?.jumlah ?? row?.qty ?? 0),
  price: Number(row?.price ?? row?.harga_satuan ?? 0),
  harga_satuan: Number(row?.harga_satuan ?? row?.price ?? 0),
  subtotal: Number(row?.subtotal ?? 0),
});

const normalizeTransaction = (row) => {
  const rawItems = Array.isArray(row?.items)
    ? row.items
    : String(row?.items || '').split(', ').filter(Boolean).map((text) => ({ nama_item: text, jumlah: 1, harga_satuan: 0 }));
  const items = rawItems.map(normalizeTransactionItem);
  return {
    ...row,
    id: row?.id ?? row?.kode_transaksi ?? '',
    transaction_id: row?.transaction_id ?? row?.id ?? null,
    kode_transaksi: row?.kode_transaksi ?? null,
    date: row?.date ?? row?.tanggal ?? '',
    items,
    items_text: items.map((item) => `${item.name} (${item.qty}x)`).join(', '),
    total: Number(row?.total ?? row?.total_bayar ?? 0),
    method: row?.method ?? row?.metode_bayar ?? 'TUNAI',
    cashier: row?.cashier ?? row?.created_by_name ?? 'Abdullah Zakiy',
    created_by: row?.created_by ?? null,
    status: row?.status ?? 'Selesai',
  };
};

const normalizeExpense = (row) => ({
  ...row,
  id: row?.id,
  expense_code: row?.expense_code ?? null,
  date: row?.date ?? row?.tanggal ?? '',
  title: row?.title ?? row?.keterangan ?? '',
  amount: Number(row?.amount ?? row?.nominal ?? 0),
  category: row?.category ?? row?.kategori ?? '',
  jumlah: row?.jumlah === null || row?.jumlah === undefined || row?.jumlah === '' ? null : Number(row.jumlah),
  satuan: row?.satuan ?? null,
  harga_satuan: row?.harga_satuan === null || row?.harga_satuan === undefined || row?.harga_satuan === '' ? null : Number(row.harga_satuan),
  source_reference: row?.source_reference ?? null,
  created_by: row?.created_by ?? null,
  cashier: row?.cashier ?? null,
});

const normalizeMenu = (row) => {
  if (!row) return row;
  return {
    ...row,
    id: row.id ?? row.menu_id,
    name: row.nama_menu ?? row.name,
    category: row.kategori ?? row.category,
    price: Number(row.harga ?? row.price ?? 0),
    stock: Number(row.stok ?? row.stock ?? 0),
    image: row.image_url ?? row.image ?? null,
    active: row.is_active ?? row.active ?? true,
    description: row.deskripsi ?? row.description ?? null,
    is_ai_generated: row.is_ai_generated === true,
    bundling_items: Array.isArray(row.bundling_items) ? row.bundling_items : (row.bundling_items ?? []),
  };
};

const buildMenuPayload = (menu) => {
  const payload = {
    nama_menu: String(menu.name ?? ''),
    kategori: String(menu.category ?? ''),
    harga: Number(menu.price ?? 0),
    stok: Number(menu.stock ?? 0),
    image_url: menu.image || null,
    is_active: menu.active !== false,
    deskripsi: menu.description ? String(menu.description) : null,
  };

  if (menu.is_ai_generated !== undefined && menu.is_ai_generated !== null) {
    payload.is_ai_generated = Boolean(menu.is_ai_generated);
  }

  if (menu.bundling_items !== undefined && menu.bundling_items !== null) {
    payload.bundling_items = menu.bundling_items;
  }

  return payload;
};

const readImageAsDataUrl = (file) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => resolve(null);
  reader.readAsDataURL(file);
});

const normalizeEmployee = (row) => {
  if (!row) return row;
  const isActive = row.is_active ?? row.isActive ?? true;
  return {
    ...row,
    id: row.id,
    employee_code: row.employee_code ?? row.employeeCode ?? null,
    employeeCode: row.employee_code ?? row.employeeCode ?? null,
    username: row.username,
    nama: row.nama ?? row.name,
    name: row.nama ?? row.name,
    role: row.role,
    photo_url: row.photo_url ?? row.photoUrl ?? null,
    avatar: row.photo_url ?? row.avatar ?? '/assets/images/user-avatar.png',
    is_active: isActive,
    status: isActive === false ? 'Nonaktif' : 'Aktif',
    last_login_at: row.last_login_at ?? null,
    lastLogin: row.last_login_at ?? row.lastLogin ?? '-',
  };
};

const nextEmployeeCode = () => {
  const max = mockEmployees.reduce((acc, emp) => {
    const match = String(emp?.employeeCode || '').match(/\d+/);
    return Math.max(acc, match ? Number(match[0]) : 0);
  }, 0);
  return `KRY-${String(max + 1).padStart(3, '0')}`;
};

export const AuthService = {
  login: async (username, password) => {
    try {
      const response = await apiClient.post('/auth/login', { username, password });
      if (response.data?.token) {
        localStorage.setItem('dapur_laziz_token', response.data.token);
      }
      if (response.data?.user_profile) {
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(response.data.user_profile));
      }
      return response.data;
    } catch (err) {
      if (err.response?.status === 401) {
        throw new Error(err.response.data?.message || 'Username atau kata sandi tidak valid.');
      }
      const found = mockEmployees.find(e => e.username === username);
      if (found && (password === 'dapurlaziz123' || password === 'admin123' || password === '123456')) {
        const token = 'mock_jwt_token_dia_stevan_a26';
        localStorage.setItem('dapur_laziz_token', token);
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify({
          id: found.id,
          name: found.name,
          username: found.username,
          role: found.role,
        }));
        mockActivityLogs.unshift({
          id: Date.now(),
          timestamp: new Date().toLocaleString('id-ID'),
          user: found.name,
          activity: `Login pengguna ke sistem kasir`,
          type: 'auth'
        });
        return {
          status: 'success',
          token,
          user_profile: { name: found.name, role: found.role, username: found.username, kedai: 'Dapur Laziz' }
        };
      }
      throw new Error('Username atau kata sandi tidak valid.');
    }
  },
  logout: () => {
    localStorage.removeItem('dapur_laziz_token');
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  }
};

export const MenuService = {
  getMenus: async (options = {}) => {
    const includeInactive = options?.includeInactive === true;
    try {
      const response = await apiClient.get(
        '/menus',
        includeInactive ? { params: { include_inactive: true } } : undefined
      );
      if (Array.isArray(response.data)) {
        mockMenus = response.data.map(normalizeMenu);
        persistList(MENU_STORAGE_KEY, mockMenus);
      }
    } catch {
      const stored = parseStoredList(MENU_STORAGE_KEY);
      if (Array.isArray(stored) && stored.length) mockMenus = stored.map(normalizeMenu);
    }
    return includeInactive ? [...mockMenus] : mockMenus.filter((m) => m.active !== false);
  },
  saveMenu: async (menu) => {
    const { imageFile, ...menuData } = menu;
    const imageUrl = imageFile ? (await readImageAsDataUrl(imageFile)) || menuData.image : menuData.image;
    const payload = buildMenuPayload({ ...menuData, image: imageUrl });

    try {
      const response = menu.id
        ? await apiClient.put(`/menus/${menu.id}`, payload)
        : await apiClient.post('/menus', payload);
      const saved = normalizeMenu(response.data);
      if (menu.id) {
        mockMenus = mockMenus.map((m) => (m.id === menu.id ? { ...m, ...saved } : m));
        if (!mockMenus.some((m) => m.id === menu.id)) mockMenus.push(saved);
      } else {
        mockMenus.push(saved);
      }
      persistList(MENU_STORAGE_KEY, mockMenus);
      return saved;
    } catch (err) {
      if (err.response) {
        const message = err.response.data?.message || err.message || 'Gagal menyimpan menu';
        throw new Error(message);
      }

      if (menu.id) {
        mockMenus = mockMenus.map((m) => (m.id === menu.id
          ? { ...m, ...menuData, image: imageUrl || m.image, description: menuData.description || null }
          : m));
      } else {
        const newId = Math.max(...mockMenus.map((m) => Number(m.id) || 0), 0) + 1;
        mockMenus.push({
          ...menuData,
          id: newId,
          sold: 0,
          active: menuData.active !== false,
          image: imageUrl || '/assets/images/ayam-krispi.png',
          description: menuData.description || null,
        });
      }
      persistList(MENU_STORAGE_KEY, mockMenus);
      return { status: 'success' };
    }
  },
  deleteMenu: async (id) => {
    try {
      await apiClient.delete(`/menus/${id}`);
      mockMenus = mockMenus.map((m) => (m.id === id ? { ...m, active: false } : m));
      persistList(MENU_STORAGE_KEY, mockMenus);
      return { status: 'success' };
    } catch {
      mockMenus = mockMenus.map((m) => (m.id === id ? { ...m, active: false } : m));
      persistList(MENU_STORAGE_KEY, mockMenus);
      return { status: 'success' };
    }
  },
  updateStock: async (id, delta) => {
    const item = mockMenus.find((m) => m.id === id);
    const nextStock = Math.max(0, Number(item?.stock ?? 0) + Number(delta || 0));
    try {
      const response = await apiClient.patch(`/menus/${id}/stock`, { stok: nextStock });
      const updated = normalizeMenu(response.data);
      mockMenus = mockMenus.map((m) => (m.id === id ? { ...m, ...updated } : m));
      persistList(MENU_STORAGE_KEY, mockMenus);
      return { status: 'success', newStock: updated.stock };
    } catch {
      if (item) {
        item.stock = nextStock;
        persistList(MENU_STORAGE_KEY, mockMenus);
      }
      return { status: 'success', newStock: item ? item.stock : 0 };
    }
  }
};

export const EmployeeService = {
  getEmployees: async (options = {}) => {
    const includeInactive = options?.includeInactive === true;
    try {
      const response = await apiClient.get(
        '/employees',
        includeInactive ? { params: { include_inactive: true } } : undefined
      );
      if (Array.isArray(response.data)) {
        mockEmployees = response.data.map(normalizeEmployee);
        persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      }
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal memuat daftar karyawan');
      }
      const stored = parseStoredList(EMPLOYEE_STORAGE_KEY);
      if (Array.isArray(stored) && stored.length) {
        mockEmployees = stored.map(normalizeEmployee);
      }
    }
    return includeInactive ? [...mockEmployees] : mockEmployees.filter((emp) => emp.is_active !== false);
  },
  addEmployee: async ({ username, password, name, role, imageFile, avatar }) => {
    const payload = {
      name: String(name ?? ''),
      username: String(username ?? ''),
      password: String(password ?? ''),
      role: String(role || 'Karyawan / Kasir'),
    };
    const photoPreview = typeof avatar === 'string' && avatar.startsWith('data:image/') ? avatar : null;
    try {
      let response;
      if (imageFile) {
        const formData = new FormData();
        formData.append('name', payload.name);
        formData.append('username', payload.username);
        formData.append('password', payload.password);
        formData.append('role', payload.role);
        formData.append('image', imageFile);
        const token = localStorage.getItem('dapur_laziz_token');
        response = await axios.post(`${API_BASE_URL}/employees`, formData, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          timeout: 10000,
        });
      } else {
        response = await apiClient.post('/employees', payload);
      }
      const saved = normalizeEmployee(response.data);
      if (!mockEmployees.some((emp) => emp.id === saved.id)) mockEmployees.push(saved);
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      mockActivityLogs.unshift({
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID'),
        user: 'Ibu Titin Sofia',
        activity: `Menambahkan karyawan baru: ${saved.name} (${saved.username})`,
        type: 'employee'
      });
      return { status: 'success', employee: saved };
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal menambahkan karyawan');
      }
      const newEmp = normalizeEmployee({
        id: Date.now(),
        employee_code: nextEmployeeCode(),
        username: payload.username,
        nama: payload.name,
        role: payload.role,
        is_active: true,
        photo_url: photoPreview,
        avatar: photoPreview || '/assets/images/user-avatar.png',
        lastLogin: '-',
      });
      mockEmployees.push(newEmp);
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      mockActivityLogs.unshift({
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID'),
        user: 'Ibu Titin Sofia',
        activity: `Menambahkan karyawan baru: ${newEmp.name} (${newEmp.username})`,
        type: 'employee'
      });
      return { status: 'success', employee: newEmp };
    }
  },
  deleteEmployee: async (id) => {
    try {
      const response = await apiClient.delete(`/employees/${id}`);
      mockEmployees = mockEmployees.map((emp) => (
        emp.id === id ? normalizeEmployee({ ...emp, is_active: false }) : emp
      ));
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      return response.data || { status: 'success' };
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal menonaktifkan karyawan');
      }
      mockEmployees = mockEmployees.map((emp) => (
        emp.id === id ? normalizeEmployee({ ...emp, is_active: false }) : emp
      ));
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      return { status: 'success' };
    }
  },
  updateEmployee: async (id, employeeData) => {
    const payload = {
      name: String(employeeData.name ?? ''),
      username: String(employeeData.username ?? ''),
      role: String(employeeData.role ?? ''),
      is_active: employeeData.status ? employeeData.status === 'Aktif' : employeeData.is_active !== false,
    };
    const password = String(employeeData.password ?? '');
    if (password) payload.password = password;
    try {
      const response = await apiClient.put(`/employees/${id}`, payload);
      const saved = normalizeEmployee(response.data);
      mockEmployees = mockEmployees.map((emp) => (emp.id === id ? { ...emp, ...saved } : emp));
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      return saved;
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal memperbarui data karyawan');
      }
      const emp = mockEmployees.find((e) => e.id === id);
      if (!emp) throw new Error('Karyawan tidak ditemukan');
      const isActive = payload.is_active !== false;
      const updated = normalizeEmployee({
        ...emp,
        name: payload.name,
        nama: payload.name,
        username: payload.username,
        role: payload.role,
        is_active: isActive,
        status: isActive ? 'Aktif' : 'Nonaktif',
      });
      mockEmployees = mockEmployees.map((e) => (e.id === id ? updated : e));
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      mockActivityLogs.unshift({
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID'),
        user: 'Administrator',
        activity: `Memperbarui akun karyawan: ${updated.name}`,
        type: 'employee'
      });
      return updated;
    }
  },
  updateEmployeePhoto: async (id, avatar, imageFile) => {
    const emp = mockEmployees.find((e) => e.id === id);
    if (!emp) return null;
    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const token = localStorage.getItem('dapur_laziz_token');
        const response = await axios.post(`${API_BASE_URL}/employees/${encodeURIComponent(emp.employeeCode)}/photo`, formData, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          timeout: 10000
        });
        const saved = normalizeEmployee(response.data);
        mockEmployees = mockEmployees.map((e) => (e.id === id ? { ...e, ...saved } : e));
        persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
        return saved;
      }
      emp.avatar = avatar || '/assets/images/user-avatar.png';
      emp.photo_url = emp.avatar;
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      return { ...emp };
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal memperbarui foto karyawan');
      }
      emp.avatar = avatar || '/assets/images/user-avatar.png';
      emp.photo_url = emp.avatar;
      persistList(EMPLOYEE_STORAGE_KEY, mockEmployees);
      return { ...emp };
    }
  },
  getActivityLogs: async () => {
    try {
      const response = await apiClient.get('/activity-logs');
      if (Array.isArray(response.data)) {
        mockActivityLogs = response.data.map(normalizeActivityLog);
        return [...mockActivityLogs];
      }
      return [];
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal memuat log aktivitas');
      }
      return [...mockActivityLogs];
    }
  }
};

export const QRISService = {
  getQRIS: async () => {
    try {
      const response = await apiClient.get('/qris');
      if (response.data && typeof response.data === 'object') {
        return { ...mockQRIS, ...response.data };
      }
      return { ...mockQRIS };
    } catch (err) {
      if (err.response && err.response.status !== 404) return { ...mockQRIS };
      return { ...mockQRIS };
    }
  },
  updateQRIS: async (newQRIS) => {
    try {
      const response = await apiClient.put('/qris', newQRIS);
      return response.data;
    } catch {
      mockQRIS = { ...mockQRIS, ...newQRIS };
      mockActivityLogs.unshift({
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID'),
        user: "Ibu Titin Sofia",
        activity: "Memperbarui kode QRIS toko Dapur Laziz",
        type: 'settings'
      });
      return { status: 'success' };
    }
  }
};

export const TransactionService = {
  createTransaction: async (transactionData) => {
    const payload = {
      ...transactionData,
      created_by: transactionData.created_by ?? getCurrentUserId(),
    };
    try {
      const response = await apiClient.post('/transactions', payload);
      return response.data;
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal menyimpan transaksi');
      }
      const newTrx = {
        id: `TRX-${String(mockTransactions.length + 1).padStart(3, '0')}`,
        date: new Date().toLocaleString('id-ID'),
        items: transactionData.items.map(i => `${i.name} x${i.qty}`).join(', '),
        total: transactionData.total_bayar,
        category: 'Makanan',
        method: transactionData.metode_bayar,
        status: 'Selesai',
        cashier: 'Abdullah Zakiy'
      };
      const purchasedQty = {};
      (transactionData.items || []).forEach((item) => {
        purchasedQty[item.id] = (purchasedQty[item.id] || 0) + Number(item.qty || 0);
      });
      mockMenus = mockMenus.map((menu) => {
        const qty = purchasedQty[menu.id] || 0;
        return qty ? { ...menu, stock: Math.max(0, Number(menu.stock || 0) - qty) } : menu;
      });
      persistList(MENU_STORAGE_KEY, mockMenus);
      mockTransactions.unshift(newTrx);
      persistList(TRANSACTION_STORAGE_KEY, mockTransactions);
      mockActivityLogs.unshift({
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID'),
        user: "Abdullah Zakiy",
        activity: `Transaksi POS baru ${newTrx.id} senilai Rp ${newTrx.total.toLocaleString('id-ID')} (${newTrx.method})`,
        type: 'pos'
      });
      return {
        status: 'success',
        transaction_id: newTrx.id,
        kembalian: transactionData.uang_diterima - transactionData.total_bayar
      };
    }
  },
  getTransactions: async () => {
    try {
      const response = await apiClient.get('/transactions');
      if (Array.isArray(response.data)) {
        mockTransactions = response.data.map(normalizeTransaction);
        persistList(TRANSACTION_STORAGE_KEY, mockTransactions);
      }
      return Array.isArray(response.data) ? [...mockTransactions] : response.data;
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal memuat transaksi');
      }
      const stored = parseStoredList(TRANSACTION_STORAGE_KEY);
      if (Array.isArray(stored) && stored.length) mockTransactions = stored.map(normalizeTransaction);
      return [...mockTransactions];
    }
  }
};

export const ExpenseService = {
  createExpense: async (expenseData) => {
    const payload = {
      ...expenseData,
      created_by: expenseData.created_by ?? getCurrentUserId(),
    };
    try {
      const response = await apiClient.post('/expenses', payload);
      return response.data;
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal menyimpan pengeluaran');
      }
      const newExp = normalizeExpense({
        id: `EXP-${String(mockExpenses.length + 1).padStart(2, '0')}`,
        date: expenseData.tanggal,
        title: expenseData.keterangan,
        amount: expenseData.nominal,
        category: expenseData.kategori,
        jumlah: expenseData.jumlah,
        satuan: expenseData.satuan,
        created_by: payload.created_by,
      });
      mockExpenses.unshift(newExp);
      persistList(EXPENSE_STORAGE_KEY, mockExpenses);
      mockActivityLogs.unshift({
        id: Date.now(),
        timestamp: new Date().toLocaleString('id-ID'),
        user: "Abdullah Zakiy",
        activity: `Mencatat pengeluaran: ${newExp.title} (Rp ${newExp.amount.toLocaleString('id-ID')})`,
        type: 'expense'
      });
      return { status: 'success', expense_id: newExp.id };
    }
  },
  updateExpense: async (id, expenseData) => {
    const payload = {
      ...expenseData,
      created_by: expenseData.created_by ?? getCurrentUserId(),
    };
    try {
      const response = await apiClient.put(`/expenses/${encodeURIComponent(id)}`, payload);
      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal memperbarui pengeluaran');
    }
  },
  deleteExpense: async (id) => {
    try {
      const response = await apiClient.delete(`/expenses/${encodeURIComponent(id)}`);
      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menghapus pengeluaran');
    }
  },
  getExpenses: async () => {
    try {
      const response = await apiClient.get('/expenses');
      if (Array.isArray(response.data)) {
        mockExpenses = response.data.map(normalizeExpense);
        persistList(EXPENSE_STORAGE_KEY, mockExpenses);
      }
      return Array.isArray(response.data) ? [...mockExpenses] : response.data;
    } catch (err) {
      if (err.response) {
        throw new Error(err.response.data?.message || err.message || 'Gagal memuat pengeluaran');
      }
      const stored = parseStoredList(EXPENSE_STORAGE_KEY);
      if (Array.isArray(stored) && stored.length) mockExpenses = stored.map(normalizeExpense);
      return [...mockExpenses];
    }
  }
};

export const ReportService = {
  getSummary: async (type = 'hari', startDate = null, endDate = null) => {
    try {
      const response = await apiClient.get('/reports/summary', { params: { type, start_date: startDate, end_date: endDate } });
      return response.data;
    } catch {
      const totalOmzet = mockTransactions.reduce((acc, t) => acc + t.total, 0);
      const totalBiaya = mockExpenses.reduce((acc, e) => acc + e.amount, 0);
      const estimasiLaba = totalOmzet - totalBiaya;
      return {
        type,
        total_omzet: totalOmzet,
        total_biaya: totalBiaya,
        estimasi_laba: estimasiLaba,
        total_transaksi: mockTransactions.length,
        tunai_total: mockTransactions.filter(t => t.method === 'Cash' || t.method === 'TUNAI').reduce((acc, t) => acc + t.total, 0),
        qris_total: mockTransactions.filter(t => t.method === 'QRIS').reduce((acc, t) => acc + t.total, 0)
      };
    }
  }
};

export const RecommendationService = {
  getBundling: async (period = 30, bundleSize = 4, strategy = 'best_seller', hppRatio = 0.6) => {
    try {
      const response = await apiClient.get('/recommendations/bundling', {
        params: { period, bundle_size: bundleSize, strategy, hpp_ratio: hppRatio },
      });
      return response.data;
    } catch {
      try {
        const directAiUrl = import.meta.env.VITE_AI_SERVICE_URL;
        if (!directAiUrl) {
          throw new Error('VITE_AI_SERVICE_URL not configured');
        }
        const directRes = await axios.get(`${directAiUrl}/bundling`, {
          params: { period, bundle_size: bundleSize, strategy, hpp_ratio: hppRatio },
          timeout: 5000,
        });
        if (Array.isArray(directRes.data?.recommendations) && directRes.data.recommendations.length > 0) {
          return {
            ai_status: 'ok',
            source: 'ai-service-direct',
            period,
            bundle_size: bundleSize,
            strategy,
            hpp_ratio: hppRatio,
            recommendations: directRes.data.recommendations,
          };
        }
      } catch {
        // Fallback to static client recommendations below if AI service is also offline
      }
      return {
        ai_status: 'fallback',
        source: 'client-fallback',
        fallback_reason: 'BACKEND_UNREACHABLE',
        period,
        bundle_size: bundleSize,
        recommendations: [
          {
            id: 1,
            title: "Paket 1: Ayam Krispi Hemat + Nasi + Sambel Bawang + Es Teh",
            reason: "Ayam Krispi sering dipesan bersama Es Teh, Nasi dan Sambel Bawang, Keempat menu ini menjadi menu terlaris dalam sebulan terakhir",
            price: 26000,
            badge: "Paling Disarankan",
            isTop: true
          },
          {
            id: 2,
            title: "Paket 2: Ayam Celup Pedas + Nasi + Es Teh Manis",
            reason: "Menu Ayam Celup memiliki kecocokan tinggi dibeli bersama minuman dingin manis sebagai peredam rasa pedas khas Dapur Laziz",
            price: 27000,
            badge: "Kombinasi 3 Menu",
            isTop: false
          },
          {
            id: 3,
            title: "Paket 3: Nasi Cokot Geprek + Es Jeruk Peras",
            reason: "Nasi Cokot merupakan menu praktis favorit pelanggan jam makan siang, sering dibeli berpasangan dengan Es Jeruk segar",
            price: 19000,
            badge: "Paket Cepat Praktis",
            isTop: false
          }
        ]
      };
    }
  },
  applyBundle: async (bundle) => {
    const payload = {
      nama_menu: String(bundle?.title ?? bundle?.nama_menu ?? ''),
      harga: Number(bundle?.price ?? 0),
      deskripsi: bundle?.reason ? String(bundle.reason) : null,
      items: Array.isArray(bundle?.items) ? bundle.items : [],
      stok: Number(bundle?.stock ?? 50),
    };

    try {
      const response = await apiClient.post('/bundling/apply', payload);
      return response.data;
    } catch (err) {
      if (err.response) {
        const error = new Error(err.response.data?.message || 'Gagal menerapkan paket bundling');
        error.response = err.response;
        throw error;
      }
      throw new Error(err.message || 'Gagal menerapkan paket bundling');
    }
  }
};

const formatRpValue = (num) => `Rp ${Number(num || 0).toLocaleString('id-ID')}`;

const toLocalDateKey = (value) => {
  if (!value) return '';
  const raw = String(value).trim();
  const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const DAPUR_LADZIZ_LOCAL_KEYWORDS = [
  'dapur', 'ladziz', 'laziz', 'omzet', 'omset', 'ringkasan', 'laba', 'untung',
  'rugi', 'penjualan', 'transaksi', 'stok', 'stock', 'menipis', 'habis',
  'laris', 'terlaris', 'favorit', 'menu', 'harga', 'ayam', 'sambal', 'nasi',
  'es teh', 'minuman', 'paket', 'pengeluaran', 'biaya', 'bundling', 'kasir',
  'qris', 'tunai', 'rekap', 'riwayat', 'kedai', 'aplikasi', 'fitur',
];

const LOCAL_GREETING_REGEX = /^(halo+|hai+|hi+|selamat\s+(pagi|siang|sore|malam)|ass?alam|permisi|terima\s+kasih|makasih|thanks|oke|ok|siap)[!.,?\s]*$/i;

const buildLocalChatReply = (message) => {
  const trimmed = String(message || '').trim();
  const text = trimmed.toLowerCase();

  if (LOCAL_GREETING_REGEX.test(trimmed)) {
    return 'Halo! Saya Si Ladziz, asisten Dapur Ladziz. Kamu bisa tanya ringkasan omzet hari ini, cek stok menipis, pengeluaran, atau menu paling laris.';
  }

  const menus = (parseStoredList(MENU_STORAGE_KEY) || mockMenus).map(normalizeMenu);
  const transactions = (parseStoredList(TRANSACTION_STORAGE_KEY) || mockTransactions).map(normalizeTransaction);
  const expenses = (parseStoredList(EXPENSE_STORAGE_KEY) || mockExpenses).map(normalizeExpense);
  const today = toLocalDateKey(new Date());
  const todayTransactions = transactions.filter((t) => toLocalDateKey(t.date) === today);
  const todayExpenses = expenses.filter((e) => toLocalDateKey(e.date) === today);
  const omzet = todayTransactions.reduce((sum, t) => sum + Number(t.total || 0), 0);
  const biaya = todayExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const laba = omzet - biaya;

  if (text.includes('omzet') || text.includes('omset') || text.includes('ringkasan') || text.includes('laba') || text.includes('pengeluaran') || text.includes('biaya')) {
    if (transactions.length === 0) {
      return 'Hari ini belum ada transaksi yang tercatat. Coba buat transaksi dulu di Kasir (POS), nanti Si Ladziz bisa merangkum omzetnya ya.';
    }
    const scope = todayTransactions.length > 0 ? 'hari ini' : 'tercatat';
    const scopedOmzet = todayTransactions.length > 0 ? omzet : transactions.reduce((sum, t) => sum + Number(t.total || 0), 0);
    const scopedCount = todayTransactions.length > 0 ? todayTransactions.length : transactions.length;
    const scopedBiaya = todayTransactions.length > 0 ? biaya : expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const scopedLaba = scopedOmzet - scopedBiaya;
    return `Ringkasan ${scope}: omzet ${formatRpValue(scopedOmzet)} dari ${scopedCount} transaksi, total pengeluaran ${formatRpValue(scopedBiaya)}, estimasi laba bersih ${formatRpValue(scopedLaba)}.`;
  }

  if (text.includes('stok') || text.includes('menipis') || text.includes('habis')) {
    const lowStock = menus
      .filter((m) => m.active !== false && Number(m.stock || 0) <= 10)
      .sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0))
      .slice(0, 5);
    if (lowStock.length === 0) {
      return 'Stok aman. Belum ada menu aktif dengan stok menipis (<= 10).';
    }
    const list = lowStock.map((m) => `${m.name} (sisa ${m.stock})`).join(', ');
    return `Menu yang perlu diperhatikan: ${list}. Sebaiknya segera restock agar penjualan tidak terganggu.`;
  }

  if (text.includes('laris') || text.includes('terlaris') || text.includes('favorit')) {
    const soldMap = {};
    transactions.forEach((t) => {
      const items = Array.isArray(t.items) ? t.items : [];
      items.forEach((item) => {
        const name = item.name || item.nama_item || 'Menu';
        const qty = Number(item.qty ?? item.jumlah ?? 0);
        soldMap[name] = (soldMap[name] || 0) + qty;
      });
    });
    const ranked = Object.entries(soldMap).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (ranked.length === 0) {
      const fallback = [...menus].sort((a, b) => Number(b.sold || 0) - Number(a.sold || 0)).slice(0, 3);
      if (fallback.length === 0) return 'Belum ada data menu terlaris. Tambahkan transaksi dulu ya.';
      return `Menu paling laris saat ini: ${fallback.map((m, i) => `${i + 1}. ${m.name}`).join(', ')}.`;
    }
    return `Menu paling laris: ${ranked.map(([name, qty], i) => `${i + 1}. ${name} (${qty} terjual)`).join(', ')}. Pertahankan stok menu ini agar omzet tetap maksimal.`;
  }

  if (text.includes('menu') || text.includes('harga')) {
    const activeList = menus.filter((m) => m.active !== false).slice(0, 5);
    if (activeList.length === 0) return 'Belum ada daftar menu aktif yang tersimpan.';
    return `Menu Dapur Ladziz: ${activeList.map((m) => `${m.name} (${formatRpValue(m.price)})`).join(', ')}.`;
  }

  const isRelated = DAPUR_LADZIZ_LOCAL_KEYWORDS.some((kw) => text.includes(kw));
  if (!isRelated) {
    return 'Maaf, Si Ladziz hanya melayani pertanyaan seputar Dapur Ladziz (seperti menu, harga, stok, omzet, pengeluaran, transaksi kasir, atau bundling). Silakan tanyakan topik Dapur Ladziz ya!';
  }

  return 'Si Ladziz siap membantu seputar Dapur Ladziz. Kamu bisa tanya ringkasan omzet hari ini, cek stok menipis, daftar menu, atau menu paling laris.';
};

export const AiService = {
  askChatbot: async (message, history = []) => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token || token === 'mock_jwt_token_dia_stevan_a26') {
      return { reply: buildLocalChatReply(message), source: 'local-fallback' };
    }

    try {
      const response = await apiClient.post(
        '/ai/chat',
        { message, history },
        { timeout: 35000 }
      );
      const reply = response.data?.reply ?? response.data?.message ?? response.data?.answer;
      if (typeof reply === 'string' && reply.trim()) {
        return {
          reply: reply.trim(),
          source: response.data?.source || 'gemini',
          model: response.data?.model || null,
          primary_model: response.data?.primary_model || null,
          model_substituted: Boolean(response.data?.model_substituted),
          fallback_reason: response.data?.fallback_reason || null,
          ai_health: response.data?.ai_health || null,
        };
      }
      return { reply: buildLocalChatReply(message), source: 'local-fallback' };
    } catch (err) {
      if (err.response && err.response.status !== 404 && err.response.status !== 401) {
        const serverReply = err.response.data?.reply ?? err.response.data?.message;
        if (typeof serverReply === 'string' && serverReply.trim()) {
          return { reply: serverReply.trim(), source: 'api-error' };
        }
      }
      return { reply: buildLocalChatReply(message), source: 'local-fallback' };
    }
  },
  getStatus: async () => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token || token === 'mock_jwt_token_dia_stevan_a26') {
      return null;
    }
    try {
      const response = await apiClient.get('/ai/status');
      return response.data?.ai_health || null;
    } catch {
      return null;
    }
  },
  testConnection: async () => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token || token === 'mock_jwt_token_dia_stevan_a26') {
      throw new Error('Login terhubung database diperlukan untuk menguji koneksi Gemini.');
    }
    const response = await apiClient.post('/ai/test', {}, { timeout: 35000 });
    return response.data?.ai_health || null;
  },
  getSettings: async () => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token || token === 'mock_jwt_token_dia_stevan_a26') {
      return null;
    }
    try {
      const response = await apiClient.get('/ai/settings');
      return {
        settings: response.data?.settings || null,
        ai_health: response.data?.ai_health || null,
      };
    } catch {
      return null;
    }
  },
  saveSettings: async (payload) => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token || token === 'mock_jwt_token_dia_stevan_a26') {
      throw new Error('Login terhubung database diperlukan untuk menyimpan pengaturan API.');
    }
    try {
      const response = await apiClient.put('/ai/settings', payload, { timeout: 35000 });
      return {
        settings: response.data?.settings || null,
        ai_health: response.data?.ai_health || null,
        message: response.data?.message || 'Pengaturan API Gemini berhasil disimpan.',
      };
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal menyimpan pengaturan API.');
    }
  },
  resetSettings: async () => {
    const token = localStorage.getItem('dapur_laziz_token');
    if (!token || token === 'mock_jwt_token_dia_stevan_a26') {
      throw new Error('Login terhubung database diperlukan untuk mereset pengaturan API.');
    }
    try {
      const response = await apiClient.delete('/ai/settings', { timeout: 35000 });
      return {
        settings: response.data?.settings || null,
        ai_health: response.data?.ai_health || null,
        message: response.data?.message || 'Pengaturan API dikembalikan ke default .env.',
      };
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message || 'Gagal mereset pengaturan API.');
    }
  }
};

export default apiClient;