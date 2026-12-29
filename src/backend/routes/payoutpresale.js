
import express from "express";
import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
} from "@solana/web3.js";
import {
  TOKEN_2022_PROGRAM_ID,
  getMint,
  getAssociatedTokenAddress,
  getAccount,
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
} from "@solana/spl-token";
import bs58 from "bs58";
import { randomUUID } from "crypto";
import { pool } from "../db.js";
import { keypair } from "../server.js";

const router = express.Router();

// ==========================================
// DAKDAK PRESALE - SOLANA MAINNET
// ==========================================

const RPC_URL = process.env.SOLANA_RPC_URL;

if (!RPC_URL) {
  throw new Error("Brak SOLANA_RPC_URL w zmiennych środowiskowych.");
}

const connection = new Connection(RPC_URL, "confirmed");

const TREASURY = new PublicKey(
  "F7uNRQwhj7xwHpN8vQLLQj9ihiMFcR4WhMrWCHsTCJwx"
);

const MINT = new PublicKey(
  "ZXw1PW6wcr4RgQBUQA91MgkhciLnFV3aB9zjkftdoTH"
);

const TOKEN_WALLET = new PublicKey(
  "2b1G8eG6yseX5uFMZwuCSoJ5sEUk4fCjaAUig4eYVF5d"
);

const DECIMALS = 9;
const PHASE_SOL_LAMPORTS = 85_000_000_000n;
const PHASE_TOKEN_RAW = 100_000_000n * 1_000_000_000n;
const MIN_PURCHASE_LAMPORTS = 1_000_000n; // 0.001 SOL
const RESERVATION_MINUTES = 10;

const TOKEN_PROGRAM = TOKEN_2022_PROGRAM_ID;

const TOTAL_SUPPLY_RAW = 1_000_000_000n * 1_000_000_000n;

async function getTokenWalletBalanceRaw() {
  const ata = await getAssociatedTokenAddress(
    MINT,
    TOKEN_WALLET,
    false,
    TOKEN_PROGRAM
  );

  const account = await getAccount(
    connection,
    ata,
    "confirmed",
    TOKEN_PROGRAM
  );

  return BigInt(account.amount.toString());
}

async function getSoldTokenRaw() {
  const balance = await getTokenWalletBalanceRaw();

  if (balance > TOTAL_SUPPLY_RAW) {
    throw new Error("Saldo Token Wallet przekracza początkową podaż.");
  }

  return TOTAL_SUPPLY_RAW - balance;
}

// 100 mln tokenów / 85 SOL.
// Wynik to jednostki bazowe tokena z 9 miejscami po przecinku.
function calculateTokenRaw(lamports) {
  return (BigInt(lamports) * 100_000_000n) / 85n;
}

function isValidSignature(signature) {
  try {
    const decoded = bs58.decode(signature);
    return decoded.length === 64;
  } catch {
    return false;
  }
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    error: message,
  });
}

// ==========================================
// DATABASE HELPERS
// ==========================================

async function releaseExpiredReservations(client) {
  const expired = await client.query(`
    SELECT
      COALESCE(SUM(lamports), 0)::text AS lamports,
      COALESCE(SUM(token_base_units), 0)::text AS tokens
    FROM presale_reservations
    WHERE status = 'reserved'
      AND expires_at <= NOW()
  `);

  const lamports = BigInt(expired.rows[0].lamports);
  const tokens = BigInt(expired.rows[0].tokens);

  if (lamports > 0n || tokens > 0n) {
    await client.query(`
      UPDATE presale_reservations
      SET status = 'expired',
          updated_at = NOW()
      WHERE status = 'reserved'
        AND expires_at <= NOW()
    `);

    await client.query(`
      UPDATE presale_state
      SET reserved_lamports = reserved_lamports - $1::bigint,
          reserved_token_base_units =
            reserved_token_base_units - $2::numeric,
          updated_at = NOW()
      WHERE id = 1
    `, [lamports.toString(), tokens.toString()]);
  }
}

// ==========================================
// GET /progress
// ==========================================

