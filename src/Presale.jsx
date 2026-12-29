
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import "./Presale.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:10000"
).replace(/\/$/, "");

const TREASURY_ADDRESS =
  "F7uNRQwhj7xwHpN8vQLLQj9ihiMFcR4WhMrWCHsTCJwx";

const TOKEN_LOGO =
  "https://gateway.pinata.cloud/ipfs/bafybeiey3sz76v2otmcm3xsygukc6dzfjxshncyoi3k3zv4fiqz3h23a3i";

const PHASE_SOL = 85n;
const PHASE_TOKENS = 100_000_000n;
const LAMPORTS_PER_SOL = 1_000_000_000n;
const TOKEN_SCALE = 1_000_000_000n;
const MIN_LAMPORTS = 1_000_000n;

function parseSolToLamports(value) {
  const normalized = String(value).trim().replace(",", ".");

  if (!/^\d+(\.\d{1,9})?$/.test(normalized)) {
    throw new Error("Enter a valid SOL amount with up to 9 decimal places.");
  }

  const [whole, fraction = ""] = normalized.split(".");

  return (
    BigInt(whole) * LAMPORTS_PER_SOL +
    BigInt((fraction + "000000000").slice(0, 9))
  );
}

function formatInteger(value) {
  return new Intl.NumberFormat("en-US").format(Number(value));
}

function formatTokenAmount(raw) {
  const value = BigInt(raw || "0");
  const whole = value / TOKEN_SCALE;
  const fraction = (value % TOKEN_SCALE)
    .toString()
    .padStart(9, "0")
    .replace(/0+$/, "");

  return `${formatInteger(whole)}${fraction ? `.${fraction}` : ""}`;
}

function formatSol(lamports) {
  const value = BigInt(lamports || "0");
  const whole = value / LAMPORTS_PER_SOL;
  const fraction = (value % LAMPORTS_PER_SOL)
    .toString()
    .padStart(9, "0")
    .replace(/0+$/, "");

  return `${whole}${fraction ? `.${fraction}` : ""}`;
}

function getTokenPreview(lamports) {
  return (
    (lamports * PHASE_TOKENS * TOKEN_SCALE) /
    (PHASE_SOL * LAMPORTS_PER_SOL)
  );
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok && response.status !== 202) {
    throw new Error(data.error || `Server error: ${response.status}`);
  }

  return data;
}

