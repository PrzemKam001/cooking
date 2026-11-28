import React, { useState, useEffect } from 'react';
import { PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { useAppKit } from '@reown/appkit/react';
import CountUp from 'react-countup';
import './Lottery.css';

export default function Lottery({ connection, address }) {
  const { open } = useAppKit();


  const [isCountLoading, setIsCountLoading] = useState(true);
  const [transactionCount, setTransactionCount] = useState(0);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [txLink, setTxLink] = useState('');
  const [randomCode, setRandomCode] = useState('');
  const [timeLeft, setTimeLeft] = useState('');
  const [isActive, setIsActive] = useState(true);

  const lastWinningCode = "First Lottery";
  const lastWinnerTx = "First Lottery";

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000';
  const LOTTERY_WALLET = new PublicKey('GvsBqGfzrbE4j4hkbUCppJPfMfejWwpJzkGD8UuQcRZr');
  const SOLSCAN_CLUSTER = '';

  const LOTTERY_START_DATE = new Date('2026-10-01T00:00:00Z');
  const DURATION_DAYS = 70;
  const END_DATE = new Date(LOTTERY_START_DATE.getTime() + DURATION_DAYS * 24 * 60 * 60 * 1000);

  const calculateTimeLeft = () => {
    const now = new Date();
    if (now >= END_DATE) {
      setIsActive(false);
      setTimeLeft('Loteria zakończona!');
      return;
    }
    const diff = END_DATE.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    setIsActive(true);
    setTimeLeft(`${days}d ${hours}h ${minutes}m`);
  };

  useEffect(() => {
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000);
    return () => clearInterval(timer);
  }, []);

  const sendSol = async (lamports) => {
    if (!address) {
      setMessage('Please connect your wallet.');
      throw new Error('No wallet connected');
    }

    const senderPublicKey = new PublicKey(address);
    const { blockhash } = await connection.getLatestBlockhash();

    const transferInstruction = SystemProgram.transfer({
      fromPubkey: senderPublicKey,
      toPubkey: LOTTERY_WALLET,
      lamports,
    });

    const transaction = new Transaction({
      recentBlockhash: blockhash,
      feePayer: senderPublicKey,
    }).add(transferInstruction);

    setSending(true);
    try {
      const signedTx = await window.solana.signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTx.serialize(), {
        skipPreflight: false,
      });
      await confirmTransactionWithTimeout(connection, txid, 60000);
      console.log('Transaction confirmed:', txid);
      return txid;
    } catch (err) {
      console.error('Send SOL error:', err);
      throw err;
    } finally {
      setSending(false);
    }
  };

  const confirmTransactionWithTimeout = async (connection, txid, timeout = 60000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try {
        const status = await connection.getSignatureStatus(txid, {
          searchTransactionHistory: true,
        });
        if (status?.value?.confirmationStatus === 'confirmed') return;
      } catch (err) {
        console.error('Error checking transaction status:', err);
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    throw new Error('Transaction confirmation timed out.');
  };

  const addLotteryTransaction = async (txid) => {
    if (!address) {
      setMessage('Please connect your wallet.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/lottery/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signature: txid, wallet: address }),
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (data.success && data.code) {
        const solscanUrl = `https://solscan.io/tx/${txid}`;
        setTxLink(solscanUrl);
        setRandomCode(data.code);
        setMessage(
          `Joined Lottery!\nYour lucky number: ${data.code}\nTxID: ${txid}`
        );
        fetchLotteryTransactionCount();
      } else {
        setMessage('Failed to join lottery.');
      }
    } catch (err) {
      console.error('Add lottery transaction error:', err);
      setMessage('Error adding to lottery.');
    }
  };

  const handleJoinClick = () => {
    if (!address) {
      open({ view: 'Connect' });
      return;
    }
    joinLottery();
  };

  const joinLottery = async () => {
    if (!isActive) {
      setMessage('Loteria już zakończona. Sprawdź wyniki wkrótce!');
      return;
    }

    if (!address) {
      setMessage('Please connect your wallet.');
      return;
    }

    try {
      const lamports = 0.01 * 1_000_000_000;
      setMessage('Sending SOL...');
      setTxLink('');
      setRandomCode('');

      const txid = await sendSol(lamports);
      setMessage(`SOL sent!\nTxID: ${txid}\nNow joining lottery...`);

      await addLotteryTransaction(txid);
    } catch (err) {
      console.error('Lottery error:', err);
      setMessage('Transaction failed. Try again.');
    }
  };

const fetchLotteryTransactionCount = async () => {
  try {
    const response = await fetch(`${API_URL}/api/lottery/count`);
    if (!response.ok) throw new Error(`Server error: ${response.status}`);
    const data = await response.json();
    setTransactionCount(data.count || 0);
  } catch (error) {
    console.error('Error fetching lottery count:', error);
    setTransactionCount(0);
  } finally {
    setIsCountLoading(false);   // ← najważniejsze!
  }
};

  // ZMIANA KLUCZOWA: licznik działa ZAWSZE – nawet bez connection/address!
  useEffect(() => {
    fetchLotteryTransactionCount();
    const interval = setInterval(fetchLotteryTransactionCount, 15000);
    return () => clearInterval(interval);
  }, []); // PUSTA TABLICA → działa nawet bez portfela!

  return (
    <div className="lottery-container">
      <h2 className="lottery-title">Lottery</h2>

      <div className="prize-banner">
        WIN 11 SOL (min 1500 USD)
      </div>

      <div className={`lottery-time ${!isActive ? 'ended' : ''}`}>
  {timeLeft}
</div>

      {/* LICZNIK ZAWSZE WIDOCZNY! */}
   <p className="lottery-count">
  Tickets sold:{' '}
  {isCountLoading ? (
    <span className="loading-count">Loading...</span>
  ) : (
    <CountUp end={transactionCount} duration={1.5} separator="," />
  )}
</p>

      <div className="lottery-buy-wrapper">
        <button
          onClick={handleJoinClick}
          disabled={sending || !isActive}
          className="lottery-buy"
        >
          {sending ? 'Processing...' : !isActive ? 'Lottery Ended' : 'Join for 0.01 SOL'}
        </button>
      </div>

      {message && <p className="lottery-message">{message}</p>}
      {randomCode && <p className="lottery-code">Lucky Number: {randomCode}</p>}
      {txLink && (
        <a href={txLink} target="_blank" rel="noopener noreferrer" className="lottery-tx-link">
          View on Solscan
        </a>
      )}

      <div className="last-winner-panel">
        <h3>Last Winner</h3>
        <p><strong>Winning Code:</strong> {lastWinningCode}</p>
        <p><strong>Winner TX:</strong> {lastWinnerTx}</p>
      </div>

      <div className="lottery-footer-info">
        Cost: 0.01 SOL per ticket • Draw: {isActive ? 'Upcoming' : 'Soon!'}
      </div>
    </div>
  );
}