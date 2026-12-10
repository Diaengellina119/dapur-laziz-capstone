export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS expense_code VARCHAR(40);
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS jumlah NUMERIC(12,2);
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS satuan VARCHAR(30);
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS harga_satuan BIGINT;
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS source_reference VARCHAR(100);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_expenses_expense_code ON expenses(expense_code);
    DELETE FROM expenses WHERE expense_code IS NULL;
    ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_kategori_check;
    ALTER TABLE expenses ADD CONSTRAINT expenses_kategori_check
      CHECK (kategori IN ('Bahan Baku', 'Bahan Pendukung', 'Kemasan', 'Operasional'));
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_kategori_check;
    DROP INDEX IF EXISTS idx_expenses_expense_code;
    ALTER TABLE expenses DROP COLUMN IF EXISTS source_reference;
    ALTER TABLE expenses DROP COLUMN IF EXISTS harga_satuan;
    ALTER TABLE expenses DROP COLUMN IF EXISTS satuan;
    ALTER TABLE expenses DROP COLUMN IF EXISTS jumlah;
    ALTER TABLE expenses DROP COLUMN IF EXISTS expense_code;
  `);
};
