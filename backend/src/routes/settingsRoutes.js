import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/activity-logs', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, waktu, pengguna, aktivitas, tipe
      FROM (
        SELECT
          ('LOG-' || l.id::text) AS id,
          l.created_at AS waktu,
          COALESCE(u.nama, l.user_name, 'System') AS pengguna,
          l.activity AS aktivitas,
          UPPER(COALESCE(l.type, 'system')) AS tipe
        FROM activity_logs l
        LEFT JOIN users u ON u.id = l.user_id

        UNION ALL

        SELECT
          ('TRX-' || t.id::text) AS id,
          COALESCE(t.created_at, t.tanggal) AS waktu,
          COALESCE(u.nama, 'Kasir') AS pengguna,
          'Menyelesaikan transaksi POS ' || COALESCE(t.kode_transaksi, t.id::text) || ' (Rp ' || t.total_bayar || ')' AS aktivitas,
          'POS' AS tipe
        FROM transactions t
        LEFT JOIN users u ON u.id = t.created_by

        UNION ALL

        SELECT
          ('EXP-' || e.id::text) AS id,
          COALESCE(e.created_at, e.tanggal::timestamptz) AS waktu,
          COALESCE(u.nama, 'Kasir') AS pengguna,
          'Mencatat pengeluaran ' || e.keterangan || ' (Rp ' || e.nominal || ')' AS aktivitas,
          'EXPENSE' AS tipe
        FROM expenses e
        LEFT JOIN users u ON u.id = e.created_by

        UNION ALL

        SELECT
          ('USR-' || u.id::text) AS id,
          u.created_at AS waktu,
          u.nama AS pengguna,
          'Mendaftarkan akun ' || u.nama || ' (' || u.role || ')' AS aktivitas,
          'AUTH' AS tipe
        FROM users u
      ) AS aktivitas_gabungan
      ORDER BY waktu DESC
      LIMIT 200
    `);
    res.json(result.rows);
  } catch (err) {
    // Fallback jika tabel activity_logs belum sempat dimigrasi
    if (err.code === '42P01') {
      try {
        const fallback = await pool.query(`
          SELECT waktu, pengguna, aktivitas, tipe
          FROM (
            SELECT
              COALESCE(t.created_at, t.tanggal) AS waktu,
              COALESCE(u.nama, 'Kasir') AS pengguna,
              'Menyelesaikan transaksi POS ' || COALESCE(t.kode_transaksi, t.id::text) || ' (Rp ' || t.total_bayar || ')' AS aktivitas,
              'POS' AS tipe
            FROM transactions t
            LEFT JOIN users u ON u.id = t.created_by

            UNION ALL

            SELECT
              COALESCE(e.created_at, e.tanggal::timestamptz) AS waktu,
              COALESCE(u.nama, 'Kasir') AS pengguna,
              'Mencatat pengeluaran ' || e.keterangan || ' (Rp ' || e.nominal || ')' AS aktivitas,
              'EXPENSE' AS tipe
            FROM expenses e
            LEFT JOIN users u ON u.id = e.created_by

            UNION ALL

            SELECT
              u.created_at AS waktu,
              u.nama AS pengguna,
              'Mendaftarkan akun ' || u.nama || ' (' || u.role || ')' AS aktivitas,
              'AUTH' AS tipe
            FROM users u
          ) AS aktivitas_gabungan
          ORDER BY waktu DESC
          LIMIT 200
        `);
        return res.json(fallback.rows);
      } catch (fallbackErr) {
        return res.status(500).json({ status: 'error', message: fallbackErr.message });
      }
    }
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.get('/qris', (req, res) => res.json(null));

export default router;
