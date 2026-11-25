import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, tanggal::text AS date, kategori AS category, keterangan AS title, nominal::int AS amount
      FROM expenses
      ORDER BY tanggal DESC, id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { tanggal, kategori, keterangan, nominal } = req.body;
  if (!tanggal || !kategori || !keterangan || Number(nominal) <= 0) {
    return res.status(400).json({ status: 'error', message: 'Data pengeluaran tidak lengkap atau nominal <= 0' });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO expenses (tanggal, kategori, keterangan, nominal)
      VALUES ($1, $2, $3, $4)
      RETURNING id
      `,
      [tanggal, kategori, keterangan, Number(nominal)]
    );
    res.status(201).json({ status: 'success', expense_id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;