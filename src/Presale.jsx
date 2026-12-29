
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

      <section className="dakdak-shell">

        <header className="dakdak-topbar">
          <a className="dakdak-brand" href="#dakdak-presale">
            <img src={TOKEN_LOGO} alt="DakDak logo" />
            <span>DAK<span>DAK</span></span>
          </a>

          <div className="dakdak-live">
            <span className="dakdak-live-dot" />
            PRESALE PHASE 1
          </div>
        </header>

        <section className="dakdak-hero" id="dakdak-presale">
          <div className="dakdak-hero-copy">
            <div className="dakdak-eyebrow">
              <span>THE NEXT BIG THING</span>
              <span className="dakdak-eyebrow-line" />
              SOLANA TOKEN-2022
            </div>

            <h1>
              MAKE WAY.
              <br />
              <span>DAKDAK</span>
              <br />
              IS HERE.
            </h1>

            <p className="dakdak-hero-description">
              Get in early. Join the community. Be part of the DakDak journey.
            </p>

            <div className="dakdak-hero-tags">
              <span>Built on Solana</span>
              <span>Phase 1</span>
              <span>9 Decimals</span>
            </div>
          </div>

          <div className="dakdak-mascot-wrap">
            <div className="dakdak-mascot-ring" />
            <div className="dakdak-mascot-halo" />

            <img
              src={TOKEN_LOGO}
              alt="DakDak token"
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

        <section className="dakdak-sale-card">
          <div className="dakdak-sale-heading">
            <div>
              <span className="dakdak-section-kicker">EARLY ACCESS</span>
              <h2>PHASE 01 <span>— THE FIRST WAVE</span></h2>
            </div>

            <div className="dakdak-phase-status">
              <span className="dakdak-live-dot" />
              {phaseFull ? "SOLD OUT" : "ACTIVE"}
            </div>
          </div>

          <div className="dakdak-progress-info">
            <div className="dakdak-progress-heading">
              <span>PHASE PROGRESS</span>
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
                  ? "Fetching live data..."
                  : progressError
                    ? "Could not load presale data"
                    : `${formatTokenAmount(soldRaw)} DAKDAK sold`}
              </span>

              <span>100,000,000 DAKDAK</span>
            </div>

            <div className="dakdak-reserved-note">
              Includes active reservations to prevent overselling.
            </div>
          </div>

          <div className="dakdak-stats">
            <div className="dakdak-stat">
              <span>PHASE TARGET</span>
              <strong>85 SOL</strong>
            </div>

            <div className="dakdak-stat">
              <span>TOKEN ALLOCATION</span>
              <strong>100M</strong>
            </div>

            <div className="dakdak-stat">
              <span>TOTAL SUPPLY</span>
              <strong>1 BILLION</strong>
            </div>
          </div>

          <div className="dakdak-divider" />

          <div className="dakdak-buy-layout">
            <div className="dakdak-buy-intro">
              <span className="dakdak-section-kicker">DON'T MISS OUT</span>

              <h2>
                GET YOUR
                <br />
                <span>DAKDAK.</span>
              </h2>

              <p>
                Enter your SOL amount and see exactly how many DAKDAK tokens
                you will receive.
              </p>

              <div className="dakdak-rate">
                <span>PHASE 1 RATE</span>
                <strong>1 SOL = 1,176,470.588235294 DAKDAK</strong>
              </div>
            </div>

            <div className="dakdak-buy-panel">
              <label htmlFor="dakdak-amount">YOU PAY</label>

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
          </div>
        </section>

        <section className="dakdak-how">
          <div className="dakdak-how-heading">
            <span className="dakdak-section-kicker">
              SIMPLE. TRANSPARENT. ON-CHAIN.
            </span>

            <h2>
              HOW TO <span>JOIN</span>
            </h2>
          </div>

          <div className="dakdak-steps">
            <article className="dakdak-step">
              <span className="dakdak-step-number">01</span>
              <div className="dakdak-step-icon">◈</div>
              <h3>CONNECT</h3>
              <p>Connect your Phantom wallet to the presale.</p>
            </article>

            <article className="dakdak-step">
              <span className="dakdak-step-number">02</span>
              <div className="dakdak-step-icon">↗</div>
              <h3>BUY</h3>
              <p>Choose your SOL amount and approve the payment.</p>
            </article>

            <article className="dakdak-step">
              <span className="dakdak-step-number">03</span>
              <div className="dakdak-step-icon">✓</div>
              <h3>RECEIVE</h3>
              <p>Your DAKDAK tokens are sent after payment verification.</p>
            </article>
          </div>
        </section>

        <footer className="dakdak-footer">
          <div className="dakdak-footer-brand">
            <img src={TOKEN_LOGO} alt="" />
            <strong>DAKDAK</strong>
          </div>

          <span>POWERED BY SOLANA</span>
          <span>PHASE 1 · 2026</span>
        </footer>

      </section>
    </main>
  );
}
