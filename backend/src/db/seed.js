import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const passwordHash = await bcrypt.hash('dapurlaziz123', 10);
    const userRes = await client.query(
      `
      INSERT INTO users (username, password_hash, nama, role)
      VALUES ('zakiy', $1, 'Abdulloh Zakiy', 'Karyawan')
      ON CONFLICT (username) DO UPDATE SET nama = EXCLUDED.nama
      RETURNING id
      `,
      [passwordHash]
    );
    const userId = userRes.rows[0].id;

    const menuCount = await client.query('SELECT COUNT(*)::int AS count FROM menus');
    if (menuCount.rows[0].count === 0) {
      await client.query(`
        INSERT INTO menus (nama_menu, kategori, harga, stok, image_url)
        VALUES
          ('Ayam Geprek Original', 'Makanan', 15000, 30, '/assets/ayam-geprek.png'),
          ('Ayam Geprek Keju', 'Makanan', 18000, 25, '/assets/ayam-keju.png'),
          ('Ayam Celup Dapur Laziz', 'Makanan', 14000, 25, '/assets/ayam-celup.png'),
          ('Es Teh Manis', 'Minuman', 5000, 50, '/assets/es-teh.png'),
          ('Paket Hemat Geprek + Es Teh', 'Paket', 18000, 20, '/assets/paket.png')
      `);
    }

    const expCount = await client.query('SELECT COUNT(*)::int AS count FROM expenses');
    if (expCount.rows[0].count === 0) {
      await client.query(
        `
        INSERT INTO expenses (tanggal, kategori, keterangan, nominal, created_by)
        VALUES
          (CURRENT_DATE, 'Bahan Baku / Kulakan', 'Ayam Broiler 5kg & Cabai', 125000, $1),
          (CURRENT_DATE, 'Kemasan (Box / Plastik / Cup)', 'Box Nasi & Cup Es Teh', 35000, $1)
        `,
        [userId]
      );
    }

    await client.query('COMMIT');
    console.log('Seed data Dapur Laziz berhasil dijalankan.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error saat seed:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();