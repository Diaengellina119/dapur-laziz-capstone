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
  { menu_code: 'M013', name: 'Nasi Cokot Ayam Suwir', category: 'Nasi Cokot', price: 6000, ukuran: 'Tidak berlaku', stock: 20 },
];

const MENU_CODES = MASTER_MENUS.map((menu) => menu.menu_code);

async function seedMenuMaster() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const menu of MASTER_MENUS) {
      await client.query(
        `INSERT INTO menus (menu_code, nama_menu, kategori, harga, stok, is_active, ukuran)
         VALUES ($1, $2, $3, $4, $5, TRUE, $6)
         ON CONFLICT (menu_code) DO UPDATE SET
           nama_menu = EXCLUDED.nama_menu,
           kategori = EXCLUDED.kategori,
           harga = EXCLUDED.harga,
           ukuran = EXCLUDED.ukuran,
           is_active = TRUE`,
        [menu.menu_code, menu.name, menu.category, menu.price, menu.stock, menu.ukuran]
      );
    }

    const removed = await client.query('DELETE FROM menus WHERE menu_code IS NULL OR menu_code <> ALL($1::text[])', [MENU_CODES]);
    const total = await client.query('SELECT COUNT(*)::int AS total FROM menus');

    await client.query('COMMIT');
    console.log(`Sinkronisasi Master_Menu selesai: ${total.rows[0].total} menu aktif, ${removed.rowCount} menu lama dihapus.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error saat sinkronisasi Master_Menu:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedMenuMaster();
