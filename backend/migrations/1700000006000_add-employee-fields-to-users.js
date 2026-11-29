export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS employee_code VARCHAR(50);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_url TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
    UPDATE users SET employee_code = 'KRY-' || LPAD(id::text, 3, '0') WHERE employee_code IS NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_employee_code ON users(employee_code);
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS idx_users_employee_code;
    ALTER TABLE users DROP COLUMN IF EXISTS is_active;
    ALTER TABLE users DROP COLUMN IF EXISTS photo_url;
    ALTER TABLE users DROP COLUMN IF EXISTS employee_code;
  `);
};
