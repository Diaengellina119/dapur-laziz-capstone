export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
      user_name VARCHAR(120) NOT NULL,
      target_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
      activity TEXT NOT NULL,
      type VARCHAR(30) NOT NULL DEFAULT 'AUTH',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_activity_logs_target_user ON activity_logs(target_user_id);
  `);
};

export const down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS activity_logs;`);
};
