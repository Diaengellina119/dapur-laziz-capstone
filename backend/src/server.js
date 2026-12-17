import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { runner } from 'node-pg-migrate';
import apiRoutes from './routes/index.js';
import pool from './config/db.js';
import { seedUsers } from './db/seed.js';
import { seedMenus } from './db/seed-menu-master.js';
import { seedExpenses } from './db/seed-expenses-ds.js';
import { seedTransactions } from './db/seed-transactions-ds.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.resolve(currentDir, '../migrations');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/v1', apiRoutes);

async function runMigrations() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL tidak ditemukan. Periksa file backend/.env.');
  }

  await runner({
    databaseUrl: process.env.DATABASE_URL,
    dir: MIGRATIONS_DIR,
    direction: 'up',
    migrationsTable: 'pgmigrations',
    checkOrder: true,
    verbose: false,
    log: (message) => console.log(`[DB] ${message}`)
  });
}

async function bootstrapDatabase() {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    throw new Error(
      `Koneksi PostgreSQL gagal: ${err.message}. Periksa DATABASE_URL di backend/.env dan pastikan layanan PostgreSQL berjalan.`
    );
  }

  await runMigrations();

  const steps = [
    { label: 'users', run: seedUsers },
    { label: 'menus', run: seedMenus },
    { label: 'expenses', run: seedExpenses },
    { label: 'transactions', run: seedTransactions }
  ];

  const failed = [];

  for (const step of steps) {
    try {
      await step.run();
    } catch (err) {
      failed.push(step.label);
      console.error(`[DB] Seed ${step.label} gagal: ${err.message}`);
    }
  }

  if (failed.length > 0) {
    console.log(`[DB] Migrasi selesai, seed baseline belum lengkap: ${failed.join(', ')}`);
    return;
  }

  console.log('[DB] Migrations and safe baseline seed verified');
}

const PORT = process.env.PORT || 3001;

if (!process.env.VERCEL) {
  bootstrapDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server Backend Dapur Laziz berjalan di http://localhost:${PORT}`);
      });
    })
    .catch(async (err) => {
      console.error(`[DB] Bootstrap database gagal: ${err.message}`);
      await pool.end();
      process.exit(1);
    });
}

export default app;
