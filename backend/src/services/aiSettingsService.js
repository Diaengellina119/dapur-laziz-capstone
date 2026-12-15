import crypto from 'crypto';
import pool from '../config/db.js';

export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash'];
export const DEFAULT_TIMEOUT_MS = 15000;

const CACHE_TTL_MS = 5000;
let cachedRow = undefined;
let cachedAt = 0;

function getEncryptionKey() {
  const secret = String(
    process.env.AI_SETTINGS_SECRET || process.env.JWT_SECRET || 'dapur_laziz_local_settings_key'
  );
  return crypto.createHash('sha256').update(secret).digest();
}

function encryptSecret(plaintext) {
  const text = String(plaintext || '').trim();
  if (!text) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptSecret(stored) {
  const raw = String(stored || '').trim();
  if (!raw) return '';
  if (!raw.startsWith('enc:v1:')) return raw;

  const parts = raw.split(':');
  if (parts.length !== 5) return '';
  try {
    const [, , ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getEncryptionKey(),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8').trim();
  } catch {
    return '';
  }
}

export function maskApiKey(apiKey) {
  const key = String(apiKey || '').trim();
  if (!key) return '';
  if (key.length <= 8) return '••••';
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

function parseModelList(raw, primaryModel) {
  const list = Array.isArray(raw)
    ? raw
    : String(raw || '')
        .split(',')
        .map((item) => item.trim());
  const seen = new Set([primaryModel]);
  const result = [];
  for (const item of list) {
    const cleaned = String(item || '').trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }
  return result;
}

function clampTimeout(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_TIMEOUT_MS;
  return Math.min(60000, Math.max(3000, Math.round(parsed)));
}

function getEnvDefaults() {
  const primaryModel = String(process.env.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const rawFallbacks =
    process.env.GEMINI_FALLBACK_MODELS !== undefined
      ? process.env.GEMINI_FALLBACK_MODELS
      : process.env.GEMINI_FALLBACK_MODEL;
  const fallbackModels =
    rawFallbacks !== undefined
      ? parseModelList(rawFallbacks, primaryModel)
      : parseModelList(DEFAULT_FALLBACK_MODELS, primaryModel);

  return {
    apiKey: String(process.env.GEMINI_API_KEY || '').trim(),
    primaryModel,
    fallbackModels,
    timeoutMs: clampTimeout(process.env.GEMINI_TIMEOUT_MS || DEFAULT_TIMEOUT_MS),
  };
}

export function invalidateAiSettingsCache() {
  cachedRow = undefined;
  cachedAt = 0;
}

async function fetchDbSettingsRow() {
  if (cachedRow !== undefined && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedRow;
  }
  try {
    const result = await pool.query(`
      SELECT
        s.gemini_api_key_enc,
        s.primary_model,
        s.fallback_models,
        s.timeout_ms,
        s.updated_at,
        u.username AS updated_by_username
      FROM ai_settings s
      LEFT JOIN users u ON u.id = s.updated_by
      WHERE s.id = 1
    `);
    cachedRow = result.rows[0] || null;
    cachedAt = Date.now();
    return cachedRow;
  } catch {
    return null;
  }
}

/**
 * Resolve runtime Gemini config from PostgreSQL ai_settings overrides first, falling back to .env.
 */
export async function getResolvedAiConfig() {
  const envDefaults = getEnvDefaults();
  const row = await fetchDbSettingsRow();

  const dbApiKey = row?.gemini_api_key_enc ? decryptSecret(row.gemini_api_key_enc) : '';
  const apiKey = dbApiKey || envDefaults.apiKey;
  const apiKeySource = dbApiKey ? 'database' : envDefaults.apiKey ? 'env' : 'none';

  const primaryModel = String(row?.primary_model || '').trim() || envDefaults.primaryModel;
  const fallbackModels =
    row?.fallback_models !== null && row?.fallback_models !== undefined
      ? parseModelList(row.fallback_models, primaryModel)
      : parseModelList(envDefaults.fallbackModels, primaryModel);
  const timeoutMs =
    row?.timeout_ms !== null && row?.timeout_ms !== undefined
      ? clampTimeout(row.timeout_ms)
      : envDefaults.timeoutMs;

  return {
    apiKey,
    apiKeySource,
    primaryModel,
    fallbackModels,
    timeoutMs,
    hasDbOverride: Boolean(row),
    hasDbApiKey: Boolean(dbApiKey),
    updatedAt: row?.updated_at ? new Date(row.updated_at).toISOString() : null,
    updatedBy: row?.updated_by_username || null,
    envDefaults,
  };
}

/**
 * Return safe UI-facing AI configuration (never exposing the raw API key).
 */
export async function getSafeAiSettingsView() {
  const cfg = await getResolvedAiConfig();
  return {
    api_key_configured: Boolean(cfg.apiKey),
    api_key_masked: maskApiKey(cfg.apiKey),
    api_key_source: cfg.apiKeySource,
    primary_model: cfg.primaryModel,
    fallback_models: cfg.fallbackModels,
    timeout_ms: cfg.timeoutMs,
    has_db_override: cfg.hasDbOverride,
    has_db_api_key: cfg.hasDbApiKey,
    updated_at: cfg.updatedAt,
    updated_by: cfg.updatedBy,
    env_defaults: {
      api_key_configured: Boolean(cfg.envDefaults.apiKey),
      primary_model: cfg.envDefaults.primaryModel,
      fallback_models: cfg.envDefaults.fallbackModels,
      timeout_ms: cfg.envDefaults.timeoutMs,
    },
  };
}

/**
 * Persist API settings to PostgreSQL ai_settings singleton row.
 */
export async function saveAiSettings({
  apiKey,
  primaryModel,
  fallbackModels,
  timeoutMs,
  clearApiKey = false,
  userId = null,
}) {
  const existing = await fetchDbSettingsRow();
  let nextEncryptedKey = existing?.gemini_api_key_enc || null;

  if (clearApiKey) {
    nextEncryptedKey = null;
  } else if (typeof apiKey === 'string' && apiKey.trim()) {
    nextEncryptedKey = encryptSecret(apiKey.trim());
  }

  const normalizedPrimary = String(primaryModel || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const normalizedFallbacks = parseModelList(fallbackModels, normalizedPrimary).join(',');
  const normalizedTimeout = clampTimeout(timeoutMs);

  let validUserId = null;
  if (Number.isInteger(Number(userId)) && Number(userId) > 0) {
    const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [Number(userId)]);
    if (userCheck.rows.length > 0) validUserId = Number(userId);
  }

  await pool.query(
    `
    INSERT INTO ai_settings (id, gemini_api_key_enc, primary_model, fallback_models, timeout_ms, updated_by, updated_at)
    VALUES (1, $1, $2, $3, $4, $5, NOW())
    ON CONFLICT (id) DO UPDATE SET
      gemini_api_key_enc = EXCLUDED.gemini_api_key_enc,
      primary_model = EXCLUDED.primary_model,
      fallback_models = EXCLUDED.fallback_models,
      timeout_ms = EXCLUDED.timeout_ms,
      updated_by = EXCLUDED.updated_by,
      updated_at = NOW()
    `,
    [nextEncryptedKey, normalizedPrimary, normalizedFallbacks, normalizedTimeout, validUserId]
  );

  invalidateAiSettingsCache();
  return getSafeAiSettingsView();
}

/**
 * Remove database AI settings override so runtime reverts cleanly to backend/.env defaults.
 */
export async function resetAiSettings() {
  await pool.query('DELETE FROM ai_settings WHERE id = 1');
  invalidateAiSettingsCache();
  return getSafeAiSettingsView();
}

