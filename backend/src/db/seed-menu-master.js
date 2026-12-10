import pool from '../config/db.js';

const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const MASTER_MENUS = [
  { menu_code: 'M001', name: 'Ayam Krispy Hemat (saja)', aliases: ['Ayam Krispi Hemat', 'Ayam Krispy Hemat'], category: 'Ayam', price: 7000, ukuran: 'Kecil', stock: 20 },
  { menu_code: 'M002', name: 'Ayam Krispy Sedang (saja)', aliases: ['Ayam Krispi Sedang', 'Ayam Krispy Sedang'], category: 'Ayam', price: 8000, ukuran: 'Sedang', stock: 20 },
  { menu_code: 'M003', name: 'Ayam Krispy Jumbo (saja)', aliases: ['Ayam Krispi Jumbo', 'Ayam Krispy Jumbo'], category: 'Ayam', price: 9000, ukuran: 'Besar', stock: 20 },
  { menu_code: 'M004', name: 'Paket 1 (Hemat + Nasi + Sambal + Lalapan)', aliases: ['Paket 1 Hemat', 'Paket 1'], category: 'Paket', price: 11000, ukuran: 'Kecil', stock: 20, description: 'Ayam Krispi Hemat+Nasi+Sambal+Lalapan' },
  { menu_code: 'M005', name: 'Paket 2 (Sedang + Nasi + Sambal + Lalapan)', aliases: ['Paket 2 Sedang', 'Paket 2'], category: 'Paket', price: 12000, ukuran: 'Sedang', stock: 20, description: 'Ayam Krispi Sedang+Nasi+Sambal+Lalapan' },
  { menu_code: 'M006', name: 'Paket 3 (Jumbo + Nasi + Sambal + Lalapan)', aliases: ['Paket 3 Jumbo', 'Paket 3'], category: 'Paket', price: 13000, ukuran: 'Besar', stock: 20, description: 'Ayam Krispi Jumbo+Nasi+Sambal+Lalapan' },
  { menu_code: 'M007', name: 'Ayam Celup Hemat', aliases: [], category: 'Ayam', price: 11000, ukuran: 'Kecil', stock: 20 },
  { menu_code: 'M008', name: 'Ayam Celup Sedang', aliases: [], category: 'Ayam', price: 12000, ukuran: 'Sedang', stock: 20 },
  { menu_code: 'M009', name: 'Ayam Celup Jumbo', aliases: [], category: 'Ayam', price: 13000, ukuran: 'Besar', stock: 20 },
  { menu_code: 'M010', name: 'Add on Sambal Bawang', aliases: ['Sambal Bawang', 'Add on Sambal Merah', 'Sambal Merah'], category: 'Add on', price: 1000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M011', name: 'Add on Sambal Hijau', aliases: ['Sambal Ijo', 'Sambal Hijau', 'Add on Sambal Ijo'], category: 'Add on', price: 1000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M012', name: 'Add on Nasi', aliases: ['Nasi'], category: 'Add on', price: 3000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M013', name: 'Nasi Cokot Ayam Suwir', aliases: [], category: 'Nasi Cokot', price: 6000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M014', name: 'Es Teh Manis', aliases: ['Es Teh'], category: 'Minuman', price: 3000, ukuran: 'Tidak berlaku', stock: 20 },
  { menu_code: 'M015', name: 'Sari Kedelai', aliases: [], category: 'Minuman', price: 5000, ukuran: 'Tidak berlaku', stock: 20 }
];

async function seedMenuMaster() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query('SELECT id, nama_menu, menu_code FROM menus ORDER BY id');
    const rows = existing.rows;
    let matched = 0;
    let inserted = 0;
    let untouched = 0;

    for (const master of MASTER_MENUS) {
      const byCode = rows.find((row) => row.menu_code === master.menu_code);
      if (byCode) {
        await client.query(
          'UPDATE menus SET ukuran = $1 WHERE id = $2 AND ukuran IS DISTINCT FROM $1',
          [master.ukuran, byCode.id]
        );
        untouched += 1;
        continue;
      }

      const candidates = new Set([normalize(master.name), ...master.aliases.map(normalize)]);
      const match = rows.find((row) => !row.menu_code && candidates.has(normalize(row.nama_menu)));

      if (match) {
        await client.query(
          'UPDATE menus SET menu_code = $1, ukuran = $2 WHERE id = $3',
          [master.menu_code, master.ukuran, match.id]
        );
        match.menu_code = master.menu_code;
        matched += 1;
        continue;
      }

      const created = await client.query(
        `INSERT INTO menus (nama_menu, kategori, harga, stok, is_active, deskripsi, menu_code, ukuran)
         VALUES ($1, $2, $3, $4, TRUE, $5, $6, $7)
         RETURNING id`,
        [master.name, master.category, master.price, master.stock, master.description ?? null, master.menu_code, master.ukuran]
      );
      rows.push({ id: created.rows[0].id, nama_menu: master.name, menu_code: master.menu_code });
      inserted += 1;
    }

    await client.query('COMMIT');
    console.log(`Pemetaan Master_Menu selesai: ${matched} dipetakan, ${inserted} disisipkan, ${untouched} sudah sesuai.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error saat memetakan Master_Menu:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedMenuMaster();
