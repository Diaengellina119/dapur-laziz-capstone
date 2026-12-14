import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../config/db.js';

const ALLOWED_CATEGORIES = ['Bahan Baku', 'Bahan Pendukung', 'Kemasan', 'Operasional'];
const EXPECTED_ROWS = 71;
const EXPECTED_TOTAL = 3144890;

const currentDir = dirname(fileURLToPath(import.meta.url));
const csvPath = resolve(currentDir, '../../../data-science/dataset/referensi/pengeluaran_aktual.csv');

const isDirectRun = () => {
  if (!process.argv[1]) return false;
  return resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase();
};

const parseCsvLine = (line) => {
  const values = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current);
  return values.map((value) => value.trim());
};

const readExpenseRows = () => {
  const raw = readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const header = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = parseCsvLine(line);
    const record = {};
    header.forEach((key, index) => {
      record[key] = cells[index] ?? '';
    });
    return record;
  });
};

const toRoundedInt = (value) => Math.round(Number(String(value).replace(/[^0-9.-]/g, '')));

export async function seedExpenses() {
  const client = await pool.connect();
  let inTransaction = false;

  try {
    const existing = await client.query('SELECT COUNT(*)::int AS total FROM expenses');
    const existingTotal = existing.rows[0].total;
    if (existingTotal > 0) {
      console.log(`[seed] expenses dilewati: ${existingTotal} baris pengeluaran sudah tersedia.`);
      return;
    }

    const rows = readExpenseRows();
    await client.query('BEGIN');
    inTransaction = true;

    let inserted = 0;

    for (const row of rows) {
      const kategori = String(row.kategori_pengeluaran || '').trim();
      if (!ALLOWED_CATEGORIES.includes(kategori)) {
        throw new Error(`Kategori tidak dikenal pada ${row.expense_id}: ${kategori}`);
      }
      const nominal = toRoundedInt(row.total_pengeluaran_rp);
      if (!Number.isInteger(nominal) || nominal <= 0) {
        throw new Error(`Nominal tidak valid pada ${row.expense_id}: ${row.total_pengeluaran_rp}`);
      }
      const hargaSatuan = row.harga_satuan_rp ? toRoundedInt(row.harga_satuan_rp) : null;
      const jumlah = row.jumlah ? Number(row.jumlah) : null;

      await client.query(
        `INSERT INTO expenses (expense_code, tanggal, kategori, keterangan, nominal, jumlah, satuan, harga_satuan, source_reference)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          row.expense_id,
          row.tanggal,
          kategori,
          row.nama_pengeluaran,
          nominal,
          Number.isFinite(jumlah) ? jumlah : null,
          row.satuan ? row.satuan.slice(0, 30) : null,
          Number.isFinite(hargaSatuan) ? hargaSatuan : null,
          row.source_reference ? row.source_reference.slice(0, 100) : null
        ]
      );
      inserted += 1;
    }

    const check = await client.query('SELECT COUNT(*)::int AS total_rows, COALESCE(SUM(nominal), 0)::bigint AS total_nominal FROM expenses');
    const totalRows = check.rows[0].total_rows;
    const totalNominal = Number(check.rows[0].total_nominal);

    if (totalRows !== EXPECTED_ROWS || totalNominal !== EXPECTED_TOTAL) {
      throw new Error(`Verifikasi gagal: baris ${totalRows} (harus ${EXPECTED_ROWS}), nominal ${totalNominal} (harus ${EXPECTED_TOTAL})`);
    }

    await client.query('COMMIT');
    inTransaction = false;
    console.log(`[seed] expenses: ${inserted} baris pengeluaran DS ditambahkan (total nominal ${totalNominal}).`);
  } catch (err) {
    if (inTransaction) await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (isDirectRun()) {
  seedExpenses()
    .then(() => console.log('[seed] expenses selesai.'))
    .catch((err) => {
      console.error('[seed] expenses gagal:', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
