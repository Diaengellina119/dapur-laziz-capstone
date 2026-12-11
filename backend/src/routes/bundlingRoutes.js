import express from 'express';
import pool from '../config/db.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

const MENU_COLUMNS = 'id, menu_code, nama_menu, kategori, harga::int AS harga, ukuran, stok, image_url, is_active, deskripsi, is_ai_generated, bundling_items';

const mapMenu = (row) => ({
  id: row.id,
  menu_code: row.menu_code ?? null,
  name: row.nama_menu,
  category: row.kategori,
  price: Number(row.harga ?? 0),
  ukuran: row.ukuran ?? 'Tidak berlaku',
  stock: Number(row.stok ?? 0),
  image: row.image_url ?? null,
  active: row.is_active ?? true,
  description: row.deskripsi ?? null,
  is_ai_generated: row.is_ai_generated === true,
  bundling_items: Array.isArray(row.bundling_items) ? row.bundling_items : (row.bundling_items ?? []),
});

const toBundleItem = (row) => ({
  id: row.id,
  nama_menu: row.nama_menu,
  harga: Number(row.harga ?? 0),
  image_url: row.image_url || null,
});

router.post('/apply', verifyToken, async (req, res) => {
  const body = req.body || {};
  const namaMenu = String(body.nama_menu ?? body.name ?? body.title ?? '').trim();
  const harga = Math.round(Number(body.harga ?? body.price ?? 0));
  const deskripsi = body.deskripsi ?? body.description ?? body.reason ?? null;
  const rawItems = Array.isArray(body.items) ? body.items : [];
  const rawStock = Number(body.stok ?? body.stock ?? 50);
  const stok = Number.isFinite(rawStock) ? Math.max(0, Math.round(rawStock)) : 50;

  if (!namaMenu) {
    return res.status(400).json({ status: 'error', message: 'Nama paket bundling wajib diisi' });
  }

  if (!Number.isFinite(harga) || harga <= 0) {
    return res.status(400).json({ status: 'error', message: 'Harga paket bundling tidak valid' });
  }

  const itemIds = rawItems
    .map((item) => item?.id)
    .filter((id) => id !== undefined && id !== null);
  const itemNames = rawItems
    .map((item) => String(item?.nama_menu ?? item?.name ?? '').trim())
    .filter(Boolean);

  try {
    const duplicate = await pool.query(
      `SELECT ${MENU_COLUMNS} FROM menus WHERE is_active = TRUE AND LOWER(nama_menu) = LOWER($1) ORDER BY id ASC LIMIT 1`,
      [namaMenu]
    );

    if (duplicate.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Paket bundling dengan nama yang sama sudah aktif di daftar menu.',
        menu: mapMenu(duplicate.rows[0]),
      });
    }

    let menuRows = [];

    if (itemIds.length > 0) {
      const byId = await pool.query(
        `SELECT ${MENU_COLUMNS} FROM menus WHERE id = ANY($1::bigint[])`,
        [itemIds]
      );
      menuRows = byId.rows;
    }

    if (menuRows.length === 0 && itemNames.length > 0) {
      const byName = await pool.query(
        `SELECT ${MENU_COLUMNS} FROM menus WHERE LOWER(nama_menu) = ANY($1::text[])`,
        [itemNames.map((name) => name.toLowerCase())]
      );
      menuRows = byName.rows;
    }

    const bundlingItems = menuRows.map(toBundleItem);
    const imageUrl = bundlingItems.find((item) => item.image_url)?.image_url || null;

    const inserted = await pool.query(
      `INSERT INTO menus (nama_menu, kategori, harga, stok, image_url, is_active, deskripsi, is_ai_generated, bundling_items)
       VALUES ($1, $2, $3, $4, $5, TRUE, $6, TRUE, $7::jsonb)
       RETURNING ${MENU_COLUMNS}`,
      [namaMenu, 'Paket', harga, stok, imageUrl, deskripsi, JSON.stringify(bundlingItems)]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Paket bundling berhasil diterapkan ke kasir.',
      menu: mapMenu(inserted.rows[0]),
    });
  } catch (err) {
    console.error('Gagal menerapkan paket bundling:', err.message);
    return res.status(500).json({ status: 'error', message: 'Gagal menerapkan paket bundling ke menu.' });
  }
});

export default router;
