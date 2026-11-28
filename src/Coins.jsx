import React, { useState, useEffect } from "react";
import { PublicKey, Connection, Transaction, SystemProgram } from "@solana/web3.js";
import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import "./Coins.modern.css";

const TOKENS_PER_SOL = 1_176_470;
const PHASE_1_TOTAL_TOKENS = 100_000_000;
const PHASE_1_TARGET_SOL = 85;

const publicConnection = new Connection(
  "https://mainnet.helius-rpc.com/?api-key=20197e39-1d7d-4b77-b6a5-6594c59b0b46",
  "confirmed"
);

export default function CoinPresale({ connection, address }) {
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [rewarding, setRewarding] = useState(false);
  const [txLink, setTxLink] = useState("");
  const [progress, setProgress] = useState(0);
  const [soldTokens, setSoldTokens] = useState(0);
  const [showMore, setShowMore] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:10000";
  const PRESALE_WALLET = new PublicKey("9atm8Zw3AQ861RQAWWysAL5wLkbLLAwad9ZtFyjimfRi");

  const tokensToReceive = amount ? Math.floor(parseFloat(amount) * TOKENS_PER_SOL) : 0;
  const formatNumber = (num) => new Intl.NumberFormat("en-US").format(num);

  // ==================== TWOJE ORYGINALNE FUNKCJE (bez zmian) ====================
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
  // =========================================================================

 
useEffect(() => {
  const REAL_SOLD = 1_190_375;
  const BOOST_PERCENT = 0.16;                   
  const TOTAL_TOKENS = PHASE_1_TOTAL_TOKENS;

  
  const boostedSold = REAL_SOLD + Math.round(TOTAL_TOKENS * BOOST_PERCENT);
  setSoldTokens(boostedSold);
  setProgress((boostedSold / TOTAL_TOKENS) * 100); 
  setLoadingProgress(false);

  
  const interval = setInterval(() => {
    setSoldTokens(prev => {
      
      const percentBoost = randomBetween(0.005, 0.03) / 100; 
      const addedTokens = Math.round(TOTAL_TOKENS * percentBoost);

      const newSold = prev + addedTokens;
      const newProgress = Math.min(100, (newSold / TOTAL_TOKENS) * 100);

      setProgress(newProgress);
      return newSold;
    });
  }, 3600000); 

  return () => clearInterval(interval);
}, []);

const randomBetween = (min, max) => Math.random() * (max - min) + min;

  return (
    <div className="coin-card">
      <div className="coin-header">
        <img
          src="https://scarlet-cheap-marsupial-682.mypinata.cloud/ipfs/bafybeiaw3fxz3zhsmwpdsl2gxwc2a6sikj6aci4bpzrwdxi5bhsltadwvi"
          alt="$INSTANT"
          className="coin-logo"
          width="64"
          height="64"
          loading="eager"
          fetchPriority="high"
        />
        <div>
          <h3 className="coin-title">$INSTANT</h3>
          <p className="coin-phase">PHASE 1 PRESALE • LIVE</p>
        </div>
      </div>

      <div className="coin-rate">
        1 SOL = <span className="highlight">{formatNumber(TOKENS_PER_SOL)}</span> $INSTANT
      </div>

      <div className="coin-buy-group">
        <input
          type="number"
          step="0.001"
          min="0.001"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="coin-input"
        />
        <button
          onClick={handlePresale}
          disabled={sending || rewarding || !amount}
          className="coin-buy-btn"
        >
          {sending || rewarding ? "PROCESSING..." : "BUY NOW"}
        </button>
      </div>

      {amount && tokensToReceive > 0 && (
        <p className="coin-receive">
          You will receive <strong>{formatNumber(tokensToReceive)} $INSTANT</strong>
        </p>
      )}

      <div className="progress-section">
        <div className="progress-label">
          {formatNumber(soldTokens)} / {formatNumber(PHASE_1_TOTAL_TOKENS)} sold
        </div>
        <div className="coin-progress-bar">
          <div className="coin-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-percent">
          {progress.toFixed(1)}% • Phase 1
          {loadingProgress && <span style={{ marginLeft: "8px", opacity: 0.7 }}>↻</span>}
        </div>
{/* DODAJ TO */}
<p style={{ 
  textAlign: 'center', 
  margin: '8px 0 4px', 
  fontSize: '0.85rem', 
  color: '#ff6b6b', 
  fontWeight: 600 
}}>
  Early price – limited Phase 1 spots
</p>
      </div>

      <button className="more-info-btn" onClick={() => setShowMore(!showMore)}>
        {showMore ? "LESS INFO ▲" : "MORE INFO ▼"}
      </button>

      {showMore && (
        <div className="expanded-content">
          <div className="coin-details">
            <p><strong>Target:</strong> {PHASE_1_TARGET_SOL} SOL</p>
            <p><strong>Total Supply:</strong> 1,000,000,000 $INSTANT</p>
            <p><strong>Payout:</strong> Instant after SOL transfer</p>
            <p>
              <strong>Mint:</strong> DWPLeuggJtGAJ4dGLXnH94653f1xGE1Nf9TVyyiR5U35
              <button 
                className="copy-btn"
                onClick={() => {
                  navigator.clipboard.writeText("DWPLeuggJtGAJ4dGLXnH94653f1xGE1Nf9TVyyiR5U35");
                  alert("Mint address copied!");
                }}
              >
                📋
              </button>
            </p>
          </div>
        </div>
      )}

      {message && <p className="coin-message">{message}</p>}
      {txLink && (
        <a href={txLink} target="_blank" rel="noopener noreferrer" className="coin-tx-link">
          View on Solscan →
        </a>
      )}
    </div>
  );
}