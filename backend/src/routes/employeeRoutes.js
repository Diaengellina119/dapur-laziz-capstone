import express from 'express';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { logActivity } from '../utils/activityLogger.js';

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

const EMPLOYEE_COLUMNS = 'id, employee_code, username, nama, role, photo_url, is_active, last_login_at';

const EMPLOYEE_ROLES = [
  'Karyawan / Kasir',
  'Staff Dapur',
  'Admin Sistem',
  'Karyawan',
  'Admin',
  'Kasir',
];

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
    last_login_at: row.last_login_at ?? null,
    lastLogin: row.last_login_at ?? '-',
  };
};

const getRolePrefix = (role = '') => {
  const normalized = String(role).trim().toLowerCase();
  if (normalized.includes('admin')) return 'ADM';
  if (normalized.includes('dapur')) return 'STF';
  return 'KRY';
};

const nextEmployeeCode = async (client, role = 'Karyawan') => {
  const prefix = getRolePrefix(role);
  const result = await client.query(
    'SELECT employee_code FROM users WHERE employee_code LIKE $1',
    [`${prefix}-%`]
  );
  const max = result.rows.reduce((acc, row) => {
    const match = String(row.employee_code || '').match(/(\d+)$/);
    return Math.max(acc, match ? Number(match[0]) : 0);
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
};

const parseActive = (body) => {
  if (body?.is_active === true || body?.is_active === false) return body.is_active;
  if (body?.is_active !== undefined && body?.is_active !== null) {
    const normalized = String(body.is_active).trim().toLowerCase();
    if (normalized === 'true' || normalized === '1' || normalized === 'aktif') return true;
    if (normalized === 'false' || normalized === '0' || normalized === 'nonaktif') return false;
  }
  if (body?.status !== undefined && body?.status !== null) {
    const normalized = String(body.status).trim().toLowerCase();
    if (normalized === 'aktif' || normalized === 'active') return true;
    if (normalized === 'nonaktif' || normalized === 'inactive') return false;
  }
  return null;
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
    const employeeCode = requestedCode || await nextEmployeeCode(client, role);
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
    const saved = mapEmployee(result.rows[0]);
    await logActivity({
      userId: req.user?.id ?? null,
      userName: req.user?.username ?? 'Admin',
      activity: `Menambahkan karyawan baru: ${saved.name} (${saved.username})`,
      type: 'employee',
    });
    return res.status(201).json(saved);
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

const updateEmployee = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID karyawan tidak valid' });
  }

  const body = req.body || {};
  const name = String(body.name ?? body.nama ?? body.nama_lengkap ?? '').trim();
  const username = String(body.username ?? '').trim();
  const role = String(body.role ?? '').trim();
  const password = body.password === undefined || body.password === null ? '' : String(body.password);

  if (!name) return res.status(400).json({ status: 'error', message: 'Nama lengkap wajib diisi' });
  if (!username) return res.status(400).json({ status: 'error', message: 'Username wajib diisi' });
  if (username.length > 50) return res.status(400).json({ status: 'error', message: 'Username maksimal 50 karakter' });
  if (role && !EMPLOYEE_ROLES.includes(role)) {
    return res.status(400).json({ status: 'error', message: `Peran akses harus salah satu dari: ${EMPLOYEE_ROLES.join(', ')}` });
  }
  if (password && password.length < 6) {
    return res.status(400).json({ status: 'error', message: 'Kata sandi minimal 6 karakter' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const found = await client.query('SELECT id, is_active FROM users WHERE id = $1', [id]);
    if (!found.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ status: 'error', message: 'Karyawan tidak ditemukan' });
    }

    const duplicate = await client.query('SELECT id FROM users WHERE username = $1 AND id <> $2', [username, id]);
    if (duplicate.rows.length) {
      await client.query('ROLLBACK');
      return res.status(409).json({ status: 'error', message: 'Username sudah digunakan' });
    }

    const parsedActive = parseActive(body);
    const finalActive = parsedActive === null ? found.rows[0].is_active : parsedActive;

    const values = [name, username];
    const assignments = ['nama = $1', 'username = $2'];

    if (role) {
      values.push(role);
      assignments.push(`role = $${values.length}`);
    }

    values.push(finalActive);
    assignments.push(`is_active = $${values.length}`);

    if (password) {
      const passwordHash = await bcrypt.hash(password, 10);
      values.push(passwordHash);
      assignments.push(`password_hash = $${values.length}`);
    }

    values.push(id);
    const result = await client.query(
      `UPDATE users SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${EMPLOYEE_COLUMNS}`,
      values
    );

    await client.query('COMMIT');
    const saved = mapEmployee(result.rows[0]);
    await logActivity({
      userId: req.user?.id ?? null,
      userName: req.user?.username ?? 'Admin',
      activity: `Memperbarui akun karyawan: ${saved.name} (${saved.username})`,
      type: 'employee',
    });
    return res.json(saved);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ status: 'error', message: 'Username sudah digunakan' });
    }
    return res.status(500).json({ status: 'error', message: err.message });
  } finally {
    client.release();
  }
};

router.put('/:id', updateEmployee);
router.patch('/:id', updateEmployee);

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
    const saved = mapEmployee(result.rows[0]);
    await logActivity({
      userId: req.user?.id ?? null,
      userName: req.user?.username ?? 'Admin',
      activity: `Memperbarui foto profil karyawan: ${saved.name}`,
      type: 'employee',
    });
    return res.json(saved);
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
