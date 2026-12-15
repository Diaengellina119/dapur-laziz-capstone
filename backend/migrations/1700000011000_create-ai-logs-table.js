export async function up(pgm) {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS ai_logs (
      id BIGSERIAL PRIMARY KEY,
      service_type VARCHAR(30) NOT NULL,
      source VARCHAR(40) NOT NULL,
      request_params JSONB,
      response_summary JSONB,
      created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_ai_logs_service_type ON ai_logs(service_type);
    CREATE INDEX IF NOT EXISTS idx_ai_logs_created_at ON ai_logs(created_at);
  `);
}

export async function down(pgm) {
  pgm.sql(`DROP TABLE IF EXISTS ai_logs;`);
}
