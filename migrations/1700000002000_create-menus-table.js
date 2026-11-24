export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS menus (
      id BIGSERIAL PRIMARY KEY,
      nama_menu VARCHAR(120) NOT NULL,
      kategori VARCHAR(50) NOT NULL,
      harga BIGINT NOT NULL CHECK (harga >= 0),
      stok INT NOT NULL DEFAULT 0 CHECK (stok >= 0),
      image_url TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_menus_kategori ON menus(kategori);
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS idx_menus_kategori;
    DROP TABLE IF EXISTS menus;
  `);
};