import React, { useState, useEffect } from "react";
import { PublicKey, Connection, Transaction, SystemProgram } from "@solana/web3.js";
import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import "./Presale.css";
import { getAssociatedTokenAddress } from "@solana/spl-token";

const TOKENS_PER_SOL = 1_176_470; // Phase 1: 100M INSTANT za 85 SOL → 1 SOL = 1,176_470 INSTANT
const PHASE_1_TOTAL_TOKENS = 100_000_000; // 10% z 1B
const PHASE_1_TARGET_SOL = 85;

// Zmieniłem RPC na oficjalne publiczne Solana – nie wymaga API key i nie daje 403
const publicConnection = new Connection(
  "https://mainnet.helius-rpc.com/?api-key=20197e39-1d7d-4b77-b6a5-6594c59b0b46",
  "confirmed"
);

export default function Presale({ connection, address }) {
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [rewarding, setRewarding] = useState(false);
  const [txLink, setTxLink] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progress, setProgress] = useState(0);
  const [soldTokens, setSoldTokens] = useState(0);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:10000";
  const PRESALE_WALLET = new PublicKey("9atm8Zw3AQ861RQAWWysAL5wLkbLLAwad9ZtFyjimfRi");

  // Obliczanie ile tokenów za podaną kwotę SOL
  const tokensToReceive = amount ? Math.floor(parseFloat(amount) * TOKENS_PER_SOL) : 0;

  // Formatowanie dużych liczb
  const formatNumber = (num) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  // --- wysyłka SOL (bez zmian) ---
  const sendSol = async (lamports) => {
    if (!address) throw new Error("No wallet connected");

    const senderPublicKey = new PublicKey(address);
    const { blockhash } = await connection.getLatestBlockhash();

    const transaction = new Transaction({
      recentBlockhash: blockhash,
      feePayer: senderPublicKey,
    }).add(
      SystemProgram.transfer({
        fromPubkey: senderPublicKey,
        toPubkey: PRESALE_WALLET,
        lamports,
      })
    );

    setSending(true);
    try {
      const signedTx = await window.solana.signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTx.serialize(), {
        skipPreflight: false,
      });
      await confirmTransactionWithTimeout(connection, txid, 60000);
      return txid;
    } finally {
      setSending(false);
    }
  };

  const confirmTransactionWithTimeout = async (connection, txid, timeout = 60000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const status = await connection.getSignatureStatus(txid, { searchTransactionHistory: true });
      if (status?.value?.confirmationStatus === "confirmed" || status?.value?.confirmationStatus === "finalized") {
        return;
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    throw new Error("Transaction confirmation timed out.");
  };

  // --- payout tokenów ---
  const rewardTokens = async (solAmount) => {
    if (!address || rewarding) return;

    setRewarding(true);
    setTxLink("");

    try {
      const response = await fetch(`${API_URL}/api/payoutpresale`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: address, solAmount }),
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data = await response.json();

      if (data.success) {
        const solscanUrl = `https://solscan.io/tx/${data.txid}`;
        setTxLink(solscanUrl);
        setMessage(
          `✅ Presale completed!\nYou received ${formatNumber(data.tokensSent)} $INSTANT tokens.\nView transaction below.`
        );
      } else {
        setMessage("❌ Token reward failed. Contact support if issue persists.");
      }
    } catch (err) {
      console.error("Reward error:", err);
      setMessage("❌ Error sending tokens. Try again.");
    } finally {
      setTimeout(() => setRewarding(false), 2000);
    }
  };

  // --- handle buy ---
  const handlePresale = async () => {
    if (!address) {
      setMessage("Please connect your wallet.");
      return;
    }

    const solAmount = parseFloat(amount);
    if (isNaN(solAmount) || solAmount <= 0) {
      setMessage("Enter a valid SOL amount.");
      return;
    }

    try {
      setMessage("⏳ Sending SOL to presale...");
      setTxLink("");

      const lamports = solAmount * 1_000_000_000;
      const txid = await sendSol(lamports);

      setMessage(`✅ SOL sent! Tx: ${txid.slice(0, 8)}...\n⏳ Sending your $INSTANT tokens...`);
      await rewardTokens(solAmount);
    } catch (err) {
      console.error("Presale error:", err);
      setMessage("❌ Transaction failed. Check your balance and try again.");
    }
  };

  // --- progress fazy 1 ---
  useEffect(() => {
    const fetchProgress = async () => {
      setLoadingProgress(true);

      try {
        const bossWallet = new PublicKey("GvsBqGfzrbE4j4hkbUCppJPfMfejWwpJzkGD8UuQcRZr");
        const mint = new PublicKey("DWPLeuggJtGAJ4dGLXnH94653f1xGE1Nf9TVyyiR5U35");

        const tokenAccounts = await publicConnection.getTokenAccountsByOwner(bossWallet, {
          mint: mint,
          programId: TOKEN_2022_PROGRAM_ID,
        });

        let remainingBalance = 0;

        if (tokenAccounts.value.length > 0) {
          for (const acc of tokenAccounts.value) {
            const accountInfo = await publicConnection.getTokenAccountBalance(
              acc.pubkey,
              "confirmed",
              TOKEN_2022_PROGRAM_ID
            );
            remainingBalance += parseFloat(accountInfo.value.uiAmount || 0);
          }
          console.log("Saldo BOSS (z wszystkich ATA):", remainingBalance);
        } else {
          console.warn("Brak ATA dla $INSTANT na portfelu BOSS – saldo = 0");
          remainingBalance = 0;
        }

        const sold = PHASE_1_TOTAL_TOKENS - remainingBalance;

        setSoldTokens(Math.max(0, sold));
        const percent = (sold / PHASE_1_TOTAL_TOKENS) * 100;
        setProgress(Math.min(100, percent));
      } catch (error) {
        console.error("Błąd pobierania progress presale:", error);
        setSoldTokens(0);
        setProgress(0);
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProgress();
    const interval = setInterval(fetchProgress, 20000); // co 20 sekund

    return () => clearInterval(interval);
  }, []); // pusta tablica – działa zawsze

  return (
    <div className="presale-container">
      <h2 className="presale-main-title">Presale Phase 1</h2>

      <div className="presale-header">
  <div className="presale-header-section presale-logo-section">
    <img
      src="https://scarlet-cheap-marsupial-682.mypinata.cloud/ipfs/bafybeiaw3fxz3zhsmwpdsl2gxwc2a6sikj6aci4bpzrwdxi5bhsltadwvi"
      alt="$INSTANT Logo"
      className="presale-token-logo"
    />
    <div>
      <h3 className="presale-header-title">INSTANT</h3>
      <p className="presale-header-subtitle">Q1 2026</p>
    </div>
  </div>

  <div className="presale-header-section presale-logo-section">
    <div className="presale-token-placeholder">?</div>
    <div>
      <h3 className="presale-header-title">X</h3>
      <p className="presale-header-subtitle">Q2 2026</p>
    </div>
  </div>

  <div className="presale-header-section presale-logo-section">
    <div className="presale-token-placeholder">?</div>
    <div>
      <h3 className="presale-header-title">X</h3>
      <p className="presale-header-subtitle">Q3 2026</p>
    </div>
  </div>
</div>

      <div className="presale-price-info">
        <p>
          <strong>Price:</strong> 1 SOL = {formatNumber(TOKENS_PER_SOL)} $INSTANT
        </p>
        {amount && tokensToReceive > 0 && (
          <p className="presale-receive-preview">
            You will receive: <strong>{formatNumber(tokensToReceive)} $INSTANT</strong>
          </p>
        )}
      </div>

      <input
        type="number"
        step="0.0001"
        min="0.001"
        placeholder="Enter SOL amount (min. 0.001)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="presale-input"
      />

      <div className="presale-buy-wrapper">
        <button
          onClick={handlePresale}
          disabled={sending || rewarding || !amount}
          className="presale-buy"
        >
          {sending ? "Sending SOL..." : rewarding ? "Sending Tokens..." : "Buy $INSTANT Now"}
        </button>
      </div>

      {message && <p className="presale-message">{message}</p>}
      {txLink && (
        <a href={txLink} target="_blank" rel="noopener noreferrer" className="presale-tx-link">
          View Transaction on Solscan
        </a>
      )}

      <div className="presale-phase-info">
        <h4 className="presale-phase-title">Phase 1 – Active</h4>
        <p className="presale-phase-details">
          Target: {formatNumber(PHASE_1_TOTAL_TOKENS)} $INSTANT for {PHASE_1_TARGET_SOL} SOL
          <br />
          Sold: {loadingProgress ? "Loading..." : formatNumber(soldTokens)} / {formatNumber(PHASE_1_TOTAL_TOKENS)} tokens
        </p>
      </div>

      <div className="presale-progress-wrapper">
        <div className="presale-progress-label">Presale Progress</div>
        <div className="presale-progress-bar">
          <div className="presale-progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="presale-progress-text">
          {loadingProgress ? "LOADING %" : `${progress.toFixed(2)}% Complete`}
        </div>
      </div>

      <div className="presale-footer-info">
        Total Supply: 1,000,000,000 $INSTANT • Phase 1 Active
      </div>
    </div>
  );
}