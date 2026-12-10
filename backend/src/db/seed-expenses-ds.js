import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from '../config/db.js';

const ALLOWED_CATEGORIES = ['Bahan Baku', 'Bahan Pendukung', 'Kemasan', 'Operasional'];
const EXPECTED_ROWS = 71;
const EXPECTED_TOTAL = 3144890;

const currentDir = dirname(fileURLToPath(import.meta.url));
const csvPath = resolve(currentDir, '../../../data-science/dataset/referensi/pengeluaran_aktual.csv');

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

async function seedExpenses() {
  const rows = readExpenseRows();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const removed = await client.query('DELETE FROM expenses WHERE expense_code IS NULL');
    let upserted = 0;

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
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (expense_code) DO UPDATE SET
           tanggal = EXCLUDED.tanggal,
           kategori = EXCLUDED.kategori,
           keterangan = EXCLUDED.keterangan,
           nominal = EXCLUDED.nominal,
           jumlah = EXCLUDED.jumlah,
           satuan = EXCLUDED.satuan,
           harga_satuan = EXCLUDED.harga_satuan,
           source_reference = EXCLUDED.source_reference`,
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
      upserted += 1;
    }

    const check = await client.query('SELECT COUNT(*)::int AS total_rows, COALESCE(SUM(nominal), 0)::bigint AS total_nominal FROM expenses');
    const totalRows = check.rows[0].total_rows;
    const totalNominal = Number(check.rows[0].total_nominal);

    if (totalRows !== EXPECTED_ROWS || totalNominal !== EXPECTED_TOTAL) {
      throw new Error(`Verifikasi gagal: baris ${totalRows} (harus ${EXPECTED_ROWS}), nominal ${totalNominal} (harus ${EXPECTED_TOTAL})`);
    }

    await client.query('COMMIT');
    console.log(`Seeding pengeluaran DS selesai: ${upserted} baris diproses, ${removed.rowCount} baris lama tanpa expense_code dihapus.`);
    console.log(`Verifikasi OK: ${totalRows} baris, total nominal ${totalNominal}.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error saat seeding pengeluaran DS:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedExpenses();
