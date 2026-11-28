import React, { useState, useEffect } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';

const Investor = () => {
  const { address, isConnected } = useAppKitAccount();
  
  const [total, setTotal] = useState(1247);
  const [isNew, setIsNew] = useState(false);

  const API_BASE = 'https://backend-cotd.onrender.com';

  const fetchCount = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/investors/count`);
      const data = await res.json();
      setTotal(data.total || total);
    } catch (e) {}
  };

  const registerWallet = async (wallet) => {
    try {
      const res = await fetch(`${API_BASE}/api/investors/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: wallet }),
      });
      const data = await res.json();
      if (data.wasNew) {
        setIsNew(true);
        setTimeout(() => setIsNew(false), 2500);
        fetchCount();
      }
    } catch (err) {}
  };

  useEffect(() => {
    if (isConnected && address) registerWallet(address);
  }, [isConnected, address]);

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="investor-bar">
      👨‍🍳 <span className={`live-number ${isNew ? 'flash' : ''}`}>{total.toLocaleString('pl-PL')}</span>
      <span className="live-label">CHEFS</span>
    </div>
  );
};

export default Investor;