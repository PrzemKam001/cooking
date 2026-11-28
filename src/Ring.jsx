import React, { useRef, useEffect, useState, useCallback } from "react";
import { PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import "./Ring.css";

const CANVAS_SIZE = 400;
const CENTER = CANVAS_SIZE / 2;
const RING_RADIUS = 150;
const BALL_RADIUS = 15;
const GATE_WIDTH = BALL_RADIUS * 2.5 * 2;
const SPEED = 4;
const GAME_TIME = 10;
const TICKET_PRICE = 0.01;

const players = [
  { id: "red", color: "#ef4444" },
  { id: "blue", color: "#3b82f6" },
  { id: "green", color: "#22c55e" },
  { id: "purple", color: "#8b5cf6" },
];

export default function Ring({ connection, address }) {
  const canvasRef = useRef(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [opponent, setOpponent] = useState(null);
  const [balls, setBalls] = useState([]);
  const [rotation, setRotation] = useState(0);
  const [scores, setScores] = useState({ user: 0, opponent: 0 });
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [winner, setWinner] = useState("");
  const [ticketsRemaining, setTicketsRemaining] = useState(0);
  const [numberToBuy, setNumberToBuy] = useState(1);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [shake, setShake] = useState(false);
  const [rewarding, setRewarding] = useState(false); // nowy stan blokujący wielokrotne rewardy

  // API base jak w Game01.jsx
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:10000';

  const resetBalls = useCallback((player, enemy) => {
    const angle = (Math.random() - 0.5) * (Math.PI / 2);
    const speed = SPEED * 2;

    return [
      {
        x: CENTER - 20,
        y: CENTER,
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle),
        owner: "user",
        color: player.color,
        scored: false,
      },
      {
        x: CENTER + 20,
        y: CENTER,
        vx: -speed * Math.cos(angle),
        vy: -speed * Math.sin(angle),
        owner: "opponent",
        color: enemy.color,
        scored: false,
      },
    ];
  }, []);

  const startGame = () => {
    if (!selectedPlayer) {
      setMessage("Choose your player first!");
      return;
    }
    const enemy = players.find((p) => p.id !== selectedPlayer.id);
    setOpponent(enemy);
    setScores({ user: 0, opponent: 0 });
    setTimeLeft(GAME_TIME);
    setWinner("");
    setBalls(resetBalls(selectedPlayer, enemy));
    setRunning(true);
    setTicketsRemaining((prev) => prev - 1);
    setMessage("");
    setRewarding(false);
  };

  const buyTicket = async () => {
    if (!address) {
      setMessage("Please connect your wallet.");
      return;
    }
    if (numberToBuy < 1) {
      setMessage("Enter a valid number of tickets (min 1).");
      return;
    }
    try {
      const lamports = TICKET_PRICE * numberToBuy * 1_000_000_000;
      await sendSol(lamports);
      setTicketsRemaining((prev) => prev + numberToBuy);
      setMessage(`Successfully bought ${numberToBuy} tickets! Now choose your player.`);
      setNumberToBuy(1);
    } catch (error) {
      console.error("Transaction failed:", error);
      setMessage("Transaction failed. Please try again.");
    }
  };

  const sendSol = async (lamports) => {
    if (!address) {
      setMessage("Please connect your wallet to send SOL.");
      throw new Error("No wallet");
    }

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
    try {
      const signedTransaction = await window.solana.signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTransaction.serialize(), {
        skipPreflight: false,
      });

      await confirmTransactionWithTimeout(connection, txid, 60000);
      console.log("Transaction ID:", txid);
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
        console.error("Error checking transaction status:", error);
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    if (!confirmed) {
      throw new Error("Transaction confirmation timed out.");
    }
  };

  // Funkcja nagród — wywoływana po wygranej użytkownika
  const rewardSol = async () => {
    if (!address) {
      setMessage("Please connect your wallet to receive payout.");
      return;
    }
    if (rewarding) return; // zabezpieczenie przed wielokrotnym wywołaniem
    setRewarding(true);
    try {
      const response = await fetch(`${API_URL}/api/ring/payout`, {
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
        // Informujemy użytkownika o sukcesie
        alert(`🎉 Congratulations! You won! TxID: ${data.txid}`);
        setMessage(`Payout sent. TxID: ${data.txid}`);
      } else {
        alert('Payout failed. Please contact support.');
        setMessage('Payout failed. Contact support.');
      }
    } catch (error) {
      console.error('Payout error:', error);
      alert('Error sending payout.');
      setMessage('Error sending payout.');
    } finally {
      // po chwili czyścimy stan rewarding, ale zostawiamy krótkie info
      setTimeout(() => setRewarding(false), 2000);
    }
  };

  useEffect(() => {
    if (!running) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationId;
    let lastTime = performance.now();

    const update = (time) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      setRotation((r) => (r + (2 * Math.PI * delta) / GAME_TIME) % (2 * Math.PI));

      setBalls((prev) => {
        const newBalls = prev.map((b) => ({
          ...b,
          x: b.x + b.vx,
          y: b.y + b.vy,
        }));

        const dx = newBalls[1].x - newBalls[0].x;
        const dy = newBalls[1].y - newBalls[0].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < BALL_RADIUS * 2) {
          const nx = dx / dist;
          const ny = dy / dist;
          const p = 2 * ((newBalls[0].vx * nx + newBalls[0].vy * ny) - (newBalls[1].vx * nx + newBalls[1].vy * ny)) / 2;
          newBalls[0].vx -= p * nx;
          newBalls[0].vy -= p * ny;
          newBalls[1].vx += p * nx;
          newBalls[1].vy += p * ny;
        }

        newBalls.forEach((b, index) => {
          const dx = b.x - CENTER;
          const dy = b.y - CENTER;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist + BALL_RADIUS >= RING_RADIUS && !b.scored) {
            const hitAngle = Math.atan2(dy, dx) - rotation;
            const gateHalf = GATE_WIDTH / (2 * RING_RADIUS);
            const inGate = Math.abs(hitAngle) < gateHalf;

            if (inGate) {
              b.scored = true;
              setScores((s) => ({ ...s, [b.owner]: s[b.owner] + 1 }));
              setTimeout(() => {
                setBalls(resetBalls(selectedPlayer, opponent));
              }, 200);
            } else {
              const isPostHit = Math.abs(Math.abs(hitAngle) - gateHalf) < (BALL_RADIUS / RING_RADIUS * 1.5);
              if (isPostHit) {
                setShake(true);
                setTimeout(() => setShake(false), 300);
              }
              const nx = dx / dist;
              const ny = dy / dist;
              const dot = b.vx * nx + b.vy * ny;
              b.vx -= 2 * dot * nx;
              b.vy -= 2 * dot * ny;
            }
          }
        });

        return newBalls;
      });

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      ctx.save();
      ctx.translate(CENTER, CENTER);
      ctx.rotate(rotation);

      ctx.beginPath();
      ctx.arc(
        0,
        0,
        RING_RADIUS,
        (GATE_WIDTH / 2) / RING_RADIUS,
        2 * Math.PI - (GATE_WIDTH / 2) / RING_RADIUS
      );
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 5;
      ctx.stroke();

      // Ulepszone słupki: prostokąty symulujące słupki bramki
      const postWidth = 8; // szerokość słupka
      const postHeight = 25; // wysokość słupka (do wewnątrz)
      const leftAngle = -GATE_WIDTH / (2 * RING_RADIUS);
      const rightAngle = GATE_WIDTH / (2 * RING_RADIUS);

      // Lewy słupek
      ctx.save();
      ctx.rotate(leftAngle);
      ctx.fillStyle = "#ffffff"; // biały słupek
      ctx.strokeStyle = "#000000"; // czarne obramowanie
      ctx.lineWidth = 2;
      ctx.fillRect(RING_RADIUS - postWidth / 2, -postWidth / 2, postHeight, postWidth);
      ctx.strokeRect(RING_RADIUS - postWidth / 2, -postWidth / 2, postHeight, postWidth);
      ctx.restore();

      // Prawy słupek
      ctx.save();
      ctx.rotate(rightAngle);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.fillRect(RING_RADIUS - postWidth / 2, -postWidth / 2, postHeight, postWidth);
      ctx.strokeRect(RING_RADIUS - postWidth / 2, -postWidth / 2, postHeight, postWidth);
      ctx.restore();

      ctx.restore();

      balls.forEach((b) => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = b.color;
        ctx.fill();
      });

      animationId = requestAnimationFrame(update);
    };

    animationId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationId);
  }, [running, balls, opponent, resetBalls, selectedPlayer, rotation]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0.1) {
          clearInterval(timer);
          setRunning(false);
          let winMessage = "";
          if (scores.user > scores.opponent) {
            winMessage = "🏆 You Win!";
            setWinner(winMessage);
            // Wywołujemy payout jeśli wygrana użytkownika
            rewardSol().catch(err => {
              console.error("Reward call failed:", err);
            });
          }
          else if (scores.user < scores.opponent) {
            winMessage = "❌ You Lose!";
            setWinner(winMessage);
          }
          else {
            winMessage = "🤝 Draw!";
            setWinner(winMessage);
          }
          setSelectedPlayer(null);
          setOpponent(null);
          setMessage("");
          setSending(false);
          return 0;
        }
        return +(t - 0.1).toFixed(1);
      });
    }, 100);
    return () => clearInterval(timer);
  }, [running, scores]); // zależności: running i scores

