import express from 'express';
import pool from '../config/db.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validateBundlingQuery } from '../middleware/validateAiRequest.js';
import { fetchAiBundling } from '../services/aiClient.js';

const router = express.Router();

function buildSmartBundles(menus, period, bundleSize) {
  if (!Array.isArray(menus) || menus.length === 0) {
    return [
      {
        id: 1,
        title: 'Paket Kenyang Geprek + Es Teh',
        badge: 'Rekomendasi Cadangan',
        reason: `Aturan fallback untuk ${period} hari terakhir karena layanan AI belum tersedia.`,
        price: 18000,
        isTop: true,
      },
    ];
  }

  const foods = menus.filter((m) =>
    String(m.kategori || '').toLowerCase().includes('makanan')
  );
  const drinks = menus.filter((m) =>
    String(m.kategori || '').toLowerCase().includes('minuman')
  );

  const bundles = [];
  const limit = Math.min(bundleSize, 3);

  for (let i = 0; i < limit; i += 1) {
    const mainItem = foods[i % Math.max(foods.length, 1)] || menus[i % menus.length];
    const drinkItem = drinks[i % Math.max(drinks.length, 1)] || null;

    const basePrice = Number(mainItem.harga || 15000);
    const drinkPrice = drinkItem ? Number(drinkItem.harga || 4000) : 0;
    const bundlePrice = Math.max(10000, basePrice + drinkPrice - 2000);

    bundles.push({
      id: i + 1,
      title: drinkItem
        ? `Paket Hemat ${mainItem.nama_menu} + ${drinkItem.nama_menu}`
        : `Paket Spesial ${mainItem.nama_menu}`,
      badge: i === 0 ? 'Rekomendasi Cadangan' : 'Kombinasi Menu',
      reason: `Disusun dari katalog menu aktif (periode ${period} hari) sebagai fallback saat layanan AI belum aktif.`,
      price: bundlePrice,
      isTop: i === 0,
    });
  }

  return bundles;
}

router.get('/bundling', verifyToken, validateBundlingQuery, async (req, res) => {
  const { period, bundleSize } = req.validatedAiParams;

  const aiResult = await fetchAiBundling({
    period,
    bundleSize,
    user: req.user,
  });

  if (aiResult.ok) {
    return res.json({
      ai_status: 'ok',
      source: 'ai-service',
      requested_by: req.user.username,
      period,
      bundle_size: bundleSize,
      recommendations: aiResult.recommendations,
    });
  }

  let menus = [];
  try {
    const result = await pool.query(
      'SELECT id, nama_menu, kategori, harga, stok FROM menus ORDER BY id ASC LIMIT 10'
    );
    menus = result.rows;
  } catch (err) {
    console.warn('Gagal mengambil data menus untuk fallback:', err.message);
  }

  const recommendations = buildSmartBundles(menus, period, bundleSize);

  return res.json({
    ai_status: 'fallback',
    source: 'db-smart-fallback',
    fallback_reason: aiResult.reason,
    requested_by: req.user.username,
    period,
    bundle_size: bundleSize,
    recommendations,
  });
});

export default router;