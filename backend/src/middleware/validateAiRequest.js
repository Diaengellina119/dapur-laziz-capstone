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

  req.validatedAiParams = { period, bundleSize };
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