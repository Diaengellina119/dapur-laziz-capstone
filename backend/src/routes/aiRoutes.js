import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validateChatRequest } from '../middleware/validateAiRequest.js';
import {
  askDapurLadzizChat,
  getGeminiHealthStatus,
  testGeminiConnection,
} from '../services/geminiChatService.js';

const router = express.Router();

router.get('/status', verifyToken, (req, res) => {
  return res.json({
    status: 'ok',
    ai_health: getGeminiHealthStatus(),
  });
});

router.post('/test', verifyToken, async (req, res) => {
  const aiHealth = await testGeminiConnection();
  return res.json({
    status: 'ok',
    tested_by: req.user.username,
    ai_health: aiHealth,
  });
});

router.post('/chat', verifyToken, validateChatRequest, async (req, res) => {
  const { message, history } = req.validatedChat;
  const result = await askDapurLadzizChat({
    message,
    history,
    user: req.user,
  });

  return res.json({
    status: 'ok',
    requested_by: req.user.username,
    ...result,
  });
});

export default router;
