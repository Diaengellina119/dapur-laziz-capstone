import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validateAiSettingsUpdate, validateChatRequest } from '../middleware/validateAiRequest.js';
import {
  getSafeAiSettingsView,
  resetAiSettings,
  saveAiSettings,
} from '../services/aiSettingsService.js';
import {
  askDapurLadzizChat,
  getGeminiHealthStatus,
  resetModelRuntimeNotice,
  testGeminiConnection,
} from '../services/geminiChatService.js';

const router = express.Router();

router.get('/status', verifyToken, async (req, res) => {
  return res.json({
    status: 'ok',
    ai_health: await getGeminiHealthStatus(),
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

router.get('/settings', verifyToken, async (req, res) => {
  try {
    const [settings, aiHealth] = await Promise.all([
      getSafeAiSettingsView(),
      getGeminiHealthStatus(),
    ]);
    return res.json({
      status: 'ok',
      settings,
      ai_health: aiHealth,
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
});

router.put('/settings', verifyToken, validateAiSettingsUpdate, async (req, res) => {
  const { apiKey, primaryModel, fallbackModels, timeoutMs, clearApiKey, testAfterSave } =
    req.validatedAiSettings;

  try {
    const settings = await saveAiSettings({
      apiKey,
      primaryModel,
      fallbackModels,
      timeoutMs,
      clearApiKey,
      userId: req.user?.id,
    });
    resetModelRuntimeNotice();
    const aiHealth = testAfterSave
      ? await testGeminiConnection()
      : await getGeminiHealthStatus();

    return res.json({
      status: 'ok',
      message: 'Pengaturan API Gemini berhasil disimpan.',
      settings,
      ai_health: aiHealth,
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
});

router.delete('/settings', verifyToken, async (req, res) => {
  try {
    const settings = await resetAiSettings();
    resetModelRuntimeNotice();
    const aiHealth = await testGeminiConnection();
    return res.json({
      status: 'ok',
      message: 'Pengaturan API dikembalikan ke default .env.',
      settings,
      ai_health: aiHealth,
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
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
