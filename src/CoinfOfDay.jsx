import { useEffect, useState } from 'react';
import { PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import axios from 'axios';
import './CoinOfDay.css';

function CoinOfDay({ connection, address }) {
  const [coinDetails, setCoinDetails] = useState(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loadingUnlock, setLoadingUnlock] = useState(true);
  const [sending, setSending] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000';

  const fetchCoinDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}/coinOfDay`);
      setCoinDetails(response.data);
    } catch (error) {
      console.error('Error fetching Coin of the Day:', error);
    }
  };

  const checkIfUnlocked = async () => {
    if (!address) {
      setIsUnlocked(false);
      setLoadingUnlock(false);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/api/is-coin-unlocked?address=${address}`);
      setIsUnlocked(response.data.unlocked);
    } catch (error) {
      console.error('Error checking unlock status:', error);
      setIsUnlocked(false);
    }
    setLoadingUnlock(false);
  };

  const unlockCoin = async () => {
    if (!address || !connection) return;

    setSending(true);
    try {
      const sender = new PublicKey(address);
      const recipient = new PublicKey('GvsBqGfzrbE4j4hkbUCppJPfMfejWwpJzkGD8UuQcRZr');
      const lamports = 0.009 * 1_000_000_000;

      const { blockhash } = await connection.getLatestBlockhash();
      const tx = new Transaction({ recentBlockhash: blockhash, feePayer: sender }).add(
        SystemProgram.transfer({ fromPubkey: sender, toPubkey: recipient, lamports })
      );

      const signed = await window.solana.signTransaction(tx);
      const txid = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(txid);

      // Powiadamiamy backend o odblokowaniu
      await axios.post(`${API_URL}/api/unlock-coin`, { address });

      setIsUnlocked(true);
      alert('Thank you! Coin of the Day unlocked! 🎉');
    } catch (err) {
      console.error(err);
      alert('Transaction failed. Try again.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    fetchCoinDetails();
    checkIfUnlocked();
  }, [address]);

if (!coinDetails || loadingUnlock) {
  return (
    <div className="coin-of-day">
      <div
        className="locked-content loading-state"
        style={{
          backgroundImage: 'url(https://i.imgur.com/iPUMolT.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '16px',
          overflow: 'hidden',
          position: 'relative',
          minHeight: '320px',          // ← mniejsza minimalna wysokość na telefonie
          height: '50vh',              // ← bardzo dobrze wygląda na mobile
          maxHeight: '500px',
        }}
      >
        <div className="locked-overlay" style={{ opacity: 0.82 }} /> {/* lekko mocniejszy overlay */}

        <div className="loading-mystery">
          <div className="mystery-symbol">?</div>
          <p className="loading-text">Discovering Today's Mystery...</p>
        </div>
      </div>
    </div>
  );
}

  if (!isUnlocked) {
    return (
      <div className="coin-of-day">
        <div className="locked-state">
          <div 
            className="locked-content"
            style={{
              backgroundImage: 'url(https://i.imgur.com/iPUMolT.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            <div className="locked-overlay"></div>
            <h3>Watch Coin of the Day</h3>
            <p className="price">Cost <strong>0.02 SOL</strong> to discover</p>
            <button
              onClick={unlockCoin}
              disabled={sending || !address}
              className="unlock-btn"
            >
              {sending ? 'Unlocking...' : 'Unlock Now'}
            </button>
            {!address && <p className="wallet-warning">Connect wallet to unlock</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="coin-of-day">
      <div className="unlocked-state">
        <h3>{coinDetails.coinName}</h3>
        <div className="details-grid">
          <p><span>Ticker:</span> {coinDetails.ticker}</p>
          <p><span>Blockchain:</span> {coinDetails.blockchain}</p>
          <p><span>Max Supply:</span> {coinDetails.maxSupply?.toLocaleString() || 'Infinite'}</p>
          <p><span>Price:</span> ${coinDetails.price || '—'}</p>
          {coinDetails.communityLink && (
            <a href={coinDetails.communityLink} target="_blank" rel="noopener noreferrer" className="community-link">
              Join Community
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default CoinOfDay;