import React, { useEffect, useState } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:10000'
).replace(/\/+$/, '');

export default function CommunityCounter() {
  const { address } = useAppKitAccount();
  const [count, setCount] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadCount = async () => {
      try {
        const response = await fetch(`${API_URL}/api/community/count`);
        if (!response.ok) throw new Error('Count request failed');

        const data = await response.json();

        if (!cancelled && data.success) {
          setCount(data.count);
        }
      } catch (error) {
        console.error('Community count error:', error);
      }
    };

    loadCount();

    const interval = setInterval(loadCount, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!address) return;

    let cancelled = false;

    const registerWallet = async () => {
      try {
        const response = await fetch(`${API_URL}/api/community/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ wallet: address })
        });

        if (!response.ok) {
          throw new Error('Wallet registration failed');
        }

        const data = await response.json();

        if (!cancelled && data.success) {
          setCount(data.count);
        }
      } catch (error) {
        console.error('Wallet registration error:', error);
      }
    };

    registerWallet();

    return () => {
      cancelled = true;
    };
  }, [address]);

  return (
    <div className="community-counter">
      <div className="community-counter-title">
        COOKING CRYPTO COMMUNITY
      </div>

      <div className="community-counter-network">
        SOLANA
      </div>

      <div className="community-counter-number">
        <span>
          {count === null ? '—' : count.toLocaleString('en-US')}
        </span>
        <span className="community-counter-label">
          REGISTERED WALLETS
        </span>
      </div>
    </div>
  );
}