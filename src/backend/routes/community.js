import express from 'express';
import { PublicKey } from '@solana/web3.js';

// Użyj dokładnie tego samego importu pool, który masz w payoutpresale.js.
import { pool } from '../db.js';

const router = express.Router();

let tableReady;

async function ensureTable() {
  if (!tableReady) {
    tableReady = pool.query(`
      CREATE TABLE IF NOT EXISTS registered_wallets (
        wallet_address TEXT PRIMARY KEY,
        registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch((error) => {
      tableReady = null;
      throw error;
    });
  }

  return tableReady;
}

// GET /api/community/count
router.get('/count', async (req, res) => {
  try {
    await ensureTable();

    const result = await pool.query(`
      SELECT COUNT(*)::int AS count
      FROM registered_wallets
    `);

    res.json({
      success: true,
      count: result.rows[0].count
    });
  } catch (error) {
    console.error('Community count error:', error);
    res.status(500).json({
      success: false,
      error: 'Could not load registered wallets'
    });
  }
});

// POST /api/community/register
router.post('/register', async (req, res) => {
  try {
    await ensureTable();

    const wallet = String(req.body?.wallet || '').trim();

    if (!wallet || wallet.length > 64) {
      return res.status(400).json({
        success: false,
        error: 'Invalid wallet address'
      });
    }

    // Sprawdzenie, czy adres jest prawidłowym adresem Solana.
    let normalizedWallet;

    try {
      normalizedWallet = new PublicKey(wallet).toBase58();
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Invalid Solana wallet'
      });
    }

    const result = await pool.query(
      `INSERT INTO registered_wallets (wallet_address)
       VALUES ($1)
       ON CONFLICT (wallet_address) DO NOTHING
       RETURNING wallet_address`,
      [normalizedWallet]
    );

    const countResult = await pool.query(`
      SELECT COUNT(*)::int AS count
      FROM registered_wallets
    `);

    res.json({
      success: true,
      registered: result.rowCount === 1,
      count: countResult.rows[0].count
    });
  } catch (error) {
    console.error('Wallet registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Could not register wallet'
    });
  }
});

export default router;