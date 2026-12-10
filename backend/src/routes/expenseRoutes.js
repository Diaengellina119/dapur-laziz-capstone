import express from 'express';
import pool from '../config/db.js';
import { resolveCreatedBy } from '../services/createdBy.js';

const router = express.Router();

const EXPENSE_CATEGORIES = ['Bahan Baku', 'Bahan Pendukung', 'Kemasan', 'Operasional'];

const hasOwn = (source, key) => Object.prototype.hasOwnProperty.call(source, key);

const optionalNumber = (value) => {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const optionalText = (value) => {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text ? text.slice(0, 30) : null;
};

const validateExpense = (body) => {
  const tanggal = String(body?.tanggal ?? '').trim();
  const kategori = String(body?.kategori ?? '').trim();
  const keterangan = String(body?.keterangan ?? '').trim();
  const nominal = Number(body?.nominal);

  if (!tanggal) return 'Tanggal pengeluaran tidak boleh kosong';
  if (!kategori) return 'Kategori pengeluaran tidak boleh kosong';
  if (!EXPENSE_CATEGORIES.includes(kategori)) {
    return `Kategori pengeluaran harus salah satu dari: ${EXPENSE_CATEGORIES.join(', ')}`;
  }
  if (!keterangan) return 'Nama pengeluaran tidak boleh kosong';
  if (!Number.isFinite(nominal) || nominal <= 0) return 'Nominal pengeluaran harus lebih dari 0';

  const jumlah = optionalNumber(body?.jumlah);
  if (body?.jumlah !== undefined && body?.jumlah !== null && String(body.jumlah).trim() !== '' && (jumlah === null || jumlah < 0)) {
    return 'Jumlah tidak valid';
  }

  const hargaSatuan = optionalNumber(body?.harga_satuan);
  if (body?.harga_satuan !== undefined && body?.harga_satuan !== null && String(body.harga_satuan).trim() !== '') {
    if (hargaSatuan === null || hargaSatuan < 0 || !Number.isInteger(hargaSatuan)) {
      return 'Harga satuan tidak valid';
    }
  }

  if (body?.satuan !== undefined && body?.satuan !== null && String(body.satuan).trim().length > 30) {
    return 'Satuan maksimal 30 karakter';
  }

  return null;
};

const expenseSelect = `
  SELECT
    e.id,
    e.expense_code,
    e.tanggal::text AS date,
    e.kategori AS category,
    e.keterangan AS title,
    e.nominal::int AS amount,
    e.jumlah::float8 AS jumlah,
    e.satuan,
    e.harga_satuan::int AS harga_satuan,
    e.source_reference,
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
      INSERT INTO expenses (tanggal, kategori, keterangan, nominal, jumlah, satuan, harga_satuan, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
      `,
      [
        String(body.tanggal).trim(),
        String(body.kategori).trim(),
        String(body.keterangan).trim(),
        Number(body.nominal),
        optionalNumber(body.jumlah),
        optionalText(body.satuan),
        optionalNumber(body.harga_satuan),
        createdBy
      ]
    );
    res.status(201).json({ status: 'success', expense_id: result.rows[0].id, created_by: createdBy });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

const updateExpense = async (req, res) => {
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

    const values = [];
    const updates = [];
    const setField = (column, value) => {
      values.push(value);
      updates.push(`${column} = $${values.length}`);
    };

    setField('tanggal', String(body.tanggal).trim());
    setField('kategori', String(body.kategori).trim());
    setField('keterangan', String(body.keterangan).trim());
    setField('nominal', Number(body.nominal));
    if (hasOwn(body, 'jumlah')) setField('jumlah', optionalNumber(body.jumlah));
    if (hasOwn(body, 'satuan')) setField('satuan', optionalText(body.satuan));
    if (hasOwn(body, 'harga_satuan')) setField('harga_satuan', optionalNumber(body.harga_satuan));
    if (createdBy) setField('created_by', createdBy);

    values.push(id);
    await pool.query(`UPDATE expenses SET ${updates.join(', ')} WHERE id = $${values.length}`, values);

    const result = await pool.query(`${expenseSelect} WHERE e.id = $1`, [id]);
    res.json({ status: 'success', expense: result.rows[0] });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

router.put('/:id', updateExpense);
router.patch('/:id', updateExpense);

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
