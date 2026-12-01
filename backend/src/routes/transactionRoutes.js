import express from 'express';
import pool from '../config/db.js';
import { resolveCreatedBy } from '../services/createdBy.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COALESCE(t.kode_transaksi, t.id::text) AS id,
        t.id AS transaction_id,
        t.kode_transaksi,
        t.tanggal AS date,
        t.total_bayar::int AS total,
        t.metode_bayar AS method,
        t.created_by,
        COALESCE(u.nama, 'Abdullah Zakiy') AS cashier,
        COALESCE(
          jsonb_agg(
            jsonb_build_object(
              'id', ti.id,
              'menu_id', ti.menu_id,
              'nama_item', ti.nama_item,
              'name', ti.nama_item,
              'jumlah', ti.jumlah,
              'qty', ti.jumlah,
              'harga_satuan', ti.harga_satuan::int,
              'price', ti.harga_satuan::int,
              'subtotal', ti.subtotal::int
            )
            ORDER BY ti.id
          ) FILTER (WHERE ti.id IS NOT NULL),
          '[]'::jsonb
        ) AS items
      FROM transactions t
      LEFT JOIN transaction_items ti ON ti.transaction_id = t.id
      LEFT JOIN users u ON u.id = t.created_by
      GROUP BY t.id, u.nama
      ORDER BY t.tanggal DESC, t.id DESC
      LIMIT 100
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { tanggal, items, metode_bayar, uang_diterima, diskon = 0 } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ status: 'error', message: 'Item pesanan tidak boleh kosong' });
  }

  const method = String(metode_bayar || '').toUpperCase();
  if (!['TUNAI', 'QRIS'].includes(method)) {
    return res.status(400).json({ status: 'error', message: 'Metode bayar harus TUNAI atau QRIS' });
  }

  const createdBy = resolveCreatedBy(req);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    if (createdBy) {
      const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [createdBy]);
      if (userCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ status: 'error', message: 'Pengguna pembuat transaksi tidak ditemukan' });
      }
    }

    let subtotal = 0;
    const normalizedItems = items.map((item) => {
      const qty = Number(item.jumlah ?? item.qty);
      const price = Number(item.harga_satuan ?? item.price);
      if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) {
        throw new Error('Jumlah atau harga item tidak valid');
      }
      const itemSubtotal = qty * price;
      subtotal += itemSubtotal;
      return {
        menu_id: item.menu_id ?? item.id ?? null,
        nama_item: String(item.nama_item ?? item.name ?? 'Menu'),
        jumlah: qty,
        harga_satuan: price,
        subtotal: itemSubtotal,
      };
    });

    const discountVal = Math.max(0, Number(diskon) || 0);
    const totalBayar = Math.max(0, subtotal - discountVal);
    const cashReceived = method === 'TUNAI' ? Number(uang_diterima || 0) : totalBayar;

    if (!Number.isFinite(cashReceived) || cashReceived < 0) {
      throw new Error('Uang diterima tidak valid');
    }
    if (method === 'TUNAI' && cashReceived < totalBayar) {
      await client.query('ROLLBACK');
      return res.status(400).json({ status: 'error', message: 'Uang diterima kurang dari total transaksi' });
    }

    const kembalian = method === 'TUNAI' ? cashReceived - totalBayar : 0;
    const kodeTransaksi = `TRX-${Date.now()}`;

    const txRes = await client.query(
      `
      INSERT INTO transactions (kode_transaksi, tanggal, subtotal, diskon, total_bayar, metode_bayar, uang_diterima, kembalian, created_by)
      VALUES ($1, COALESCE($2::timestamptz, NOW()), $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, kode_transaksi, created_by
      `,
      [kodeTransaksi, tanggal || null, subtotal, discountVal, totalBayar, method, cashReceived, kembalian, createdBy]
    );
    const tx = txRes.rows[0];

    for (const item of normalizedItems) {
      let validMenuId = null;
      if (item.menu_id) {
        const menuCheck = await client.query('SELECT id, stok FROM menus WHERE id = $1 FOR UPDATE', [item.menu_id]);
        if (menuCheck.rows.length > 0) {
          validMenuId = menuCheck.rows[0].id;
          if (menuCheck.rows[0].stok < item.jumlah) {
            throw new Error(`Stok untuk ${item.nama_item} tidak mencukupi`);
          }
          await client.query('UPDATE menus SET stok = stok - $1 WHERE id = $2', [item.jumlah, validMenuId]);
        }
      }

      await client.query(
        `
        INSERT INTO transaction_items (transaction_id, menu_id, nama_item, jumlah, harga_satuan, subtotal)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [tx.id, validMenuId, item.nama_item, item.jumlah, item.harga_satuan, item.subtotal]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({
      status: 'success',
      transaction_id: tx.kode_transaksi,
      created_by: tx.created_by,
      kembalian,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ status: 'error', message: err.message });
  } finally {
    client.release();
  }
});

export default router;
