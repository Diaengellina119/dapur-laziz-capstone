import express from 'express';
import pool from '../config/db.js';
import { logActivity } from '../utils/activityLogger.js';

const router = express.Router();

const MENU_COLUMNS = 'id, menu_code, nama_menu, kategori, harga::int AS harga, ukuran, stok, image_url, is_active, deskripsi, is_ai_generated, bundling_items';

const mapMenu = (row) => {
  const menu = {
    id: row.id,
    menu_code: row.menu_code ?? null,
    name: row.nama_menu ?? row.name,
    category: row.kategori ?? row.category,
    price: Number(row.harga ?? row.price ?? 0),
    ukuran: row.ukuran ?? 'Tidak berlaku',
    stock: Number(row.stok ?? row.stock ?? 0),
    image: row.image_url ?? row.image ?? null,
    active: row.is_active ?? row.active ?? true,
    description: row.deskripsi ?? row.description ?? null,
    is_ai_generated: row.is_ai_generated === true,
    bundling_items: row.bundling_items ?? [],
  };
  if (row.sold !== undefined && row.sold !== null) menu.sold = Number(row.sold);
  return menu;
};

const normalizeMenuInput = (body) => {
  const source = body || {};
  return {
    nama_menu: source.nama_menu ?? source.name ?? null,
    kategori: source.kategori ?? source.category ?? null,
    harga: source.harga ?? source.price ?? null,
    stok: source.stok ?? source.stock ?? null,
    image_url: source.image_url ?? source.image ?? null,
    is_active: source.is_active ?? source.active ?? null,
    deskripsi: Object.prototype.hasOwnProperty.call(source, 'deskripsi')
      ? source.deskripsi
      : (Object.prototype.hasOwnProperty.call(source, 'description') ? source.description : undefined),
    is_ai_generated: source.is_ai_generated ?? source.isAiGenerated ?? null,
    bundling_items: source.bundling_items ?? source.bundlingItems ?? null,
  };
};

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        m.id,
        m.menu_code,
        m.nama_menu,
        m.kategori,
        m.harga::int AS harga,
        m.ukuran,
        m.stok,
        m.image_url,
        m.is_active,
        m.deskripsi,
        m.is_ai_generated,
        m.bundling_items,
        COALESCE(SUM(ti.jumlah), 0)::int AS sold
      FROM menus m
      LEFT JOIN transaction_items ti ON ti.menu_id = m.id
      GROUP BY m.id
      ORDER BY m.id ASC
    `);
    res.json(result.rows.map(mapMenu));
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/', async (req, res) => {
  const input = normalizeMenuInput(req.body);
  const namaMenu = String(input.nama_menu ?? '').trim();
  const kategori = String(input.kategori ?? '').trim();
  const harga = Number(input.harga);
  const stok = Number(input.stok ?? 0);

  if (!namaMenu) return res.status(400).json({ status: 'error', message: 'Nama menu wajib diisi' });
  if (!kategori) return res.status(400).json({ status: 'error', message: 'Kategori wajib diisi' });
  if (!Number.isFinite(harga) || harga < 0) return res.status(400).json({ status: 'error', message: 'Harga tidak valid' });
  if (!Number.isInteger(stok) || stok < 0) return res.status(400).json({ status: 'error', message: 'Stok tidak valid' });

  try {
    const result = await pool.query(
      `INSERT INTO menus (nama_menu, kategori, harga, stok, image_url, is_active, deskripsi, is_ai_generated, bundling_items)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, TRUE), $7, COALESCE($8, FALSE), $9)
       RETURNING ${MENU_COLUMNS}`,
      [namaMenu, kategori, harga, stok, input.image_url || null, input.is_active === null ? null : Boolean(input.is_active), input.deskripsi ?? null, input.is_ai_generated === null ? null : Boolean(input.is_ai_generated), input.bundling_items ?? null]
    );
    const saved = mapMenu(result.rows[0]);
    await logActivity({
      userId: req.user?.id ?? null,
      userName: req.user?.username ?? 'Admin',
      activity: `Menambahkan menu baru: ${saved.name} (Rp ${saved.price})`,
      type: 'menu',
    });
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID menu tidak valid' });
  }

  const input = normalizeMenuInput(req.body);
  const updates = [];
  const values = [];
  const setField = (column, value) => {
    values.push(value);
    updates.push(`${column} = $${values.length}`);
  };

  if (input.nama_menu !== null && input.nama_menu !== undefined) {
    const namaMenu = String(input.nama_menu).trim();
    if (!namaMenu) return res.status(400).json({ status: 'error', message: 'Nama menu wajib diisi' });
    setField('nama_menu', namaMenu);
  }
  if (input.kategori !== null && input.kategori !== undefined) {
    const kategori = String(input.kategori).trim();
    if (!kategori) return res.status(400).json({ status: 'error', message: 'Kategori wajib diisi' });
    setField('kategori', kategori);
  }
  if (input.harga !== null && input.harga !== undefined) {
    const harga = Number(input.harga);
    if (!Number.isFinite(harga) || harga < 0) return res.status(400).json({ status: 'error', message: 'Harga tidak valid' });
    setField('harga', harga);
  }
  if (input.stok !== null && input.stok !== undefined) {
    const stok = Number(input.stok);
    if (!Number.isInteger(stok) || stok < 0) return res.status(400).json({ status: 'error', message: 'Stok tidak valid' });
    setField('stok', stok);
  }
  if (input.image_url !== null && input.image_url !== undefined) setField('image_url', input.image_url || null);
  if (input.is_active !== null && input.is_active !== undefined) setField('is_active', Boolean(input.is_active));
  if (input.deskripsi !== undefined) setField('deskripsi', input.deskripsi || null);
  if (input.is_ai_generated !== null && input.is_ai_generated !== undefined) setField('is_ai_generated', Boolean(input.is_ai_generated));
  if (input.bundling_items !== null && input.bundling_items !== undefined) setField('bundling_items', input.bundling_items);

  try {
    let result;
    if (updates.length) {
      values.push(id);
      result = await pool.query(
        `UPDATE menus SET ${updates.join(', ')} WHERE id = $${values.length} RETURNING ${MENU_COLUMNS}`,
        values
      );
    } else {
      result = await pool.query(`SELECT ${MENU_COLUMNS} FROM menus WHERE id = $1`, [id]);
    }
    if (!result.rows.length) return res.status(404).json({ status: 'error', message: 'Menu tidak ditemukan' });
    const saved = mapMenu(result.rows[0]);
    if (updates.length) {
      await logActivity({
        userId: req.user?.id ?? null,
        userName: req.user?.username ?? 'Admin',
        activity: `Memperbarui menu: ${saved.name}`,
        type: 'menu',
      });
    }
    res.json(saved);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.patch('/:id/stock', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID menu tidak valid' });
  }

  const body = req.body || {};
  const hasStock = Object.prototype.hasOwnProperty.call(body, 'stok') || Object.prototype.hasOwnProperty.call(body, 'stock');
  const hasDelta = Object.prototype.hasOwnProperty.call(body, 'delta');
  if (!hasStock && !hasDelta) {
    return res.status(400).json({ status: 'error', message: 'Stok atau delta wajib diisi' });
  }

  try {
    let result;
    if (hasStock) {
      const stok = Number(body.stok ?? body.stock);
      if (!Number.isInteger(stok) || stok < 0) {
        return res.status(400).json({ status: 'error', message: 'Stok tidak valid' });
      }
      result = await pool.query(
        `UPDATE menus SET stok = $1 WHERE id = $2 RETURNING ${MENU_COLUMNS}`,
        [stok, id]
      );
    } else {
      const delta = Number(body.delta);
      if (!Number.isInteger(delta)) {
        return res.status(400).json({ status: 'error', message: 'Delta stok tidak valid' });
      }
      result = await pool.query(
        `UPDATE menus SET stok = GREATEST(0, stok + $1) WHERE id = $2 RETURNING ${MENU_COLUMNS}`,
        [delta, id]
      );
    }
    if (!result.rows.length) return res.status(404).json({ status: 'error', message: 'Menu tidak ditemukan' });
    const menu = mapMenu(result.rows[0]);
    await logActivity({
      userId: req.user?.id ?? null,
      userName: req.user?.username ?? 'Admin',
      activity: `Mengubah stok ${menu.name} menjadi ${menu.stock}`,
      type: 'menu',
    });
    res.json({ ...menu, newStock: menu.stock });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ status: 'error', message: 'ID menu tidak valid' });
  }

  try {
    const result = await pool.query('DELETE FROM menus WHERE id = $1 RETURNING id, nama_menu', [id]);
    if (!result.rows.length) return res.status(404).json({ status: 'error', message: 'Menu tidak ditemukan' });
    await logActivity({
      userId: req.user?.id ?? null,
      userName: req.user?.username ?? 'Admin',
      activity: `Menghapus menu: ${result.rows[0].nama_menu}`,
      type: 'menu',
    });
    res.json({ status: 'success' });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
});

export default router;
