import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/summary', async (req, res) => {
  const { type = 'hari', start_date, end_date } = req.query;
  let txCondition = `DATE(tanggal) = CURRENT_DATE`;
  let expCondition = `tanggal = CURRENT_DATE`;
  const params = [];

  if (type === 'minggu') {
    txCondition = `DATE(tanggal) >= CURRENT_DATE - INTERVAL '6 days'`;
    expCondition = `tanggal >= CURRENT_DATE - INTERVAL '6 days'`;
  } else if (type === 'bulan') {
    txCondition = `DATE_TRUNC('month', tanggal) = DATE_TRUNC('month', CURRENT_DATE)`;
    expCondition = `DATE_TRUNC('month', tanggal) = DATE_TRUNC('month', CURRENT_DATE)`;
  } else if (type === 'tahun') {
    txCondition = `DATE_TRUNC('year', tanggal) = DATE_TRUNC('year', CURRENT_DATE)`;
    expCondition = `DATE_TRUNC('year', tanggal) = DATE_TRUNC('year', CURRENT_DATE)`;
  } else if (type === 'custom' && start_date && end_date) {
    txCondition = `DATE(tanggal) BETWEEN $1 AND $2`;
    expCondition = `tanggal BETWEEN $1 AND $2`;
    params.push(start_date, end_date);
  }

  try {
    const txRes = await pool.query(
      `
      SELECT
        COALESCE(SUM(total_bayar), 0)::int AS total_omzet,
        COUNT(*)::int AS total_transaksi,
        COALESCE(SUM(CASE WHEN metode_bayar = 'TUNAI' THEN total_bayar ELSE 0 END), 0)::int AS tunai_total,
        COALESCE(SUM(CASE WHEN metode_bayar = 'QRIS' THEN total_bayar ELSE 0 END), 0)::int AS qris_total
      FROM transactions
      WHERE ${txCondition}
      `,
      params
    );

    const expRes = await pool.query(
      `SELECT COALESCE(SUM(nominal), 0)::int AS total_biaya FROM expenses WHERE ${expCondition}`,
      params
    );

    const { total_omzet, total_transaksi, tunai_total, qris_total } = txRes.rows[0];
    const { total_biaya } = expRes.rows[0];

    res.json({
      total_omzet,
      total_biaya,
      estimasi_laba: total_omzet - total_biaya,
      total_transaksi,
      tunai_total,
      qris_total,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;