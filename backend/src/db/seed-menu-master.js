import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const MASTER_MENUS = [
  { menu_code: 'M001', name: 'Ayam Krispy Hemat', category: 'Ayam', price: 7000, ukuran: 'Kecil', stock: 20 },
  { menu_code: 'M002', name: 'Ayam Krispy Sedang', category: 'Ayam', price: 8000, ukuran: 'Sedang', stock: 20 },
  { menu_code: 'M003', name: 'Ayam Krispy Jumbo', category: 'Ayam', price: 9000, ukuran: 'Besar', stock: 20 },
  { menu_code: 'M004', name: 'Paket 1 (Ayam Krispy Hemat + Nasi + Sambal + Lalapan)', category: 'Paket', price: 11000, ukuran: 'Kecil', stock: 20 },
  { menu_code: 'M005', name: 'Paket 2 (Ayam Krispy Sedang + Nasi + Sambal + Lalapan)', category: 'Paket', price: 12000, ukuran: 'Sedang', stock: 20 },
  { menu_code: 'M006', name: 'Paket 3 (Ayam Krispy Jumbo + Nasi + Sambal + Lalapan)', category: 'Paket', price: 13000, ukuran: 'Besar', stock: 20 },
  { menu_code: 'M007', name: 'Ayam Celup Hemat', category: 'Ayam', price: 11000, ukuran: 'Kecil', stock: 20 },
  { menu_code: 'M008', name: 'Ayam Celup Sedang', category: 'Ayam', price: 12000, ukuran: 'Sedang', stock: 20 },
  { menu_code: 'M009', name: 'Ayam Celup Jumbo', category: 'Ayam', price: 13000, ukuran: 'Besar', stock: 20 },
  { menu_code: 'M010', name: 'Add on Sambal Merah', category: 'Add-on', price: 1000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M011', name: 'Add on Sambal Hijau', category: 'Add-on', price: 1000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M012', name: 'Add on Nasi', category: 'Add-on', price: 3000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M013', name: 'Nasi Cokot Ayam Suwir', category: 'Nasi Cokot', price: 6000, ukuran: 'Tidak berlaku', stock: 20 }
];

const isDirectRun = () => {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
};

export async function seedMenus() {
  const existing = await pool.query('SELECT LOWER(nama_menu) AS nama FROM menus');
  const existingNames = new Set(existing.rows.map((row) => row.nama));
  const missing = MASTER_MENUS.filter((menu) => !existingNames.has(menu.name.toLowerCase()));
  let inserted = 0;

  for (const menu of missing) {
    const result = await pool.query(
      `INSERT INTO menus (menu_code, nama_menu, kategori, harga, stok, is_active, ukuran)
       VALUES ($1, $2, $3, $4, $5, TRUE, $6)
       ON CONFLICT (menu_code) DO NOTHING
       RETURNING id`,
      [menu.menu_code, menu.name, menu.category, menu.price, menu.stock, menu.ukuran]
    );
    inserted += result.rowCount;
  }

  console.log(`[seed] menus: ${inserted} menu master baru ditambahkan, ${MASTER_MENUS.length - inserted} sudah tersedia (harga dan menu lain dipertahankan).`);
}

if (isDirectRun()) {
  seedMenus()
    .then(() => console.log('[seed] menus selesai.'))
    .catch((err) => {
      console.error('[seed] menus gagal:', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