return (
    <div className="ring-container">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className={`ring-canvas ${shake ? "shake" : ""}`}
      />

      {message && (
        <div className={`message ${message.toLowerCase().includes("fail") || message.includes("Please") ? "error" : "success"}`}>
          {message}
        </div>
      )}

      {!running && (
        <div className="game-stage">
          {ticketsRemaining <= 0 ? (
            <div className="buy-stage">
              <h3 className="stage-title neon-title">Buy Tickets to Play</h3>
              <div className="ticket-input">
                <label>Number of Tickets</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={numberToBuy}
                  onChange={(e) => setNumberToBuy(Math.max(1, parseInt(e.target.value) || 1))}
                />
                <div className="cost">
                  Total: <strong>{(TICKET_PRICE * numberToBuy).toFixed(3)} SOL</strong>
                </div>
              </div>
              <button
                className="buy-button neon-btn"
                onClick={buyTicket}
                disabled={sending || numberToBuy < 1}
              >
                {sending ? "Processing..." : `Buy ${numberToBuy} Ticket${numberToBuy > 1 ? 's' : ''}`}
              </button>
            </div>
          ) : !selectedPlayer ? (
            <div className="choose-stage">
              <h3 className="stage-title neon-title">Choose Your Player ({ticketsRemaining} tickets left)</h3>
              <div className="player-selection">
                {players.map((p) => (
                  <button
                    key={p.id}
                    className={`player-btn ${selectedPlayer?.id === p.id ? "selected" : ""}`}
                    style={{ backgroundColor: p.color }}
                    onClick={() => setSelectedPlayer(p)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="start-stage">
              <h3 className="stage-title neon-title">Ready? ({ticketsRemaining} tickets left)</h3>
              <button className="start-button neon-btn" onClick={startGame}>
                Start Game
              </button>
            </div>
          )}
        </div>
      )}

      {running && (
        <div className="hud neon-hud">
          <div className="hud-time">⏱ {timeLeft.toFixed(1)}s</div>
          <div className="hud-score">
            ⚽ You <strong>{scores.user}</strong> – {scores.opponent} Opponent
          </div>
          <div className="hud-tickets">Tickets: {ticketsRemaining}</div>
        </div>
      )}

      {winner && (
        <div className="win-overlay">
          <div className="win-message neon-win">{winner}</div>
          {ticketsRemaining > 0 && <p className="play-again">Play again!</p>}
        </div>
      )}
    </div>
  );
}
