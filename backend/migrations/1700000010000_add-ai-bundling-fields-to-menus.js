export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    ALTER TABLE menus ADD COLUMN IF NOT EXISTS is_ai_generated BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE menus ADD COLUMN IF NOT EXISTS bundling_items JSONB;
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    ALTER TABLE menus DROP COLUMN IF EXISTS bundling_items;
    ALTER TABLE menus DROP COLUMN IF EXISTS is_ai_generated;
  `);
};