router.get("/progress", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        sold_lamports::text,
        reserved_lamports::text,
        reserved_token_base_units::text
      FROM presale_state
      WHERE id = 1
    `);

    if (!result.rows.length) {
      return sendError(res, 500, "Brak stanu presale w bazie.");
    }

    const state = result.rows[0];

    const soldLamports = BigInt(state.sold_lamports);
    const reservedLamports = BigInt(state.reserved_lamports);
    const reservedTokens = BigInt(state.reserved_token_base_units);

    // Sprzedaż liczona bezpośrednio z salda Token Wallet.
    const soldTokens = await getSoldTokenRaw();

    const usedPhaseTokens = soldTokens + reservedTokens;
    const remainingTokens =
      usedPhaseTokens >= PHASE_TOKEN_RAW
        ? 0n
        : PHASE_TOKEN_RAW - usedPhaseTokens;

    const remainingSolLamports =
  PHASE_SOL_LAMPORTS > soldLamports + reservedLamports
    ? PHASE_SOL_LAMPORTS - soldLamports - reservedLamports
    : 0n;

// Przeliczenie pozostałych tokenów fazy na odpowiadającą im kwotę SOL.
const remainingTokenLamports =
  (remainingTokens * 85n) / 100_000_000n;

const remainingLamports =
  remainingSolLamports < remainingTokenLamports
    ? remainingSolLamports
    : remainingTokenLamports;
    
    return res.json({
      success: true,
      phase: 1,
      targetSOL: "85",
      targetTokens: "100000000",
      totalSupply: "1000000000",
      tokenWalletBalance: (
        TOTAL_SUPPLY_RAW - soldTokens
      ).toString(),
      soldLamports: soldLamports.toString(),
      reservedLamports: reservedLamports.toString(),
      soldTokenBaseUnits: soldTokens.toString(),
      reservedTokenBaseUnits: reservedTokens.toString(),
      remainingLamports: remainingLamports.toString(),
      remainingTokenBaseUnits: remainingTokens.toString(),
    });
  } catch (err) {
    console.error("Presale progress error:", err);
    return sendError(res, 500, "Nie udało się pobrać stanu presale.");
  }
});

// ==========================================
// POST /reserve
// Body: { wallet, lamports }
// ==========================================

router.post("/reserve", async (req, res) => {
  const { wallet, lamports } = req.body || {};

  let buyer;

  try {
    buyer = new PublicKey(wallet);
  } catch {
    return sendError(res, 400, "Nieprawidłowy adres portfela.");
  }

  if (!buyer || buyer.toBase58() !== wallet) {
    return sendError(res, 400, "Nieprawidłowy adres portfela.");
  }

  if (
    typeof lamports !== "string" ||
    !/^[0-9]+$/.test(lamports)
  ) {
    return sendError(res, 400, "Kwota lamports musi być tekstem liczbowym.");
  }

  const amount = BigInt(lamports);

  if (amount < MIN_PURCHASE_LAMPORTS) {
    return sendError(res, 400, "Minimalny zakup wynosi 0.001 SOL.");
  }

  const tokenRaw = calculateTokenRaw(amount);

  if (tokenRaw <= 0n) {
    return sendError(res, 400, "Nieprawidłowa kwota zakupu.");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const stateResult = await client.query(`
      SELECT *
      FROM presale_state
      WHERE id = 1
      FOR UPDATE
    `);

    if (!stateResult.rows.length) {
      throw new Error("Brak stanu presale.");
    }

    await releaseExpiredReservations(client);

    const state = await client.query(`
      SELECT
        sold_lamports::text,
        sold_token_base_units::text,
        reserved_lamports::text,
        reserved_token_base_units::text
      FROM presale_state
      WHERE id = 1
    `);

    const row = state.rows[0];

    const usedLamports =
      BigInt(row.sold_lamports) + BigInt(row.reserved_lamports);

   const onChainSoldTokens = await getSoldTokenRaw();

const usedTokens =
  onChainSoldTokens +
  BigInt(row.reserved_token_base_units);

    if (
      usedLamports + amount > PHASE_SOL_LAMPORTS ||
      usedTokens + tokenRaw > PHASE_TOKEN_RAW
    ) {
      await client.query("ROLLBACK");
      return sendError(
        res,
        409,
        "Brak wystarczającej ilości tokenów w pierwszej fazie."
      );
    }

    const reservationId = randomUUID();

    await client.query(`
      INSERT INTO presale_reservations (
        id,
        buyer_wallet,
        lamports,
        token_base_units,
        status,
        expires_at
      )
      VALUES (
        $1,
        $2,
        $3::bigint,
        $4::numeric,
        'reserved',
        NOW() + INTERVAL '${RESERVATION_MINUTES} minutes'
      )
    `, [
      reservationId,
      buyer.toBase58(),
      amount.toString(),
      tokenRaw.toString(),
    ]);

    await client.query(`
      UPDATE presale_state
      SET reserved_lamports = reserved_lamports + $1::bigint,
          reserved_token_base_units =
            reserved_token_base_units + $2::numeric,
          updated_at = NOW()
      WHERE id = 1
    `, [amount.toString(), tokenRaw.toString()]);

    await client.query("COMMIT");

    return res.json({
      success: true,
      reservationId,
      wallet: buyer.toBase58(),
      lamports: amount.toString(),
      tokenBaseUnits: tokenRaw.toString(),
      expiresInMinutes: RESERVATION_MINUTES,
      treasury: TREASURY.toBase58(),
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Presale reserve error:", err.message);
    return sendError(res, 500, "Nie udało się zarezerwować zakupu.");
  } finally {
    client.release();
  }
});

// ==========================================
// VERIFY PAYMENT ON SOLANA
// ==========================================

async function verifyPayment(signature, buyer, expectedLamports) {
  const parsed = await connection.getParsedTransaction(signature, {
    commitment: "finalized",
    maxSupportedTransactionVersion: 0,
  });

  if (!parsed) {
    return { pending: true };
  }

  if (parsed.meta?.err) {
    return { valid: false, reason: "Transakcja SOL zakończyła się błędem." };
  }

  const keys = parsed.transaction.message.accountKeys;

  const buyerKey = keys.find(
    (entry) => entry.pubkey.toBase58() === buyer
  );

  if (!buyerKey || !buyerKey.signer) {
    return { valid: false, reason: "Kupujący nie podpisał transakcji." };
  }

  const transfers = parsed.transaction.message.instructions.filter(
    (instruction) =>
      instruction.program === "system" &&
      instruction.parsed?.type === "transfer" &&
      instruction.parsed?.info?.source === buyer &&
      instruction.parsed?.info?.destination === TREASURY.toBase58()
  );

  if (transfers.length !== 1) {
    return {
      valid: false,
      reason: "Nie znaleziono dokładnie jednej wpłaty do Treasury.",
    };
  }

  const actualLamports = BigInt(transfers[0].parsed.info.lamports);

  if (actualLamports !== BigInt(expectedLamports)) {
    return {
      valid: false,
      reason: "Kwota wpłaty nie zgadza się z rezerwacją.",
    };
  }

  return {
    valid: true,
    blockTime: parsed.blockTime,
  };
}

// ==========================================
// TOKEN PAYOUT
// ==========================================

async function prepareAndSendPayout(reservation) {
  const recipient = new PublicKey(reservation.buyer_wallet);

  if (!keypair.publicKey.equals(TOKEN_WALLET)) {
    throw new Error("Nieprawidłowy Token Wallet backendu.");
  }

  const mintInfo = await getMint(
    connection,
    MINT,
    "confirmed",
    TOKEN_PROGRAM
  );

  if (mintInfo.decimals !== DECIMALS) {
    throw new Error("Nieprawidłowa liczba miejsc dziesiętnych tokena.");
  }

  const senderATA = await getAssociatedTokenAddress(
    MINT,
    keypair.publicKey,
    false,
    TOKEN_PROGRAM
  );

  const recipientATA = await getAssociatedTokenAddress(
    MINT,
    recipient,
    false,
    TOKEN_PROGRAM
  );

  const amount = BigInt(reservation.token_base_units);

  const senderAccount = await getAccount(
    connection,
    senderATA,
    "confirmed",
    TOKEN_PROGRAM
  );

  if (senderAccount.amount < amount) {
    throw new Error("Niewystarczający zapas DAKDAK w Token Wallet.");
  }

  const transaction = new Transaction();

  try {
    await getAccount(
      connection,
      recipientATA,
      "confirmed",
      TOKEN_PROGRAM
    );
  } catch {
    transaction.add(
      createAssociatedTokenAccountInstruction(
        keypair.publicKey,
        recipientATA,
        recipient,
        MINT,
        TOKEN_PROGRAM
      )
    );
  }

  transaction.add(
    createTransferInstruction(
      senderATA,
      recipientATA,
      keypair.publicKey,
      amount,
      [],
      TOKEN_PROGRAM
    )
  );

  const latest = await connection.getLatestBlockhash("confirmed");

  transaction.feePayer = keypair.publicKey;
  transaction.recentBlockhash = latest.blockhash;
  transaction.sign(keypair);

  const rawTransaction = transaction.serialize({
    requireAllSignatures: true,
    verifySignatures: true,
  });

  const payoutSignature = bs58.encode(transaction.signature);

  // Zapisujemy podpis i podpisaną transakcję PRZED wysłaniem.
  // Dzięki temu ponowienie żądania nie tworzy nowej wypłaty.
  const saved = await pool.query(`
    UPDATE presale_reservations
    SET payout_signature = $1,
        payout_transaction = $2,
        status = 'payout_pending',
        updated_at = NOW()
    WHERE id = $3
      AND payout_signature IS NULL
    RETURNING id
  `, [
    payoutSignature,
    rawTransaction.toString("base64"),
    reservation.id,
  ]);

  if (!saved.rowCount) {
    throw new Error("Nie udało się bezpiecznie zapisać transakcji wypłaty.");
  }

  return broadcastSavedPayout(
    payoutSignature,
    rawTransaction.toString("base64")
  );
}

async function broadcastSavedPayout(signature, transactionBase64) {
  const raw = Buffer.from(transactionBase64, "base64");

  const actualSignature = await connection.sendRawTransaction(raw, {
    skipPreflight: false,
    maxRetries: 5,
  });

  if (actualSignature !== signature) {
    throw new Error("Podpis wysłanej wypłaty nie zgadza się z zapisanym.");
  }

  const confirmation = await connection.confirmTransaction(
    signature,
    "finalized"
  );

  if (confirmation.value.err) {
    throw new Error("Transakcja wypłaty DAKDAK zakończyła się błędem.");
  }

  await pool.query(`
    UPDATE presale_reservations
    SET status = 'paid',
        updated_at = NOW()
    WHERE payout_signature = $1
  `, [signature]);

  return signature;
}

// ==========================================
// POST /confirm
// Body: { reservationId, wallet, signature }
// ==========================================

router.post("/confirm", async (req, res) => {
  const { reservationId, wallet, signature } = req.body || {};

  if (
    typeof reservationId !== "string" ||
    typeof wallet !== "string" ||
    typeof signature !== "string" ||
    !isValidSignature(signature)
  ) {
    return sendError(res, 400, "Nieprawidłowe dane potwierdzenia.");
  }

  let buyer;

  try {
    buyer = new PublicKey(wallet);
  } catch {
    return sendError(res, 400, "Nieprawidłowy portfel kupującego.");
  }

  if (buyer.toBase58() !== wallet) {
    return sendError(res, 400, "Nieprawidłowy portfel kupującego.");
  }

  try {
    const existing = await pool.query(`
      SELECT *
      FROM presale_reservations
      WHERE id = $1
    `, [reservationId]);

    if (!existing.rows.length) {
      return sendError(res, 404, "Nie znaleziono rezerwacji.");
    }

    let reservation = existing.rows[0];

    if (reservation.buyer_wallet !== wallet) {
      return sendError(res, 403, "Rezerwacja należy do innego portfela.");
    }

    if (
      reservation.payment_signature &&
      reservation.payment_signature !== signature
    ) {
      return sendError(res, 409, "Do tej rezerwacji przypisano inną płatność.");
    }

    // Jeśli wypłata już ma zapisany podpis, nie tworzymy nowej.
    if (reservation.payout_signature) {
      if (reservation.status === "paid") {
        return res.json({
          success: true,
          status: "paid",
          paymentSignature: reservation.payment_signature,
          payoutSignature: reservation.payout_signature,
        });
      }

      const savedTransaction = reservation.payout_transaction;

      if (!savedTransaction) {
        return sendError(
          res,
          409,
          "Wypłata wymaga ręcznej weryfikacji."
        );
      }

      try {
        const status = await connection.getSignatureStatuses(
          [reservation.payout_signature],
          { searchTransactionHistory: true }
        );

        const knownStatus = status.value[0];

        if (knownStatus?.confirmationStatus === "finalized") {
          if (knownStatus.err) {
            return sendError(
              res,
              409,
              "Zapisana transakcja wypłaty zakończyła się błędem. Wymagana weryfikacja."
            );
          }

          await pool.query(`
            UPDATE presale_reservations
            SET status = 'paid', updated_at = NOW()
            WHERE id = $1
          `, [reservationId]);

          return res.json({
            success: true,
            status: "paid",
            paymentSignature: reservation.payment_signature,
            payoutSignature: reservation.payout_signature,
          });
        }

        if (knownStatus) {
          return res.status(202).json({
            success: true,
            status: "payout_pending",
            message: "Wypłata DAKDAK oczekuje na finalizację.",
          });
        }

        // Ponawiamy dokładnie tę samą podpisaną transakcję.
        const sentSignature = await connection.sendRawTransaction(
          Buffer.from(savedTransaction, "base64"),
          {
            skipPreflight: false,
            maxRetries: 5,
          }
        );

        if (sentSignature !== reservation.payout_signature) {
          throw new Error("Niezgodny podpis ponowionej wypłaty.");
        }

        const confirmation = await connection.confirmTransaction(
          sentSignature,
          "finalized"
        );

        if (confirmation.value.err) {
          throw new Error("Wypłata zakończyła się błędem.");
        }

        await pool.query(`
          UPDATE presale_reservations
          SET status = 'paid', updated_at = NOW()
          WHERE id = $1
        `, [reservationId]);

        return res.json({
          success: true,
          status: "paid",
          paymentSignature: reservation.payment_signature,
          payoutSignature: sentSignature,
        });
      } catch (err) {
        console.error("Payout retry error:", err.message);

        return res.status(202).json({
          success: true,
          status: "payout_pending",
          message: "Wypłata wymaga ponownego sprawdzenia. Nie wysyłaj kolejnej płatności.",
        });
      }
    }

    // Weryfikacja płatności na Solanie.
    const payment = await verifyPayment(
      signature,
      wallet,
      reservation.lamports
    );

    if (payment.pending) {
      return res.status(202).json({
        success: true,
        status: "payment_pending",
        message: "Płatność oczekuje na finalizację Solana.",
      });
    }

    if (!payment.valid) {
      return sendError(res, 400, payment.reason);
    }

    // Transakcja musi pochodzić z okresu ważności rezerwacji.
    if (
      payment.blockTime &&
      Math.floor(new Date(reservation.expires_at).getTime() / 1000) <
        payment.blockTime
    ) {
      return sendError(res, 400, "Rezerwacja wygasła przed wykonaniem płatności.");
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      await client.query(`
        SELECT id
        FROM presale_state
        WHERE id = 1
        FOR UPDATE
      `);

      const locked = await client.query(`
        SELECT *
        FROM presale_reservations
        WHERE id = $1
        FOR UPDATE
      `, [reservationId]);

      if (!locked.rows.length) {
        throw new Error("Rezerwacja nie istnieje.");
      }

      reservation = locked.rows[0];

      if (reservation.payment_signature &&
          reservation.payment_signature !== signature) {
        throw new Error("Rezerwacja ma już inny podpis płatności.");
      }

      if (reservation.status === "reserved") {
        await client.query(`
          UPDATE presale_state
          SET reserved_lamports = reserved_lamports - $1::bigint,
              reserved_token_base_units =
                reserved_token_base_units - $2::numeric,
              sold_lamports = sold_lamports + $1::bigint,
              sold_token_base_units =
                sold_token_base_units + $2::numeric,
              updated_at = NOW()
          WHERE id = 1
        `, [
          reservation.lamports,
          reservation.token_base_units,
        ]);

        await client.query(`
          UPDATE presale_reservations
          SET status = 'payout_pending',
              payment_signature = $1,
              updated_at = NOW()
          WHERE id = $2
        `, [signature, reservationId]);
      } else if (
        reservation.payment_signature !== signature
      ) {
        throw new Error("Nieprawidłowy status rezerwacji.");
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }

    const refreshed = await pool.query(`
      SELECT *
      FROM presale_reservations
      WHERE id = $1
    `, [reservationId]);

    reservation = refreshed.rows[0];

    // Wykonanie wypłaty.
    const payoutSignature = await prepareAndSendPayout(reservation);

    return res.json({
      success: true,
      status: "paid",
      paymentSignature: signature,
      payoutSignature,
      wallet,
      tokenBaseUnits: reservation.token_base_units,
    });

  } catch (err) {
    console.error("Presale confirm error:", err.message);

    await pool.query(`
      UPDATE presale_reservations
      SET failure_reason = $1,
          updated_at = NOW()
      WHERE id = $2
        AND status != 'paid'
    `, [
      err.message.slice(0, 1000),
      reservationId,
    ]).catch(() => {});

    return sendError(
      res,
      500,
      "Płatność została zweryfikowana lub wymaga sprawdzenia. Nie wysyłaj ponownie SOL. Skontaktuj się z obsługą, jeśli tokeny nie dotarły."
    );
  }
});

export default router;
