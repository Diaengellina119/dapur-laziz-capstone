import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const DEFAULT_PASSWORD = 'dapurlaziz123';

const DEFAULT_USERS = [
  { username: 'zakiy', nama: 'Abdulloh Zakiy', role: 'Karyawan' },
  { username: 'TitinSofia123', nama: 'Titin Sofia', role: 'Admin Sistem' },
  { username: 'Diaengellina', nama: 'Dia Engellina Putri', role: 'Admin Sistem' }
];

const isDirectRun = () => {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
};

export async function seedUsers() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  let inserted = 0;

  for (const user of DEFAULT_USERS) {
    const result = await pool.query(
      `INSERT INTO users (username, password_hash, nama, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (username) DO NOTHING
       RETURNING id`,
      [user.username, passwordHash, user.nama, user.role]
    );
    inserted += result.rowCount;
  }

  console.log(`[seed] users: ${inserted} akun baru ditambahkan, ${DEFAULT_USERS.length - inserted} akun existing dipertahankan.`);
}

if (isDirectRun()) {
  seedUsers()
    .then(() => console.log('[seed] users selesai.'))
    .catch((err) => {
      console.error('[seed] users gagal:', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
