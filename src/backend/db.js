
import dotenv from "dotenv";
dotenv.config();

import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("Brak DATABASE_URL w zmiennych środowiskowych.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 5,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

pool.on("error", (err) => {
  console.error("Błąd połączenia z Neon PostgreSQL:", err.message);
});

export async function initPresaleDb() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(`
      CREATE TABLE IF NOT EXISTS presale_state (
        id SMALLINT PRIMARY KEY CHECK (id = 1),
        sold_lamports BIGINT NOT NULL DEFAULT 0,
        sold_token_base_units NUMERIC(30, 0) NOT NULL DEFAULT 0,
        reserved_lamports BIGINT NOT NULL DEFAULT 0,
        reserved_token_base_units NUMERIC(30, 0) NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      INSERT INTO presale_state (id)
      VALUES (1)
      ON CONFLICT (id) DO NOTHING;
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS presale_reservations (
        id TEXT PRIMARY KEY,
        buyer_wallet TEXT NOT NULL,
        lamports BIGINT NOT NULL,
        token_base_units NUMERIC(30, 0) NOT NULL,
        status TEXT NOT NULL DEFAULT 'reserved'
          CHECK (
            status IN (
              'reserved',
              'payment_submitted',
              'paid',
              'payout_pending',
              'payout_failed',
              'expired'
            )
          ),
        payment_signature TEXT UNIQUE,
        payout_signature TEXT,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_presale_reservations_wallet
      ON presale_reservations (buyer_wallet);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_presale_reservations_status
      ON presale_reservations (status);
    `);

    await client.query(`
      ALTER TABLE presale_reservations
      ADD COLUMN IF NOT EXISTS payout_transaction TEXT;
    `);

    await client.query(`
      ALTER TABLE presale_reservations
      ADD COLUMN IF NOT EXISTS failure_reason TEXT;
    `);

    // Licznik zarejestrowanych portfeli
    await client.query(`
      CREATE TABLE IF NOT EXISTS registered_wallets (
        wallet_address TEXT PRIMARY KEY,
        joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query("COMMIT");

    console.log("Neon: tabele presale i registered_wallets są gotowe.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Błąd inicjalizacji bazy Neon:", err.message);
    throw err;
  } finally {
    client.release();
  }
}
