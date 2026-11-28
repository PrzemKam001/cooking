import React, { useState } from 'react';
import { PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import './Game01.css';


const symbols = ['🍒', '🍋', '🍉', '🍇', '⭐', '🔔', '🍓', '🥝'];
const winProbability = 0.2;

export default function Game01({ connection, address }) {
  const [spinning, setSpinning] = useState(false);
  const [reels, setReels] = useState([
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 0],
  ]);
  const [winMessage, setWinMessage] = useState('');
  const [ticketBought, setTicketBought] = useState(false);
  const [sending, setSending] = useState(false);
  const [transactionMessage, setTransactionMessage] = useState('');

  const randomSymbol = () => Math.floor(Math.random() * symbols.length);

  const generateNewReels = () => {
    return [
      [randomSymbol(), randomSymbol(), randomSymbol()],
      [randomSymbol(), randomSymbol(), randomSymbol()],
      [randomSymbol(), randomSymbol(), randomSymbol()],
    ];
  };

  const calculateResult = () => {
    const isWin = Math.random() < winProbability;

    if (isWin) {
      const winningSymbol = randomSymbol();
      return [winningSymbol, winningSymbol, winningSymbol];
    } else {
      let result = [];
      while (result.length < 3) {
        const symbol = randomSymbol();
        if (!result.includes(symbol) || result.length === 2) {
          result.push(symbol);
        }
      }
      return result;
    }
  };

  const buyTicket = async () => {
    try {
      await sendSol(0.02 * 1_000_000_000); // Płacenie 0.02 SOL
      setTicketBought(true);
    } catch (error) {
      console.error('Transaction failed:', error);
      alert('Transaction failed. Please try again.');
    }
  };

const spin = () => {
  if (spinning || !ticketBought) return;
  setSpinning(true);
  setTicketBought(false);
  setWinMessage('');

  const finalResults = [calculateResult(), calculateResult(), calculateResult()];

  // Ustawiamy początkowo animację losowych symboli
  let intervals = [];

  reels.forEach((_, reelIndex) => {
    intervals[reelIndex] = setInterval(() => {
      setReels(prev => {
        const newReels = [...prev];
        newReels[reelIndex] = [
          randomSymbol(),
          randomSymbol(),
          randomSymbol()
        ];
        return newReels;
      });
    }, 100);
  });

  // Czasy zatrzymania każdego bębna (ms)
  const stopTimes = [1500, 2200, 3000];

  stopTimes.forEach((time, reelIndex) => {
    setTimeout(() => {
      clearInterval(intervals[reelIndex]); // zatrzymujemy "losowanie"
      setReels(prev => {
        const newReels = [...prev];
        newReels[reelIndex] = finalResults[reelIndex];
        return newReels;
      });

      // Jeśli ostatni bęben — sprawdzamy wygraną i dodajemy highlight
      if (reelIndex === 2) {
        setTimeout(() => {
          setSpinning(false);
          checkWin(finalResults.map(row => row[0]));
        }, 300);
      }
    }, time);
  });
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000';
  

 const rewardSol = async () => {
  if (!address) {
    alert("Please connect your wallet.");
    return;
  }

  try {
          const response = await fetch(`${API_URL}/api/payoutslot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ winnerAddress: address }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (data.success) {
      alert(`🎉 Congratulations! You won 0.05 SOL! TxID: ${data.txid}`);
    } else {
      alert('Payout failed. Please contact support.');
    }
  } catch (error) {
    console.error('Payout error:', error);
    alert('Error sending payout.');
  }
};
    
  
    const checkWin = (finalResult) => {
      if (finalResult.every((val) => val === finalResult[0])) {
        setWinMessage('🎉 You won! 🎉');
        rewardSol();
      } else {
        setWinMessage('Try again!');
      }
    };

  const sendSol = async (lamports) => {
    if (!address) {
      alert('Please connect your wallet to send SOL.');
      return;
    }
  
    try {
      const senderPublicKey = new PublicKey(address);
      const recipientPublicKey = new PublicKey('GvsBqGfzrbE4j4hkbUCppJPfMfejWwpJzkGD8UuQcRZr');
      const { blockhash } = await connection.getLatestBlockhash();
  
      const transferInstruction = SystemProgram.transfer({
        fromPubkey: senderPublicKey,
        toPubkey: recipientPublicKey,
        lamports,
      });
  
      const transaction = new Transaction({
        recentBlockhash: blockhash,
        feePayer: senderPublicKey,
      }).add(transferInstruction);
  
      setSending(true);
  
      const signedTransaction = await window.solana.signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTransaction.serialize(), {
        skipPreflight: false,
      });
  
      console.log('Transaction sent. Waiting for confirmation...', txid);
      await confirmTransactionWithTimeout(connection, txid, 60000);
  
      // Nowy sposób wyświetlania komunikatu
      setTransactionMessage('✅ You sent 0.02 SOL!');
      setTimeout(() => setTransactionMessage(''), 1000);
  
      console.log('Transaction ID:', txid);
    } catch (error) {
      console.error('Transaction error:', error.message || error);
      alert('An error occurred while processing the transaction.');
    } finally {
      setSending(false);
    }
  };
 
    const confirmTransactionWithTimeout = async (connection, txid, timeout = 60000) => {
      const start = Date.now();
      let confirmed = false;
  
      while (Date.now() - start < timeout) {
        try {
          const status = await connection.getSignatureStatus(txid, { searchTransactionHistory: true });
          if (status && status.value && status.value.confirmationStatus === 'confirmed') {
            confirmed = true;
            break;
          }
        } catch (error) {
          console.error('Error checking transaction status:', error);
        }
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
  
      if (!confirmed) {
        throw new Error('Transaction confirmation timed out.');
      }
  
      console.log('Transaction confirmed:', txid);
    };

 return (
    <div className="game01">
      <div className="reels-container">
        {reels.map((reel, reelIndex) => (
          <div key={reelIndex} className={`reel ${spinning ? 'spinning' : ''}`}>
            {reel.map((symbolIndex, symbolPosition) => (
              <div
                key={symbolPosition}
                className={`symbol ${symbolPosition === 1 ? 'highlighted' : ''}`}
              >
                {symbols[symbolIndex]}
              </div>
            ))}
          </div>
        ))}
      </div>

      {winMessage && (
        <div className="win-message">
          {winMessage}
        </div>
      )}

      {transactionMessage && (
        <div className="transaction-message">
          {transactionMessage}
        </div>
      )}

      <div className="buttons-container">
        <button
          className={`buy-ticket-button ${spinning || sending ? 'loading' : ''}`}
          onClick={buyTicket}
          disabled={spinning || sending}
        >
          {spinning || sending ? 'Processing...' : 'Buy Ticket (0.02 SOL)'}
        </button>

        <button
          className={`spin-button ${ticketBought && !spinning ? 'active' : 'disabled'}`}
          onClick={spin}
          disabled={!ticketBought || spinning}
        >
          {spinning ? 'Spinning...' : 'Spin'}
        </button>
      </div>
    </div>
  );
}
