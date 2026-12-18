import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/activity-logs', async (req, res) => {
  try {
    const result = await pool.query(`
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
        WHERE NOT EXISTS (
          SELECT 1 FROM activity_logs al
          WHERE al.type = 'AUTH'
            AND al.target_user_id = u.id
            AND al.activity LIKE 'Mendaftarkan akun%'
        )

        UNION ALL

        SELECT
          al.created_at AS waktu,
          al.user_name AS pengguna,
          al.activity AS aktivitas,
          al.type AS tipe
        FROM activity_logs al
      ) AS aktivitas_gabungan
      ORDER BY waktu DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.get('/qris', (req, res) => res.json(null));

export default router;
