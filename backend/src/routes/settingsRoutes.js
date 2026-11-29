import express from 'express';

const router = express.Router();

router.get('/activity-logs', (req, res) => res.json(null));
router.get('/qris', (req, res) => res.json(null));

export default router;
