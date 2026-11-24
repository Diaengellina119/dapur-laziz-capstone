import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id,
        t.kode_transaksi,
        t.tanggal AS date,
        t.total_bayar::int AS total,
        t.metode_bayar AS method,
        STRING_AGG(ti.nama_item || ' (' || ti.jumlah || 'x)', ', ') AS items
      FROM transactions t
      LEFT JOIN transaction_items ti ON ti.transaction_id = t.id
      GROUP BY t.id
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

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let subtotal = 0;
    const normalizedItems = items.map((item) => {
      const qty = Number(item.jumlah ?? item.qty);
      const price = Number(item.harga_satuan ?? item.price);
      if (qty <= 0 || price < 0) throw new Error('Jumlah atau harga item tidak valid');
      const itemSubtotal = qty * price;
      subtotal += itemSubtotal;
      return {
        menu_id: item.menu_id ?? item.id ?? null,
        nama_item: item.nama_item ?? item.name ?? 'Menu',
        jumlah: qty,
        harga_satuan: price,
        subtotal: itemSubtotal,
      };
    });

    const discountVal = Math.max(0, Number(diskon) || 0);
    const totalBayar = Math.max(0, subtotal - discountVal);
    const cashReceived = method === 'TUNAI' ? Number(uang_diterima || 0) : totalBayar;

    if (method === 'TUNAI' && cashReceived < totalBayar) {
      await client.query('ROLLBACK');
      return res.status(400).json({ status: 'error', message: 'Uang diterima kurang dari total transaksi' });
    }

    const kembalian = method === 'TUNAI' ? cashReceived - totalBayar : 0;
    const kodeTransaksi = `TRX-${Date.now()}`;

    const txRes = await client.query(
      `
      INSERT INTO transactions (kode_transaksi, tanggal, subtotal, diskon, total_bayar, metode_bayar, uang_diterima, kembalian)
      VALUES ($1, COALESCE($2::timestamptz, NOW()), $3, $4, $5, $6, $7, $8)
      RETURNING id, kode_transaksi
      `,
      [kodeTransaksi, tanggal || null, subtotal, discountVal, totalBayar, method, cashReceived, kembalian]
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