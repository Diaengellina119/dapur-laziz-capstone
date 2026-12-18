import pool from '../config/db.js';

/**
 * Mencatat aktivitas pengguna ke tabel activity_logs.
 * Tidak akan menggagalkan request utama jika pencatatan log error.
 */
export const logActivity = async ({ userId = null, userName = 'System', activity, type = 'system' }) => {
  if (!activity) return;
  try {
    await pool.query(
      `INSERT INTO activity_logs (user_id, user_name, activity, type)
       VALUES ($1, $2, $3, $4)`,
      [userId || null, String(userName || 'System'), String(activity), String(type || 'system').toLowerCase()]
    );
  } catch (err) {
    console.warn('[activity_logs] gagal mencatat log:', err.message);
  }
};
