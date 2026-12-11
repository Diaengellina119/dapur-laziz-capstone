import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const DATASET_PATH = process.env.DATASET_PATH
  ? path.resolve(process.env.DATASET_PATH)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../data-science/input/Dataset_Awal_Berlabel_Final_Fix.xlsx');

const OFFICIAL_MENUS = [
  { menu_code: 'M001', name: 'Ayam Krispy Hemat', category: 'Ayam', price: 7000, ukuran: 'Kecil' },
  { menu_code: 'M002', name: 'Ayam Krispy Sedang', category: 'Ayam', price: 8000, ukuran: 'Sedang' },
  { menu_code: 'M003', name: 'Ayam Krispy Jumbo', category: 'Ayam', price: 9000, ukuran: 'Besar' },
  { menu_code: 'M004', name: 'Paket 1 (Ayam Krispy Hemat + Nasi + Sambal + Lalapan)', category: 'Paket', price: 11000, ukuran: 'Kecil' },
  { menu_code: 'M005', name: 'Paket 2 (Ayam Krispy Sedang + Nasi + Sambal + Lalapan)', category: 'Paket', price: 12000, ukuran: 'Sedang' },
  { menu_code: 'M006', name: 'Paket 3 (Ayam Krispy Jumbo + Nasi + Sambal + Lalapan)', category: 'Paket', price: 13000, ukuran: 'Besar' },
  { menu_code: 'M007', name: 'Ayam Celup Hemat', category: 'Ayam', price: 11000, ukuran: 'Kecil' },
  { menu_code: 'M008', name: 'Ayam Celup Sedang', category: 'Ayam', price: 12000, ukuran: 'Sedang' },
  { menu_code: 'M009', name: 'Ayam Celup Jumbo', category: 'Ayam', price: 13000, ukuran: 'Besar' },
  { menu_code: 'M010', name: 'Add on Sambal Merah', category: 'Add-on', price: 1000, ukuran: 'Tidak berlaku' },
  { menu_code: 'M011', name: 'Add on Sambal Hijau', category: 'Add-on', price: 1000, ukuran: 'Tidak berlaku' },
  { menu_code: 'M012', name: 'Add on Nasi', category: 'Add-on', price: 3000, ukuran: 'Tidak berlaku' },
  { menu_code: 'M013', name: 'Nasi Cokot Ayam Suwir', category: 'Nasi Cokot', price: 6000, ukuran: 'Tidak berlaku' },
];

const MENU_CODES = OFFICIAL_MENUS.map((menu) => menu.menu_code);

const MENU_BY_PRICE = {
  1000: ['M010', 'M011'],
  3000: ['M012'],
  6000: ['M013'],
  7000: ['M001'],
  8000: ['M002'],
  9000: ['M003'],
  11000: ['M004', 'M007'],
  12000: ['M005', 'M008'],
  13000: ['M006', 'M009'],
};

const unescapeXml = (value) =>
  String(value)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

const readZipEntries = (buffer) => {
  let eocd = -1;
  for (let i = buffer.length - 22; i >= 0; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Berkas XLSX tidak valid');

  const totalEntries = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  const entries = {};

  for (let i = 0; i < totalEntries; i += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLength);
    entries[name] = { method, compressedSize, localOffset };
    offset += 46 + nameLength + extraLength + commentLength;
  }

  return entries;
};

