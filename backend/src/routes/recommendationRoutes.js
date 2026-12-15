import express from 'express';
import pool from '../config/db.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validateBundlingQuery } from '../middleware/validateAiRequest.js';
import { fetchAiBundling } from '../services/aiClient.js';

const router = express.Router();

const MAX_BUNDLE_ITEMS = 3;

const toText = (value) => String(value ?? '').trim();

const toLower = (value) => toText(value).toLowerCase();

const isAddOn = (menu) => toLower(menu.kategori).includes('add');

const toBundleItem = (menu) => ({
  id: menu.id,
  nama_menu: menu.nama_menu,
  harga: Number(menu.harga ?? 0),
  image_url: menu.image_url || null,
});

const fetchActiveMenus = async () => {
  const result = await pool.query(
    'SELECT id, nama_menu, kategori, harga::int AS harga, image_url FROM menus WHERE is_active = TRUE ORDER BY id ASC'
  );
  return result.rows;
};

function buildSmartBundles(menus, period, bundleSize) {
  if (!Array.isArray(menus) || menus.length === 0) {
    return [
      {
        id: 1,
        title: 'Paket Kenyang Dapur Laziz',
        badge: 'Rekomendasi Cadangan',
        reason: `Kombinasi menu terlaris yang sering diminati pelanggan dalam ${period} hari terakhir.`,
        price: 0,
        isTop: true,
        items: [],
      },
    ];
  }

  const foods = menus.filter((menu) => !isAddOn(menu));
  const addOns = menus.filter((menu) => isAddOn(menu));
  const primaryPool = foods.length > 0 ? foods : menus;
  const limit = Math.max(1, Math.min(Number(bundleSize) || 1, 3));

  const bundles = [];

  for (let i = 0; i < limit; i += 1) {
    const items = [];

    const pushMenu = (menu) => {
      if (!menu) return;
      if (items.some((item) => String(item.id) === String(menu.id))) return;
      if (items.length >= MAX_BUNDLE_ITEMS) return;
      items.push(toBundleItem(menu));
    };

    pushMenu(primaryPool[i % primaryPool.length]);
    pushMenu(primaryPool[(i + 1) % primaryPool.length]);
    if (addOns.length > 0) pushMenu(addOns[i % addOns.length]);

    if (items.length < 2) {
      for (const menu of primaryPool) pushMenu(menu);
    }

    if (items.length === 0) continue;

    const total = items.reduce((acc, item) => acc + item.harga, 0);
    const price = Math.max(10000, total - 2000);
    const mainItem = items[0];
    const addOnItem = items[items.length - 1];

    bundles.push({
      id: i + 1,
      title: items.length > 1
        ? `Paket Hemat ${mainItem.nama_menu} + ${addOnItem.nama_menu}`
        : `Paket Spesial ${mainItem.nama_menu}`,
      badge: i === 0 ? 'Rekomendasi Cadangan' : 'Kombinasi Menu',
      reason: `Kombinasi menu terlaris yang sering diminati pelanggan dalam ${period} hari terakhir.`,
      price,
      isTop: i === 0,
      items,
    });
  }

  return bundles;
}

function enrichRecommendation(rec, menus, index) {
  const items = [];

  const pushMenu = (menu) => {
    if (!menu) return;
    if (items.some((item) => String(item.id) === String(menu.id))) return;
    if (items.length >= MAX_BUNDLE_ITEMS) return;
    items.push(toBundleItem(menu));
  };

  const rawItems = Array.isArray(rec?.items) ? rec.items : [];

  for (const raw of rawItems) {
    const rawId = raw?.id;
    const rawName = typeof raw === 'string' ? raw : raw?.nama_menu ?? raw?.name;
    const byId = rawId !== undefined && rawId !== null
      ? menus.find((menu) => String(menu.id) === String(rawId))
      : null;
    const byName = byId || menus.find((menu) => toLower(menu.nama_menu) === toLower(rawName));
    pushMenu(byName || null);
  }

  if (items.length === 0) {
    const title = toLower(rec?.title ?? rec?.nama_paket);
    for (const menu of menus) {
      if (title.includes(toLower(menu.nama_menu))) pushMenu(menu);
    }
  }

  if (items.length === 0 && menus.length > 0) {
    const start = index % menus.length;
    const rotated = [...menus.slice(start), ...menus.slice(0, start)];
    for (const menu of rotated) pushMenu(menu);
  }

  const total = items.reduce((acc, item) => acc + item.harga, 0);
  const rawPrice = Number(rec?.price ?? rec?.harga ?? 0);

  return {
    ...rec,
    id: rec?.id ?? index + 1,
    title: rec?.title ?? rec?.nama_paket ?? `Paket Bundling ${index + 1}`,
    price: rawPrice > 0 ? rawPrice : total,
    items,
  };
}

async function logAiResult({ serviceType, source, requestParams, responseSummary, userId }) {
  try {
    await pool.query(
      `INSERT INTO ai_logs (service_type, source, request_params, response_summary, created_by)
       VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)`,
      [
        serviceType,
        source,
        JSON.stringify(requestParams || {}),
        JSON.stringify(responseSummary || {}),
        userId || null,
      ]
    );
  } catch (err) {
    console.warn('Gagal menyimpan riwayat AI ke ai_logs:', err.message);
  }
}

router.get('/bundling', verifyToken, validateBundlingQuery, async (req, res) => {
  const { period, bundleSize, strategy, hppRatio } = req.validatedAiParams;

  let menus = [];
  try {
    menus = await fetchActiveMenus();
  } catch (err) {
    console.warn('Gagal mengambil data menus:', err.message);
  }

  const aiResult = await fetchAiBundling({
    period,
    bundleSize,
    strategy,
    hppRatio,
    user: req.user,
  });

  if (aiResult.ok) {
    const enriched = aiResult.recommendations.map((rec, index) => enrichRecommendation(rec, menus, index));
    await logAiResult({
      serviceType: 'bundling',
      source: 'ai-service',
      requestParams: { period, bundleSize, strategy, hppRatio },
      responseSummary: { count: enriched.length, top_title: enriched[0]?.title || null },
      userId: req.user?.id,
    });
    return res.json({
      ai_status: 'ok',
      source: 'ai-service',
      requested_by: req.user.username,
      period,
      bundle_size: bundleSize,
      strategy,
      hpp_ratio: hppRatio,
      recommendations: enriched,
    });
  }

  return res.json({
    ai_status: 'fallback',
    source: 'db-smart-fallback',
    fallback_reason: aiResult.reason,
    requested_by: req.user.username,
    period,
    bundle_size: bundleSize,
    recommendations: buildSmartBundles(menus, period, bundleSize),
  });
});

export default router;
