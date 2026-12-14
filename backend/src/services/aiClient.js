export async function fetchAiBundling({ period, bundleSize, strategy = 'best_seller', hppRatio = 0.6, user }) {
  const aiBaseUrl = process.env.AI_SERVICE_URL;
  if (!aiBaseUrl) {
    return { ok: false, reason: 'AI_SERVICE_URL_NOT_SET' };
  }

  const timeoutMs = Number(process.env.AI_SERVICE_TIMEOUT_MS || 5000);
  const aiPath = process.env.AI_BUNDLING_PATH || '/bundling';

  try {
    const targetUrl = new URL(aiPath, aiBaseUrl);
    targetUrl.searchParams.set('period', String(period));
    targetUrl.searchParams.set('bundle_size', String(bundleSize));
    targetUrl.searchParams.set('strategy', String(strategy));
    targetUrl.searchParams.set('hpp_ratio', String(hppRatio));

    const response = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': String(user?.id ?? ''),
        'X-User-Role': String(user?.role ?? ''),
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return { ok: false, reason: `AI_HTTP_${response.status}` };
    }

    const payload = await response.json();
    const list = Array.isArray(payload?.recommendations)
      ? payload.recommendations
      : Array.isArray(payload)
        ? payload
        : null;

    if (!list || list.length === 0) {
      return { ok: false, reason: 'AI_EMPTY_RECOMMENDATIONS' };
    }

    return { ok: true, recommendations: list };
  } catch (err) {
    return { ok: false, reason: err.name === 'TimeoutError' ? 'AI_TIMEOUT' : 'AI_UNREACHABLE' };
  }
}