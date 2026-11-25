import axios from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

// Attach JWT token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('dapur_laziz_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Mock Initial Data (for offline frontend preview or dev fallback)
let mockMenus = [
  { id: 1, name: "Ayam Krispi Hemat", category: "Makanan", price: 20000, stock: 5, sold: 100, image: "/assets/images/ayam-krispi.png" },
  { id: 2, name: "Ayam Celup Pedas", category: "Makanan", price: 22000, stock: 7, sold: 85, image: "/assets/images/ayam-krispi.png" },
  { id: 3, name: "Ayam Krispi Sedang", category: "Makanan", price: 24000, stock: 11, sold: 65, image: "/assets/images/menu-card.png" },
  { id: 4, name: "Ayam Krispi Jumbo", category: "Makanan", price: 28000, stock: 13, sold: 50, image: "/assets/images/menu-card.png" },
  { id: 5, name: "Nasi Cokot Geprek", category: "Makanan", price: 15000, stock: 9, sold: 72, image: "/assets/images/menu-card.png" },
  { id: 6, name: "Es Teh Manis", category: "Minuman", price: 4000, stock: 45, sold: 130, image: "/assets/images/menu-card.png" },
  { id: 7, name: "Es Jeruk Peras", category: "Minuman", price: 6000, stock: 30, sold: 80, image: "/assets/images/menu-card.png" },
  { id: 8, name: "Paket 1: Hemat Komplit", category: "Paket", price: 26000, stock: 25, sold: 95, image: "/assets/images/ayam-krispi.png" },
];

let mockTransactions = [
  { id: "TRX-001", date: "24/11/2026 13:20", items: "Ayam Krispi Hemat x2, Es Teh x2", total: 48000, category: "Makanan", method: "Cash", status: "Selesai" },
  { id: "TRX-002", date: "24/11/2026 12:45", items: "Ayam Celup Pedas x1, Nasi Cokot x1", total: 37000, category: "Makanan", method: "QRIS", status: "Selesai" },
  { id: "TRX-003", date: "24/11/2026 12:10", items: "Paket 1: Hemat Komplit x1", total: 26000, category: "Paket", method: "Cash", status: "Selesai" },
  { id: "TRX-004", date: "24/11/2026 11:35", items: "Ayam Krispi Sedang x2", total: 48000, category: "Makanan", method: "QRIS", status: "Selesai" },
  { id: "TRX-005", date: "24/11/2026 10:50", items: "Es Jeruk Peras x3", total: 18000, category: "Minuman", method: "Cash", status: "Selesai" },
];

let mockExpenses = [
  { id: "EXP-01", date: "24/11/2026", title: "Ayam Broiler 5 kg", amount: 125000, category: "Bahan Baku / Kulakan" },
  { id: "EXP-02", date: "24/11/2026", title: "Minyak Goreng 2 Liter", amount: 30000, category: "Bahan Baku / Kulakan" },
  { id: "EXP-03", date: "23/11/2026", title: "Box Kemasan & Plastik", amount: 45000, category: "Kemasan (Box / Plastik / Cup)" },
  { id: "EXP-04", date: "22/11/2026", title: "Refill Gas LPG 3kg", amount: 22000, category: "Operasional (Gas / Listrik / Air)" },
];

export const AuthService = {
  login: async (username, password) => {
    try {
      const response = await apiClient.post('/auth/login', { username, password });
      return response.data;
    } catch {
      // Mock Fallback
      if (username === 'zakiy' && password === 'dapurlaziz123') {
        const token = 'mock_jwt_token_dia_stevan_a26';
        localStorage.setItem('dapur_laziz_token', token);
        return {
          status: 'success',
          token,
          user_profile: { name: 'Abdullah Zakiy', role: 'Karyawan', kedai: 'Dapur Laziz' }
        };
      }
      throw new Error('Username atau kata sandi tidak valid.');
    }
  },
  logout: () => {
    localStorage.removeItem('dapur_laziz_token');
  }
};

export const MenuService = {
  getMenus: async () => {
    try {
      const response = await apiClient.get('/menus');
      return response.data;
    } catch {
      return mockMenus;
    }
  }
};

export const TransactionService = {
  createTransaction: async (transactionData) => {
    try {
      const response = await apiClient.post('/transactions', transactionData);
      return response.data;
    } catch {
      // Rumus Baku Perhitungan
      const newTrx = {
        id: `TRX-${String(mockTransactions.length + 1).padStart(3, '0')}`,
        date: new Date().toLocaleString('id-ID'),
        items: transactionData.items.map(i => `${i.name} x${i.qty}`).join(', '),
        total: transactionData.total_bayar,
        category: 'Makanan',
        method: transactionData.metode_bayar,
        status: 'Selesai'
      };
      mockTransactions.unshift(newTrx);
      return {
        status: 'success',
        transaction_id: newTrx.id,
        kembalian: transactionData.uang_diterima - transactionData.total_bayar
      };
    }
  },
  getTransactions: async () => {
    return mockTransactions;
  }
};

export const ExpenseService = {
  createExpense: async (expenseData) => {
    try {
      const response = await apiClient.post('/expenses', expenseData);
      return response.data;
    } catch {
      const newExp = {
        id: `EXP-${String(mockExpenses.length + 1).padStart(2, '0')}`,
        date: expenseData.tanggal,
        title: expenseData.keterangan,
        amount: expenseData.nominal,
        category: expenseData.kategori
      };
      mockExpenses.unshift(newExp);
      return { status: 'success', expense_id: newExp.id };
    }
  },
  getExpenses: async () => {
    return mockExpenses;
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
      const estimasiLaba = totalOmzet - totalBiaya; // Rumus: Estimasi Laba = Total Omzet - Total Biaya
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
  getBundling: async (period = 30) => {
    try {
      const response = await apiClient.get('/recommendations/bundling', { params: { period } });
      return response.data;
    } catch {
      return {
        ai_status: 'success',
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
  }
};

export default apiClient;
