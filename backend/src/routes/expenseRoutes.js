import express from 'express';
import pool from '../config/db.js';
import { resolveCreatedBy } from '../services/createdBy.js';

const router = express.Router();

const validateExpense = (body) => {
  const tanggal = String(body?.tanggal ?? '').trim();
  const kategori = String(body?.kategori ?? '').trim();
  const keterangan = String(body?.keterangan ?? '').trim();
  const nominal = Number(body?.nominal);

  if (!tanggal) return 'Tanggal pengeluaran tidak boleh kosong';
  if (!kategori) return 'Kategori pengeluaran tidak boleh kosong';
  if (!keterangan) return 'Nama pengeluaran tidak boleh kosong';
  if (!Number.isFinite(nominal) || nominal <= 0) return 'Nominal pengeluaran harus lebih dari 0';

  return null;
};

const expenseSelect = `
  SELECT
    e.id,
    e.tanggal::text AS date,
    e.kategori AS category,
    e.keterangan AS title,
    e.nominal::int AS amount,
    e.created_by,
    u.nama AS cashier
  FROM expenses e
  LEFT JOIN users u ON u.id = e.created_by
`;

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`${expenseSelect} ORDER BY e.tanggal DESC, e.id DESC`);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/', async (req, res) => {
  const body = req.body || {};
  const error = validateExpense(body);
  if (error) return res.status(400).json({ status: 'error', message: error });

  const createdBy = resolveCreatedBy(req);
  try {
    if (createdBy) {
      const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [createdBy]);
      if (userCheck.rows.length === 0) {
        return res.status(400).json({ status: 'error', message: 'Pengguna pembuat pengeluaran tidak ditemukan' });
      }
    }

    const result = await pool.query(
      `
      INSERT INTO expenses (tanggal, kategori, keterangan, nominal, created_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
      `,
      [body.tanggal.trim(), body.kategori.trim(), body.keterangan.trim(), Number(body.nominal), createdBy]
    );
    res.status(201).json({ status: 'success', expense_id: result.rows[0].id, created_by: createdBy });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID pengeluaran tidak valid' });
  }

  const body = req.body || {};
  const error = validateExpense(body);
  if (error) return res.status(400).json({ status: 'error', message: error });

  const createdBy = resolveCreatedBy(req);
  try {
    const existing = await pool.query('SELECT id FROM expenses WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Pengeluaran tidak ditemukan' });
    }

    if (createdBy) {
      const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [createdBy]);
      if (userCheck.rows.length === 0) {
        return res.status(400).json({ status: 'error', message: 'Pengguna pembuat pengeluaran tidak ditemukan' });
      }
    }

    await pool.query(
      `
      UPDATE expenses
      SET tanggal = $1, kategori = $2, keterangan = $3, nominal = $4,
          created_by = COALESCE($5, created_by)
      WHERE id = $6
      `,
      [body.tanggal.trim(), body.kategori.trim(), body.keterangan.trim(), Number(body.nominal), createdBy, id]
    );

    const result = await pool.query(`${expenseSelect} WHERE e.id = $1`, [id]);
    res.json({ status: 'success', expense: result.rows[0] });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID pengeluaran tidak valid' });
  }

  try {
    const result = await pool.query('DELETE FROM expenses WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Pengeluaran tidak ditemukan' });
    }
    res.json({ status: 'success', expense_id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;
