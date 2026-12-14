import express from 'express';
import authRoutes from './authRoutes.js';
import employeeRoutes from './employeeRoutes.js';
import menuRoutes from './menuRoutes.js';
import transactionRoutes from './transactionRoutes.js';
import expenseRoutes from './expenseRoutes.js';
import reportRoutes from './reportRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';
import bundlingRoutes from './bundlingRoutes.js';
import aiRoutes from './aiRoutes.js';
import settingsRoutes from './settingsRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/users', employeeRoutes);
router.use('/menus', menuRoutes);
router.use('/transactions', transactionRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/bundling', bundlingRoutes);
router.use('/ai', aiRoutes);
router.use('/', settingsRoutes);

export default router;