const createWorkbookReader = (filePath) => {
  const buffer = fs.readFileSync(filePath);
  const entries = readZipEntries(buffer);

  const readEntry = (name) => {
    const entry = entries[name];
    if (!entry) return null;
    const nameLength = buffer.readUInt16LE(entry.localOffset + 26);
    const extraLength = buffer.readUInt16LE(entry.localOffset + 28);
    const start = entry.localOffset + 30 + nameLength + extraLength;
    const data = buffer.subarray(start, start + entry.compressedSize);
    return entry.method === 8 ? zlib.inflateRawSync(data) : data;
  };

  const sharedStrings = [];
  const sharedXml = readEntry('xl/sharedStrings.xml');
  if (sharedXml) {
    for (const match of sharedXml.toString('utf8').matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      const text = [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
        .map((part) => unescapeXml(part[1]))
        .join('');
      sharedStrings.push(text);
    }
  }

  const workbookXml = readEntry('xl/workbook.xml').toString('utf8');
  const relsXml = readEntry('xl/_rels/workbook.xml.rels').toString('utf8');
  const rels = {};
  for (const match of relsXml.matchAll(/<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"[^>]*\/>/g)) {
    rels[match[1]] = match[2];
  }

  const sheets = {};
  for (const match of workbookXml.matchAll(/<sheet[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"[^>]*\/>/g)) {
    sheets[unescapeXml(match[1])] = rels[match[2]];
  }

  const readSheetRows = (sheetName) => {
    const target = sheets[sheetName];
    if (!target) throw new Error(`Sheet ${sheetName} tidak ditemukan`);
    const normalizedTarget = target.startsWith('/') ? target.slice(1) : target;
    const xml = readEntry(`xl/${normalizedTarget}`).toString('utf8');
    const rows = [];

    for (const rowMatch of xml.matchAll(/<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells = {};
      for (const cellMatch of rowMatch[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = cellMatch[2];
        const inner = cellMatch[3] || '';
        let value = null;

        if (/\bt="s"/.test(attrs)) {
          const raw = inner.match(/<v>([\s\S]*?)<\/v>/);
          value = raw ? sharedStrings[Number(raw[1])] ?? null : null;
        } else if (/\bt="inlineStr"/.test(attrs)) {
          value = [...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
            .map((part) => unescapeXml(part[1]))
            .join('');
        } else {
          const raw = inner.match(/<v>([\s\S]*?)<\/v>/);
          value = raw ? unescapeXml(raw[1]) : null;
        }

        cells[cellMatch[1]] = value;
      }
      rows.push({ row: Number(rowMatch[1]), cells });
    }

    return rows;
  };

  const readSheetObjects = (sheetName) => {
    const rows = readSheetRows(sheetName);
    if (rows.length === 0) return [];
    const header = {};
    for (const [col, value] of Object.entries(rows[0].cells)) {
      header[col] = String(value ?? '').trim();
    }
    return rows.slice(1).map((row) => {
      const record = {};
      for (const [col, value] of Object.entries(row.cells)) {
        const key = header[col];
        if (key) record[key] = value;
      }
      return record;
    });
  };

  return { readSheetObjects };
};

const toNumber = (value) => {
  const parsed = Number(String(value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
};

const stableHash = (text) => {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
};

const resolveMenuCode = (price, seedText) => {
  const candidates = MENU_BY_PRICE[Math.round(price)];
  if (!candidates || candidates.length === 0) {
    throw new Error(`Harga satuan ${price} tidak memiliki pemetaan menu`);
  }
  return candidates[stableHash(seedText) % candidates.length];
};

const parseTransactionDate = (transactionId) => {
  const match = String(transactionId).match(/^TRN-LADZ-(\d{4})(\d{2})(\d{2})-(\d+)$/);
  if (!match) throw new Error(`Kode transaksi tidak valid: ${transactionId}`);
  return { year: match[1], month: match[2], day: match[3], sequence: Number(match[4]) };
};

const buildTimestamp = (transactionId) => {
  const { year, month, day } = parseTransactionDate(transactionId);
  const hash = stableHash(transactionId);
  const minutes = 10 * 60 + (hash % (11 * 60));
  const seconds = hash % 60;
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  const second = String(seconds).padStart(2, '0');
  return `${year}-${month}-${day}T${hour}:${minute}:${second}+07:00`;
};

const roundCash = (total) => Math.ceil(total / 5000) * 5000;

const seedTransactions = async () => {
  const reader = createWorkbookReader(DATASET_PATH);
  const detailRows = reader.readSheetObjects('Transaksi_Detail_Analitik').filter((row) => row.transaction_id);

  const grouped = new Map();
  for (const row of detailRows) {
    const transactionId = String(row.transaction_id).trim();
    if (!grouped.has(transactionId)) grouped.set(transactionId, []);
    grouped.get(transactionId).push(row);
  }

  const transactionIds = [...grouped.keys()].sort();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query('DELETE FROM transaction_items');
    await client.query('DELETE FROM transactions');

    for (const menu of OFFICIAL_MENUS) {
      await client.query(
        `INSERT INTO menus (menu_code, nama_menu, kategori, harga, stok, is_active, ukuran)
         VALUES ($1, $2, $3, $4, 20, TRUE, $5)
         ON CONFLICT (menu_code) DO UPDATE SET
           nama_menu = EXCLUDED.nama_menu,
           kategori = EXCLUDED.kategori,
           harga = EXCLUDED.harga,
           ukuran = EXCLUDED.ukuran,
           is_active = TRUE`,
        [menu.menu_code, menu.name, menu.category, menu.price, menu.ukuran]
      );
    }

    await client.query('DELETE FROM menus WHERE menu_code IS NULL OR menu_code <> ALL($1::text[])', [MENU_CODES]);

    const menuResult = await client.query('SELECT id, menu_code, nama_menu, harga FROM menus WHERE menu_code = ANY($1::text[])', [MENU_CODES]);
    const menuById = new Map();
    const menuByCode = new Map();
    for (const row of menuResult.rows) {
      menuByCode.set(row.menu_code, { id: row.id, name: row.nama_menu, price: Number(row.harga) });
      menuById.set(String(row.id), row);
    }

    if (menuByCode.size !== OFFICIAL_MENUS.length) {
      throw new Error(`Sinkronisasi menu gagal: ${menuByCode.size} dari ${OFFICIAL_MENUS.length} menu tersedia`);
    }

    let transactionCount = 0;
    let itemCount = 0;
    let totalOmzet = 0;

    for (const [index, transactionId] of transactionIds.entries()) {
      const rows = grouped.get(transactionId);
      const timestamp = buildTimestamp(transactionId);
      const method = index % 4 === 3 ? 'QRIS' : 'TUNAI';

      const normalizedItems = rows.map((row, lineIndex) => {
        const quantity = Math.max(1, Math.round(toNumber(row.quantity)));
        const unitPrice = Math.round(toNumber(row.harga_satuan_rp));
        const subtotal = Math.round(toNumber(row.omzet_hitung_rp)) || quantity * unitPrice;
        const menuCode = resolveMenuCode(unitPrice, `${transactionId}-${lineIndex}`);
        const menu = menuByCode.get(menuCode);
        return {
          menuId: menu.id,
          name: menu.name,
          quantity,
          unitPrice,
          subtotal,
        };
      });

      const subtotal = normalizedItems.reduce((acc, item) => acc + item.subtotal, 0);
      const received = method === 'TUNAI' ? Math.max(roundCash(subtotal), subtotal) : subtotal;
      const change = received - subtotal;

      const inserted = await client.query(
        `INSERT INTO transactions
           (kode_transaksi, tanggal, subtotal, diskon, total_bayar, metode_bayar, uang_diterima, kembalian, created_by, created_at)
         VALUES ($1, $2::timestamptz, $3, 0, $3, $4, $5, $6, NULL, $2::timestamptz)
         RETURNING id`,
        [transactionId, timestamp, subtotal, method, received, change]
      );

      const transactionDbId = inserted.rows[0].id;

      for (const item of normalizedItems) {
        await client.query(
          `INSERT INTO transaction_items (transaction_id, menu_id, nama_item, jumlah, harga_satuan, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [transactionDbId, item.menuId, item.name, item.quantity, item.unitPrice, item.subtotal]
        );
        itemCount += 1;
      }

      transactionCount += 1;
      totalOmzet += subtotal;
    }

    if (transactionCount !== 257) {
      throw new Error(`Jumlah transaksi ${transactionCount}, seharusnya 257`);
    }
    if (itemCount !== 540) {
      throw new Error(`Jumlah detail item ${itemCount}, seharusnya 540`);
    }
    if (totalOmzet !== 5490000) {
      throw new Error(`Total omzet ${totalOmzet}, seharusnya 5490000`);
    }

    const verification = await client.query(
      `SELECT
         (SELECT COUNT(*)::int FROM transactions) AS total_transaksi,
         (SELECT COALESCE(SUM(total_bayar), 0)::bigint FROM transactions) AS total_omzet,
         (SELECT COUNT(*)::int FROM transaction_items) AS total_item,
         (SELECT COUNT(*)::int FROM transactions WHERE metode_bayar = 'TUNAI') AS total_tunai,
         (SELECT COUNT(*)::int FROM transactions WHERE metode_bayar = 'QRIS') AS total_qris`
    );

    await client.query('COMMIT');
    console.log(
      `Seed transaksi selesai: ${verification.rows[0].total_transaksi} transaksi, ` +
      `${verification.rows[0].total_item} item, omzet Rp ${verification.rows[0].total_omzet}, ` +
      `Tunai ${verification.rows[0].total_tunai}, QRIS ${verification.rows[0].total_qris}.`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed transaksi gagal:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

seedTransactions();
