-- Migrasi tabel activity_logs untuk Dapur Laziz
-- Jalankan file ini di PostgreSQL sebelum memakai endpoint /api/v1/activity-logs

CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_name VARCHAR(150) NOT NULL DEFAULT 'System',
  activity TEXT NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at
  ON activity_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_logs_type
  ON activity_logs (type);
