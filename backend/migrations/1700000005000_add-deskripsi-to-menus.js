export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    ALTER TABLE menus ADD COLUMN IF NOT EXISTS deskripsi TEXT;
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    ALTER TABLE menus DROP COLUMN IF EXISTS deskripsi;
  `);
};
