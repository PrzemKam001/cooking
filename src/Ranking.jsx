import React, { useState, useEffect } from 'react';
import { PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { getAssociatedTokenAddress, getAccount, getMint, TOKEN_2022_PROGRAM_ID } from '@solana/spl-token';
import axios from 'axios';
import { useAppKit } from '@reown/appkit/react';
import './Ranking.css';

const MINT_ADDRESS = 'DWPLeuggJtGAJ4dGLXnH94653f1xGE1Nf9TVyyiR5U35';
const MINIMUM_INSTANT = 0.1;
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000';

export default function Ranking({ address, connection }) {
  const { open } = useAppKit();

  const [ranking, setRanking] = useState([]);
  const [userBalance, setUserBalance] = useState(0);
  const [username, setUsername] = useState('');
  const [isUsernameValid, setIsUsernameValid] = useState(false);
  const [sending, setSending] = useState(false);
  const [decimals, setDecimals] = useState(9); // domyślna wartość, potem się zaktualizuje

  // Pobieranie balansu tokena $INSTANT
  const fetchTokenBalance = async (pubkey) => {
    if (!connection || decimals === 0) return 0;
    try {
      const mint = new PublicKey(MINT_ADDRESS);
      const ata = await getAssociatedTokenAddress(
        mint,
        pubkey,
        true, // allowOwnerOffCurve – wymagane dla Token-2022
        TOKEN_2022_PROGRAM_ID
      );
      const account = await getAccount(connection, ata, 'confirmed', TOKEN_2022_PROGRAM_ID);
      return Number(account.amount) / Math.pow(10, decimals);
    } catch (e) {
      return 0;
    }
  };

  // Pobieranie liczby miejsc po przecinku minta
  useEffect(() => {
    if (!connection) return;
    const fetchDecimals = async () => {
      try {
        const mint = new PublicKey(MINT_ADDRESS);
        const mintInfo = await getMint(connection, mint, 'confirmed', TOKEN_2022_PROGRAM_ID);
        setDecimals(mintInfo.decimals);
      } catch (e) {
        console.error('Błąd pobierania decimals:', e);
      }
    };
    fetchDecimals();
  }, [connection]);

  // Pobieranie rankingu z backendu + live balance'y
  const fetchRanking = async () => {
    try {
      const res = await axios.get(`${API_URL}/ranking`);
      const data = res.data; // [{ address, username, shopping }]

      if (!connection || decimals === 0) {
        setRanking(data.map(e => ({ ...e, balance: 0, score: e.shopping || 0 })));
        return;
      }

      const updated = await Promise.all(
        data.map(async (entry) => {
          const balance = await fetchTokenBalance(new PublicKey(entry.address));
          return {
            ...entry,
            balance,
            score: balance + (entry.shopping || 0)
          };
        })
      );

      // Sortowanie po score (malejąco)
      setRanking(updated.sort((a, b) => b.score - a.score));
    } catch (e) {
      console.error('Błąd pobierania rankingu:', e);
    }
  };

  // Automatyczne odświeżanie rankingu co 30s
  useEffect(() => {
    fetchRanking();
    const interval = setInterval(fetchRanking, 30000);
    return () => clearInterval(interval);
  }, [connection, decimals]);

  // Pobieranie balansu zalogowanego użytkownika
  useEffect(() => {
    if (!address || !connection || decimals === 0) {
      setUserBalance(0);
      return;
    }

    const fetchUser = async () => {
      const bal = await fetchTokenBalance(new PublicKey(address));
      setUserBalance(bal);
    };

    fetchUser();
    const interval = setInterval(fetchUser, 15000);
    return () => clearInterval(interval);
  }, [address, connection, decimals]);

  // Dołączanie do leaderboardu
  const joinLeaderboard = async () => {
    if (userBalance < MINIMUM_INSTANT || !username.trim()) return;

    try {
      setSending(true);
      await axios.post(`${API_URL}/ranking`, {
        address,
        username: username.trim(),
      });
      setUsername('');
      setIsUsernameValid(false);
      fetchRanking();
    } catch (e) {
      console.error(e);
      alert('Błąd dołączenia do leaderboardu. Spróbuj ponownie.');
    } finally {
      setSending(false);
    }
  };

  // Wysyłanie SOL do odbiorcy (za gifty)
  const sendSol = async (lamports) => {
    if (!address || !connection) {
      alert('Connect your wallet first.');
      return false;
    }

    try {
      const sender = new PublicKey(address);
      const recipient = new PublicKey('GvsBqGfzrbE4j4hkbUCppJPfMfejWwpJzkGD8UuQcRZr');

      const { blockhash } = await connection.getLatestBlockhash();
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: sender,
          toPubkey: recipient,
          lamports,
        })
      );
      tx.recentBlockhash = blockhash;
      tx.feePayer = sender;

      setSending(true);
      const signed = await window.solana.signTransaction(tx);
      const txid = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(txid);

      // Opcjonalnie: zapis transakcji w innym endpoincie
      await axios.post(`${API_URL}/addTransaction`, { signature: txid });
      return true;
    } catch (error) {
      console.error('Transaction failed:', error);
      alert('Transaction failed. Check your SOL balance.');
      return false;
    } finally {
      setSending(false);
    }
  };

  // Kupno giftu → wysyłka SOL + dodanie punktów shopping
  const buyGift = async (solAmount, points) => {
    const lamports = solAmount * 1_000_000_000;
    const success = await sendSol(lamports);
    if (success) {
      await axios.post(`${API_URL}/shopping`, { address, points });
      fetchRanking();
    }
  };

  return (
    <>
      <div className="sr-only">
        <h1>Cooking Crypto Leaderboard – Top 30 Players Ranking</h1>
        <p>Hold at least 0.1 $INSTANT to join. 1 $INSTANT = 1 point. Buy gifts to boost your score!</p>
      </div>

      <div className="ranking-container" role="region" aria-labelledby="ranking-title">
        <h2 id="ranking-title" className="lottery-title">Leaderboard</h2>

        <div className="ranking-info-box">
          <p>
            <strong>To join the leaderboard:</strong> You need to hold at least <strong>0.1 $INSTANT</strong>.<br />
            Buy tokens in the <a href="#presale" className="presale-link">Presale section</a> → get ranked instantly!
          </p>
        </div>
        <div className="input-container">
          <input
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setIsUsernameValid(e.target.value.trim().length > 0);
            }}
            placeholder="Enter your nickname"
            disabled={!address || userBalance < MINIMUM_INSTANT}
          />

          {/* Przycisk połączenia / dołączenia */}
          {!address ? (
            <appkit-button size="md" labelConnect="Connect Wallet" />
          ) : userBalance < MINIMUM_INSTANT ? (
            <button disabled className="disabled-btn">
              Need 0.1 $INSTANT to join
            </button>
          ) : (
            <button
              onClick={joinLeaderboard}
              disabled={!isUsernameValid || sending}
            >
              Join Leaderboard
            </button>
          )}

          {/* Przyciski giftów */}
          <div className="shopping-buttons">
            <button
              onClick={() => buyGift(0.1, 10)}
              className="shop-btn chili"
              data-tooltip="Chili: +10 pts → 0.1 SOL"
              disabled={sending || userBalance < MINIMUM_INSTANT}
            >
              <div className="emoji">🌶️</div>
             
            </button>

            <button
              onClick={() => buyGift(0.02, 2)}
              className="shop-btn shrimp"
              data-tooltip="Shrimp: +2 pts → 0.02 SOL"
              disabled={sending || userBalance < MINIMUM_INSTANT}
            >
              <div className="emoji">🍤</div>
           
            </button>
          </div>
        </div>

        {/* Lista rankingu – top 30 */}
        <div className="ranking-list">
          {ranking.slice(0, 30).map((entry, index) => (
            <div key={entry.address || index} className="ranking-item">
              <span className="rank-position">#{index + 1}</span>
              <span className="username">{entry.username || 'Anonymous'}</span>
              <span className="score">{entry.score.toFixed(1)} pts</span>
            </div>
          ))}
        </div>

        {/* Legenda punktacji */}
        <div className="shopping-legend">
          <strong>Scoring:</strong> 1 $INSTANT = 1 point<br />
          Buy gifts to boost your rank:<br />
          <span className="lemon">Chili</span>: <strong>0.1 SOL → +10 pts</strong> • 
          <span className="orange">Shrimp</span>: <strong>0.02 SOL → +2 pts</strong>
        </div>
      </div>
    </>
  );
}