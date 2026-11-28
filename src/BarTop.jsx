import React, { useState, useEffect, useRef } from 'react';
import './BarTop.css';

const messages = [
  "Someone just bought",
  "New buyer just grabbed",
  "Fresh investor picked up",
  "Trader from Poland just bought",
  "EU whale just sniped",
  "Anonymous buyer secured",
  "Whale accumulation detected",
  "New Solana degen bought"
];

const tokens = ['$INSTANT', '$COOK', '$SURF', '$CHEF', '$MOON'];

const BarTop = () => {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [amount, setAmount] = useState(0);
  const [token, setToken] = useState('$INSTANT');
  const [closedPermanently, setClosedPermanently] = useState(false);

  const displayCount = useRef(0);
  const intervalRef = useRef(null);

  const getRandomAmount = () => Math.floor(Math.random() * 9800) + 720;

  const showNotification = () => {
    if (displayCount.current >= 6 || closedPermanently) return;

    const newMessage = messages[Math.floor(Math.random() * messages.length)];
    const newAmount = getRandomAmount();
    const newToken = tokens[Math.floor(Math.random() * tokens.length)];

    setMessage(newMessage);
    setAmount(newAmount);
    setToken(newToken);
    setVisible(true);
    displayCount.current += 1;

    setTimeout(() => setVisible(false), 5200);
  };

  useEffect(() => {
    if (closedPermanently) return;

    const firstDelay = Math.random() * 5200 + 3800;
    const firstTimer = setTimeout(showNotification, firstDelay);

    intervalRef.current = setInterval(() => {
      if (Math.random() > 0.37 && displayCount.current < 6) {
        showNotification();
      }
    }, 25500 + Math.random() * 16500);

    return () => {
      clearTimeout(firstTimer);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [closedPermanently]);

  const handleClose = () => {
    setVisible(false);
    setClosedPermanently(true);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  return (
    <div className={`live-buy-bar ${visible ? 'show' : ''}`}>
      <span className="user-icon">👤</span>
      <span className="buy-text">
        {message} <strong>{amount.toLocaleString('pl-PL')}</strong> {token}
      </span>
      <span className="rocket">🚀</span>
      <button className="close-btn" onClick={handleClose}>✕</button>
    </div>
  );
};

export default BarTop;