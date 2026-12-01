import express from 'express';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!String(file.mimetype || '').startsWith('image/')) {
      return cb(new Error('File harus berupa gambar'));
    }
    return cb(null, true);
  },
});

const EMPLOYEE_COLUMNS = 'id, employee_code, username, nama, role, photo_url, is_active';

const mapEmployee = (row) => {
  if (!row) return row;
  const isActive = row.is_active !== false;
  return {
    id: row.id,
    employee_code: row.employee_code ?? null,
    employeeCode: row.employee_code ?? null,
    username: row.username,
    nama: row.nama,
    name: row.nama,
    role: row.role,
    photo_url: row.photo_url ?? null,
    avatar: row.photo_url || '/assets/images/user-avatar.png',
    is_active: isActive,
    status: isActive ? 'Aktif' : 'Nonaktif',
    lastLogin: '-',
  };
};

const nextEmployeeCode = async (client) => {
  const result = await client.query("SELECT employee_code FROM users WHERE employee_code LIKE 'KRY-%'");
  const max = result.rows.reduce((acc, row) => {
    const match = String(row.employee_code || '').match(/\d+/);
    return Math.max(acc, match ? Number(match[0]) : 0);
  }, 0);
  return `KRY-${String(max + 1).padStart(3, '0')}`;
};

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`SELECT ${EMPLOYEE_COLUMNS} FROM users ORDER BY id ASC`);
    res.json(result.rows.map(mapEmployee));
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/', async (req, res) => {
  const body = req.body || {};
  const name = String(body.name ?? body.nama ?? '').trim();
  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');
  const role = String(body.role ?? 'Karyawan').trim() || 'Karyawan';

  if (!name) return res.status(400).json({ status: 'error', message: 'Nama lengkap wajib diisi' });
  if (!username) return res.status(400).json({ status: 'error', message: 'Username wajib diisi' });
  if (!password) return res.status(400).json({ status: 'error', message: 'Kata sandi wajib diisi' });
  if (password.length < 6) return res.status(400).json({ status: 'error', message: 'Kata sandi minimal 6 karakter' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM users WHERE username = $1', [username]);
    if (existing.rows.length) {
      await client.query('ROLLBACK');
      return res.status(409).json({ status: 'error', message: 'Username sudah digunakan' });
    }

    const requestedCode = String(body.employee_code ?? body.employeeCode ?? '').trim();
    const employeeCode = requestedCode || await nextEmployeeCode(client);
    const codeCheck = await client.query('SELECT id FROM users WHERE employee_code = $1', [employeeCode]);
    if (codeCheck.rows.length) {
      await client.query('ROLLBACK');
      return res.status(409).json({ status: 'error', message: 'Kode karyawan sudah digunakan' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await client.query(
      `INSERT INTO users (username, password_hash, nama, role, employee_code, is_active)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING ${EMPLOYEE_COLUMNS}`,
      [username, passwordHash, name, role, employeeCode]
    );

    await client.query('COMMIT');
    return res.status(201).json(mapEmployee(result.rows[0]));
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ status: 'error', message: 'Username sudah digunakan' });
    }
    return res.status(500).json({ status: 'error', message: err.message });
  } finally {
    client.release();
  }
});

router.post('/:code/photo', upload.single('image'), async (req, res) => {
  try {
    const code = req.params.code;
    const found = await pool.query('SELECT id FROM users WHERE employee_code = $1', [code]);
    if (!found.rows.length) {
      return res.status(404).json({ status: 'error', message: 'Karyawan tidak ditemukan' });
    }
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Foto karyawan wajib diisi' });
    }

    const photoUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    const result = await pool.query(
      `UPDATE users SET photo_url = $1 WHERE employee_code = $2 RETURNING ${EMPLOYEE_COLUMNS}`,
      [photoUrl, code]
    );
    return res.json(mapEmployee(result.rows[0]));
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
});

router.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ status: 'error', message: err.message });
  }
  return next();
});

export default router;
