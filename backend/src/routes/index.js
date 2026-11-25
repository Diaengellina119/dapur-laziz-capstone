import express from 'express';
import authRoutes from './authRoutes.js';
import menuRoutes from './menuRoutes.js';
import transactionRoutes from './transactionRoutes.js';
import expenseRoutes from './expenseRoutes.js';
import reportRoutes from './reportRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/menus', menuRoutes);
router.use('/transactions', transactionRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/recommendations', recommendationRoutes);

export default router;