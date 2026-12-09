export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    ALTER TABLE menus ADD COLUMN IF NOT EXISTS menu_code VARCHAR(20);
    ALTER TABLE menus ADD COLUMN IF NOT EXISTS ukuran VARCHAR(50) NOT NULL DEFAULT 'Tidak berlaku';
    CREATE UNIQUE INDEX IF NOT EXISTS idx_menus_menu_code ON menus(menu_code);
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS idx_menus_menu_code;
    ALTER TABLE menus DROP COLUMN IF EXISTS ukuran;
    ALTER TABLE menus DROP COLUMN IF EXISTS menu_code;
  `);
};
