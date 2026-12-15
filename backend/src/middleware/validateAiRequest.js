const VALID_STRATEGIES = new Set(['best_seller', 'mix_promo', 'slow_moving']);

export function validateBundlingQuery(req, res, next) {
  const rawPeriod = req.query.period ?? 30;
  const period = Number(rawPeriod);

  if (!Number.isInteger(period) || period < 1 || period > 365) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter period harus berupa bilangan bulat antara 1 sampai 365.',
    });
  }

  const rawBundleSize = req.query.bundle_size ?? 4;
  const bundleSize = Number(rawBundleSize);

  if (!Number.isInteger(bundleSize) || bundleSize < 2 || bundleSize > 6) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter bundle_size harus berupa bilangan bulat antara 2 sampai 6.',
    });
  }

  const strategy = String(req.query.strategy ?? 'best_seller');
  if (!VALID_STRATEGIES.has(strategy)) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter strategy harus salah satu dari: best_seller, mix_promo, slow_moving.',
    });
  }

  const rawHppRatio = req.query.hpp_ratio ?? 0.6;
  const hppRatio = Number(rawHppRatio);
  if (Number.isNaN(hppRatio) || hppRatio < 0.1 || hppRatio > 0.95) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter hpp_ratio harus berupa angka antara 0.10 sampai 0.95.',
    });
  }

  req.validatedAiParams = { period, bundleSize, strategy, hppRatio };
  return next();
}

export function validateChatRequest(req, res, next) {
  const rawMessage = req.body?.message;
  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'Pesan untuk asisten tidak boleh kosong.',
    });
  }

  const message = rawMessage.trim();
  if (message.length > 1000) {
    return res.status(400).json({
      status: 'error',
      message: 'Pesan maksimal 1000 karakter.',
    });
  }

  const rawHistory = req.body?.history;
  if (rawHistory !== undefined && !Array.isArray(rawHistory)) {
    return res.status(400).json({
      status: 'error',
      message: 'Parameter history harus berupa array.',
    });
  }

  req.validatedChat = {
    message,
    history: Array.isArray(rawHistory) ? rawHistory : [],
  };
  return next();
}

const MODEL_NAME_REGEX = /^[a-zA-Z0-9._-]+$/;

export function validateAiSettingsUpdate(req, res, next) {
  const body = req.body || {};

  const primaryModel = String(body.primary_model ?? '').trim();
  if (!primaryModel || primaryModel.length > 100 || !MODEL_NAME_REGEX.test(primaryModel)) {
    return res.status(400).json({
      status: 'error',
      message: 'Nama model utama tidak valid (hanya huruf, angka, titik, garis bawah, atau strip).',
    });
  }

  const rawKey = body.api_key;
  let apiKey = '';
  if (rawKey !== undefined && rawKey !== null) {
    if (typeof rawKey !== 'string') {
      return res.status(400).json({ status: 'error', message: 'API key harus berupa teks.' });
    }
    apiKey = rawKey.trim();
    if (apiKey) {
      if (/\s/.test(apiKey) || apiKey.length < 10 || apiKey.length > 300) {
        return res.status(400).json({
          status: 'error',
          message: 'Format API key tidak valid (10-300 karakter tanpa spasi).',
        });
      }
    }
  }

  const rawFallbacks = body.fallback_models;
  let fallbackModels = [];
  if (Array.isArray(rawFallbacks)) {
    fallbackModels = rawFallbacks.map((item) => String(item || '').trim()).filter(Boolean);
  } else if (typeof rawFallbacks === 'string') {
    fallbackModels = rawFallbacks.split(',').map((item) => item.trim()).filter(Boolean);
  } else if (rawFallbacks !== undefined && rawFallbacks !== null) {
    return res.status(400).json({
      status: 'error',
      message: 'Model cadangan harus berupa teks dipisahkan koma atau array.',
    });
  }

  if (fallbackModels.length > 10 || fallbackModels.some((m) => m.length > 100 || !MODEL_NAME_REGEX.test(m))) {
    return res.status(400).json({
      status: 'error',
      message: 'Salah satu nama model cadangan tidak valid (maksimal 10 model).',
    });
  }

  const rawTimeout = body.timeout_ms ?? 15000;
  const timeoutMs = Number(rawTimeout);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 3000 || timeoutMs > 60000) {
    return res.status(400).json({
      status: 'error',
      message: 'Timeout harus berupa bilangan bulat antara 3000 sampai 60000 ms.',
    });
  }

  req.validatedAiSettings = {
    apiKey,
    primaryModel,
    fallbackModels,
    timeoutMs,
    clearApiKey: Boolean(body.clear_api_key),
    testAfterSave: body.test_after_save !== false,
  };
  return next();
}
