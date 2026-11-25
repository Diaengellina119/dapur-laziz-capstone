export const shorthands = undefined;

export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS transactions (
      id BIGSERIAL PRIMARY KEY,
      kode_transaksi VARCHAR(30) UNIQUE,
      tanggal TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      subtotal BIGINT NOT NULL CHECK (subtotal >= 0),
      diskon BIGINT NOT NULL DEFAULT 0 CHECK (diskon >= 0),
      total_bayar BIGINT NOT NULL CHECK (total_bayar >= 0),
      metode_bayar VARCHAR(10) NOT NULL CHECK (metode_bayar IN ('TUNAI', 'QRIS')),
      uang_diterima BIGINT NOT NULL DEFAULT 0 CHECK (uang_diterima >= 0),
      kembalian BIGINT NOT NULL DEFAULT 0 CHECK (kembalian >= 0),
      created_by BIGINT REFERENCES users(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS transaction_items (
      id BIGSERIAL PRIMARY KEY,
      transaction_id BIGINT NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
      menu_id BIGINT REFERENCES menus(id) ON DELETE SET NULL,
      nama_item VARCHAR(120) NOT NULL,
      jumlah INT NOT NULL CHECK (jumlah > 0),
      harga_satuan BIGINT NOT NULL CHECK (harga_satuan >= 0),
      subtotal BIGINT NOT NULL CHECK (subtotal >= 0)
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_tanggal ON transactions(tanggal);
    CREATE INDEX IF NOT EXISTS idx_transaction_items_tx_id ON transaction_items(transaction_id);
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP INDEX IF EXISTS idx_transaction_items_tx_id;
    DROP INDEX IF EXISTS idx_transactions_tanggal;
    DROP TABLE IF EXISTS transaction_items;
    DROP TABLE IF EXISTS transactions;
  `);
};