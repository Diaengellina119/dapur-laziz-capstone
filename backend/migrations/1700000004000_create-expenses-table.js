export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS expenses (
      id BIGSERIAL PRIMARY KEY,
      tanggal DATE NOT NULL,
      kategori VARCHAR(100) NOT NULL,
      keterangan TEXT NOT NULL,
      nominal BIGINT NOT NULL CHECK (nominal > 0),
      created_by BIGINT REFERENCES users(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_tanggal ON expenses(tanggal);
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS idx_expenses_tanggal;
    DROP TABLE IF EXISTS expenses;
  `);
};