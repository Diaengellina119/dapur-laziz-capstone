export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS ai_settings (
      id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      gemini_api_key_enc TEXT,
      primary_model VARCHAR(100),
      fallback_models TEXT,
      timeout_ms INT CHECK (timeout_ms IS NULL OR (timeout_ms >= 3000 AND timeout_ms <= 60000)),
      updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS ai_settings;
  `);
};