export default function Presale({ connection, address }) {
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [showDetails, setShowDetails] = useState(false);

  const [paymentSignature, setPaymentSignature] = useState("");
  const [payoutSignature, setPayoutSignature] = useState("");

  const [progress, setProgress] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState(false);

  const lamports = useMemo(() => {
    try {
      if (!amount.trim()) return null;
      return parseSolToLamports(amount);
    } catch {
      return null;
    }
  }, [amount]);

  const validAmount =
    lamports !== null && lamports >= MIN_LAMPORTS;

  const previewTokens = validAmount
    ? getTokenPreview(lamports)
    : 0n;

  const soldRaw = BigInt(progress?.soldTokenBaseUnits || "0");
  const reservedRaw = BigInt(progress?.reservedTokenBaseUnits || "0");

  const soldAndReserved = soldRaw + reservedRaw;

  const progressPercent = Math.min(
    100,
    Number(
      (soldAndReserved * 10_000n) /
      (PHASE_TOKENS * TOKEN_SCALE)
    ) / 100
  );

  const remainingLamports = progress
    ? BigInt(progress.remainingLamports || "0")
    : null;

  const phaseFull =
    progress !== null &&
    remainingLamports !== null &&
    remainingLamports <= 0n;

  const fetchProgress = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/payoutpresale/progress`,
        { cache: "no-store" }
      );

      const data = await readJson(response);

      if (!data.success) {
        throw new Error(data.error || "Could not load presale progress.");
      }

      setProgress(data);
      setProgressError(false);
    } catch (error) {
      console.error("DakDak presale progress:", error);
      setProgressError(true);
    } finally {
      setLoadingProgress(false);
    }
  }, []);

  useEffect(() => {
    fetchProgress();

    const interval = setInterval(fetchProgress, 15000);

    return () => clearInterval(interval);
  }, [fetchProgress]);

  const setStatus = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleBuy = async () => {
    if (busy) return;

    if (!address) {
      setStatus("Connect your Phantom wallet to join the presale.", "error");
      return;
    }

    if (!connection) {
      setStatus("Wallet connection is not ready. Please try again.", "error");
      return;
    }

    if (loadingProgress || progressError || !progress) {
      setStatus(
        "Presale availability is currently unavailable. Please try again shortly.",
        "error"
      );
      return;
    }

    if (!validAmount) {
      setStatus(
        "Enter at least 0.001 SOL. Maximum precision: 9 decimal places.",
        "error"
      );
      return;
    }

    if (phaseFull) {
      setStatus("Phase 1 is sold out.", "error");
      return;
    }

    if (remainingLamports !== null && lamports > remainingLamports) {
      setStatus(
        `Only ${formatSol(remainingLamports)} SOL remains available, including active reservations.`,
        "error"
      );
      return;
    }

    const provider = window.phantom?.solana || window.solana;

    if (!provider?.signTransaction) {
      setStatus(
        "Phantom wallet was not detected. Open this page in a supported browser.",
        "error"
      );
      return;
    }

    let reservationId = null;
    let sentSignature = "";

    setBusy(true);
    setPaymentSignature("");
    setPayoutSignature("");

    setStatus("Step 1 of 3 — Reserving your DAKDAK allocation...", "info");

    try {
      const buyer = new PublicKey(address);
      const treasury = new PublicKey(TREASURY_ADDRESS);

      // STEP 1 — Reserve allocation in the backend.
      const reserveResponse = await fetch(
        `${API_URL}/api/payoutpresale/reserve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wallet: buyer.toBase58(),
            lamports: lamports.toString(),
          }),
        }
      );

      const reservation = await readJson(reserveResponse);

      if (!reservation.success || !reservation.reservationId) {
        throw new Error(
          reservation.error || "Could not reserve your allocation."
        );
      }

      reservationId = reservation.reservationId;

      setStatus("Step 2 of 3 — Confirm the SOL payment in Phantom.", "info");

      // STEP 2 — Send SOL to the presale Treasury.
      const {
        blockhash,
        lastValidBlockHeight
      } = await connection.getLatestBlockhash("confirmed");

      const transaction = new Transaction({
        feePayer: buyer,
        recentBlockhash: blockhash,
      }).add(
        SystemProgram.transfer({
          fromPubkey: buyer,
          toPubkey: treasury,
          lamports: Number(lamports),
        })
      );

      const signedTransaction = await provider.signTransaction(transaction);

      sentSignature = await connection.sendRawTransaction(
        signedTransaction.serialize(),
        {
          skipPreflight: false,
          maxRetries: 5,
        }
      );

      setPaymentSignature(sentSignature);

      setStatus(
        "SOL transaction submitted. Waiting for final confirmation...",
        "info"
      );

      const confirmation = await connection.confirmTransaction(
        {
          signature: sentSignature,
          blockhash,
          lastValidBlockHeight,
        },
        "finalized"
      );

      if (confirmation.value.err) {
        throw new Error(
          "The SOL transaction failed on-chain. Check your wallet before trying again."
        );
      }

      // STEP 3 — Backend verifies payment and sends DAKDAK.
      setStatus(
        "Step 3 of 3 — Payment confirmed. Verifying your purchase and sending DAKDAK...",
        "info"
      );

      const confirmResponse = await fetch(
        `${API_URL}/api/payoutpresale/confirm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reservationId,
            wallet: buyer.toBase58(),
            signature: sentSignature,
          }),
        }
      );

      const result = await readJson(confirmResponse);

      if (result.payoutSignature) {
        setPayoutSignature(result.payoutSignature);
      }

      if (result.status === "paid") {
        setStatus(
          `Purchase complete! ${formatTokenAmount(previewTokens)} DAKDAK has been sent to your wallet.`,
          "success"
        );
      } else {
        setStatus(
          "Your payment was submitted. Token delivery is being confirmed. Do not send SOL again.",
          "pending"
        );
      }

      await fetchProgress();
    } catch (error) {
      console.error("DakDak purchase:", error);

      if (sentSignature) {
        setStatus(
          `Your SOL transaction was submitted (${sentSignature.slice(0, 10)}...). Do NOT send SOL again. Contact support with your transaction signature if delivery has not completed.`,
          "pending"
        );
      } else {
        setStatus(
          error.message || "Purchase could not be completed.",
          "error"
        );
      }

      await fetchProgress();
    } finally {
      setBusy(false);
    }
  };

  const purchaseDisabled =
    busy ||
    phaseFull ||
    loadingProgress ||
    progressError ||
    !progress;

return (
  <main className="dakdak-presale">
    <div className="dakdak-bg-glow dakdak-bg-glow-one" />
    <div className="dakdak-bg-glow dakdak-bg-glow-two" />

    <section className="dakdak-compact">

      {/* HEADER */}
      <header className="dakdak-header">
        <a className="dakdak-brand" href="#dakdak-presale">
          <img src={TOKEN_LOGO} alt="DakDak logo" />
          <span>DAK<span>DAK</span></span>
        </a>

        <div className="dakdak-live">
          <span className="dakdak-live-dot" />
          PHASE 01
        </div>
      </header>

      {/* COMPACT HERO */}
      <section className="dakdak-hero" id="dakdak-presale">
        <div className="dakdak-hero-copy">
          <div className="dakdak-eyebrow">
            SOLANA TOKEN-2022
          </div>

          <h1>
            THE DUCK
            <br />
            <span>IS HERE.</span>
          </h1>

          <p>
            Get in early. Join the DakDak community.
          </p>

          <div className="dakdak-hero-tags">
            <span>BUILT ON SOLANA</span>
            <span>EARLY ACCESS</span>
          </div>
        </div>

        <div className="dakdak-mascot-wrap">
          <div className="dakdak-mascot-ring" />
          <div className="dakdak-mascot-halo" />

          <img
            src={TOKEN_LOGO}
            alt="DakDak mascot"
            className="dakdak-mascot"
          />

          <div className="dakdak-float-label dakdak-float-one">
            QUACK!
          </div>

          <div className="dakdak-float-label dakdak-float-two">
            DAKDAK
          </div>
        </div>
      </section>

      {/* SALE CARD */}
      <section className="dakdak-sale-card">

        <div className="dakdak-sale-heading">
          <div>
            <span className="dakdak-section-kicker">
              THE FIRST WAVE
            </span>
            <h2>DAKDAK PRESALE</h2>
          </div>

          <span className={`dakdak-status ${phaseFull ? "sold-out" : ""}`}>
            <span className="dakdak-live-dot" />
            {phaseFull ? "SOLD OUT" : "LIVE"}
          </span>
        </div>

        {/* PROGRESS */}
        <div className="dakdak-progress-info">
          <div className="dakdak-progress-heading">
            <span>SALE PROGRESS</span>
            <strong>
              {loadingProgress
                ? "Loading..."
                : progressError
                  ? "Unavailable"
                  : `${progressPercent.toFixed(2)}%`}
            </strong>
          </div>

          <div
            className="dakdak-progress-track"
            role="progressbar"
            aria-label="Presale progress"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={progressPercent}
          >
            <div
              className="dakdak-progress-value"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="dakdak-progress-bottom">
            <span>
              {loadingProgress
                ? "Loading live data..."
                : progressError
                  ? "Progress unavailable"
                  : `${formatTokenAmount(soldRaw)} sold`}
            </span>
            <span>100M DAKDAK</span>
          </div>

          <div className="dakdak-reserved-note">
            Progress includes active reservations.
          </div>
        </div>

        {/* BUY AREA */}
        <div className="dakdak-buy-panel">
          <div className="dakdak-buy-panel-heading">
            <div>
              <span className="dakdak-section-kicker">
                YOUR EARLY ACCESS
              </span>
              <h3>Get your DAKDAK.</h3>
            </div>

            <div className="dakdak-mini-logo">
              <img src={TOKEN_LOGO} alt="" />
            </div>
          </div>

          <label htmlFor="dakdak-amount">
            YOU PAY
          </label>

          <div className="dakdak-amount-input">
            <input
              id="dakdak-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              disabled={busy || phaseFull}
              onChange={(event) => {
                setAmount(event.target.value.replace(",", "."));
                setMessage("");
              }}
            />
            <span>SOL</span>
          </div>

          <div className="dakdak-minimum">
            Minimum purchase: 0.001 SOL
          </div>

          <div className="dakdak-receive">
            <div>
              <span>YOU RECEIVE</span>
              <strong>
                {validAmount
                  ? formatTokenAmount(previewTokens)
                  : "0"}
              </strong>
            </div>
            <span className="dakdak-token-symbol">DAKDAK</span>
          </div>

          {phaseFull && (
            <div className="dakdak-inline-warning">
              Phase 1 is sold out.
            </div>
          )}

          {progressError && (
            <div className="dakdak-inline-warning">
              Presale data is temporarily unavailable.
            </div>
          )}

          <button
            type="button"
            className={`dakdak-buy-button ${busy ? "is-busy" : ""}`}
            onClick={handleBuy}
            disabled={purchaseDisabled}
          >
            <span className="dakdak-button-shine" />

            <span className="dakdak-button-content">
              {busy ? (
                <>
                  <span className="dakdak-spinner" />
                  PROCESSING...
                </>
              ) : (
                <>
                  BUY NOW
                  <span className="dakdak-button-arrow">↗</span>
                </>
              )}
            </span>
          </button>

          <div className="dakdak-secure-note">
            <span>◆</span>
            Secure on-chain payment via Phantom
          </div>

          {message && (
            <div
              className={`dakdak-message dakdak-message-${messageType}`}
              role="status"
              aria-live="polite"
            >
              {message}
            </div>
          )}

          {paymentSignature && (
            <a
              className="dakdak-transaction-link"
              href={`https://solscan.io/tx/${paymentSignature}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View SOL payment on Solscan ↗
            </a>
          )}

          {payoutSignature && (
            <a
              className="dakdak-transaction-link"
              href={`https://solscan.io/tx/${payoutSignature}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View DAKDAK delivery on Solscan ↗
            </a>
          )}
        </div>

        {/* EXPANDABLE DETAILS */}
        <button
          type="button"
          className="dakdak-details-toggle"
          aria-expanded={showDetails}
          aria-controls="dakdak-details"
          onClick={() => setShowDetails((current) => !current)}
        >
          <span>
            {showDetails ? "HIDE DETAILS" : "EXPLORE PRESALE DETAILS"}
          </span>
          <span className={`dakdak-chevron ${showDetails ? "open" : ""}`}>
           ⌄
          </span>
        </button>

        {showDetails && (
          <div className="dakdak-details" id="dakdak-details">
            <div className="dakdak-detail-grid">
              <div className="dakdak-detail-item">
                <span>PHASE TARGET</span>
                <strong>85 SOL</strong>
              </div>

              <div className="dakdak-detail-item">
                <span>PHASE ALLOCATION</span>
                <strong>100,000,000</strong>
              </div>

              <div className="dakdak-detail-item">
                <span>TOTAL SUPPLY</span>
                <strong>1,000,000,000</strong>
              </div>

              <div className="dakdak-detail-item">
                <span>NETWORK</span>
                <strong>Solana</strong>
              </div>
            </div>

            <div className="dakdak-detail-rate">
              <span>PHASE 1 TOKEN RATE</span>
              <strong>1 SOL = 1,176,470.588235294 DAKDAK</strong>
            </div>

            <div className="dakdak-how">
              <h3>HOW TO JOIN</h3>

              <div className="dakdak-steps">
                <div className="dakdak-step">
                  <span>01</span>
                  <div>
                    <strong>CONNECT</strong>
                    <p>Connect your Phantom wallet.</p>
                  </div>
                </div>

                <div className="dakdak-step">
                  <span>02</span>
                  <div>
                    <strong>BUY</strong>
                    <p>Enter your SOL amount and approve the payment.</p>
                  </div>
                </div>

                <div className="dakdak-step">
                  <span>03</span>
                  <div>
                    <strong>RECEIVE</strong>
                    <p>DAKDAK is delivered after payment verification.</p>
                  </div>
                </div>
              </div>
            </div>

            <p className="dakdak-detail-footnote">
              Always verify the transaction in your wallet and on Solscan.
              Never share your wallet recovery phrase or private key.
            </p>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="dakdak-footer">
        <span>◆ DAKDAK</span>
        <span>POWERED BY SOLANA</span>
        <span>PHASE 01 · 2026</span>
      </footer>

    </section>
  </main>
);
}
