import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { logActivity } from '../utils/activityLogger.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ status: 'error', message: 'Username atau kata sandi salah' });
    }

    const loginUpdate = await pool.query(
      'UPDATE users SET last_login_at = NOW() WHERE id = $1 RETURNING last_login_at',
      [user.id]
    );
    const lastLoginAt = loginUpdate.rows[0]?.last_login_at ?? null;

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    await logActivity({
      userId: user.id,
      userName: user.nama,
      activity: `Login ke sistem kasir (${user.username})`,
      type: 'auth',
    });

    res.json({
      status: 'success',
      token,
      user_profile: {
        id: user.id,
        username: user.username,
        name: user.nama,
        role: user.role,
        last_login_at: lastLoginAt,
      },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

export default router;
