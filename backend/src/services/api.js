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

let mockMenus = [
  { id: 1, name: "Ayam Krispi Hemat", category: "Makanan", price: 20000, stock: 5, sold: 100, active: true, image: "/assets/images/ayam-krispi.png" },
  { id: 2, name: "Ayam Celup Pedas", category: "Makanan", price: 22000, stock: 7, sold: 85, active: true, image: "/assets/images/ayam-krispi.png" },
  { id: 3, name: "Ayam Krispi Sedang", category: "Makanan", price: 24000, stock: 11, sold: 65, active: true, image: "/assets/images/menu-card.png" },
  { id: 4, name: "Ayam Krispi Jumbo", category: "Makanan", price: 28000, stock: 13, sold: 50, active: true, image: "/assets/images/menu-card.png" },
  { id: 5, name: "Nasi Cokot Geprek", category: "Makanan", price: 15000, stock: 9, sold: 72, active: true, image: "/assets/images/menu-card.png" },
  { id: 6, name: "Es Teh Manis", category: "Minuman", price: 4000, stock: 45, sold: 130, active: true, image: "/assets/images/menu-card.png" },
  { id: 7, name: "Es Jeruk Peras", category: "Minuman", price: 6000, stock: 30, sold: 80, active: true, image: "/assets/images/menu-card.png" },
  { id: 8, name: "Paket 1: Hemat Komplit", category: "Paket", price: 26000, stock: 25, sold: 95, active: true, image: "/assets/images/ayam-krispi.png" },
];

let mockTransactions = [
  { id: "TRX-001", date: "24/11/2026 13:20", items: "Ayam Krispi Hemat x2, Es Teh x2", total: 48000, category: "Makanan", method: "Cash", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-002", date: "24/11/2026 12:45", items: "Ayam Celup Pedas x1, Nasi Cokot x1", total: 37000, category: "Makanan", method: "QRIS", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-003", date: "24/11/2026 12:10", items: "Paket 1: Hemat Komplit x1", total: 26000, category: "Paket", method: "Cash", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-004", date: "24/11/2026 11:35", items: "Ayam Krispi Sedang x2", total: 48000, category: "Makanan", method: "QRIS", status: "Selesai", cashier: "Abdullah Zakiy" },
  { id: "TRX-005", date: "24/11/2026 10:50", items: "Es Jeruk Peras x3", total: 18000, category: "Minuman", method: "Cash", status: "Selesai", cashier: "Abdullah Zakiy" },
];

let mockExpenses = [
  { id: 'EXP-01', date: '2026-11-24', title: 'Ayam Broiler 5 kg', amount: 125000, category: 'Bahan Baku / Kulakan' },
  { id: 'EXP-02', date: '2026-11-24', title: 'Minyak Goreng 2 Liter', amount: 30000, category: 'Bahan Baku / Kulakan' },
];

let mockEmployees = [
  { id: 1, username: "zakiy", name: "Abdullah Zakiy", role: "Karyawan / Kasir", status: "Aktif", lastLogin: "25/11/2026 09:30" },
  { id: 2, username: "titin", name: "Ibu Titin Sofia", role: "Owner / Pemilik", status: "Aktif", lastLogin: "25/11/2026 08:15" },
  { id: 3, username: "enjel", name: "Dia Engellina", role: "Admin Sistem", status: "Aktif", lastLogin: "25/11/2026 09:45" },
];

let mockActivityLogs = [
  { id: 1, timestamp: "25/11/2026 09:45", user: "Dia Engellina", activity: "Memperbarui preferensi tampilan & katalog menu", type: "system" },
  { id: 2, timestamp: "25/11/2026 09:30", user: "Abdullah Zakiy", activity: "Login sesi kasir shift pagi", type: "auth" },
  { id: 3, timestamp: "24/11/2026 13:20", user: "Abdullah Zakiy", activity: "Menyelesaikan transaksi POS TRX-001 (Rp 48.000