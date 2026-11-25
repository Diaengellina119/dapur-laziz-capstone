import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.id,
        m.nama_menu AS name,
        m.kategori AS category,
        m.harga::int AS price,
        m.stok AS stock,
        m.image_url AS image,
        COALESCE(SUM(ti.jumlah), 0)::int AS sold
      FROM menus m
      LEFT JOIN transaction_items ti ON ti.menu_id = m.id
      WHERE m.is_active = TRUE
      GROUP BY m.id
      ORDER BY m.id ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;