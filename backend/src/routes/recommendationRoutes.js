import express from 'express';

const router = express.Router();

router.get('/bundling', async (req, res) => {
  res.json({
    ai_status: 'fallback',
    recommendations: [
      {
        id: 1,
        title: 'Paket Kenyang Geprek + Es Teh',
        badge: 'Rekomendasi Cadangan',
        reason: 'Kombinasi menu utama dan minuman paling sering dipesan bersamaan.',
        price: 18000,
        isTop: true,
      },
    ],
  });
});

export default router;