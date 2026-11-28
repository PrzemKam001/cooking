
import React, { useEffect, useState } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';
import './Investor.css';

const API_BASE = 'https://backend-cotd.onrender.com';

export default function Investor() {
  const { address, isConnected } = useAppKitAccount();
  const [total, setTotal] = useState(null);
  const [isNew, setIsNew] = useState(false);

  // Pobieranie liczby zarejestrowanych portfeli
  useEffect(() => {
    let active = true;

    const fetchCount = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/investors/count`);
        if (!res.ok) throw new Error('Count request failed');

        const data = await res.json();
        const count = Number(data.total);

        if (active && Number.isFinite(count)) {
          setTotal(count);
        }
      } catch (error) {
        console.error('Community count error:', error);
      }
    };

    fetchCount();
    const interval = setInterval(fetchCount, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Rejestracja podłączonego portfela
  useEffect(() => {
    if (!isConnected || !address) return;

    let active = true;
    let flashTimer;

    const registerWallet = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/investors/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            walletAddress: address,
          }),
        });

        if (!res.ok) throw new Error('Registration failed');

        const data = await res.json();

        if (active && data.wasNew) {
          setIsNew(true);

          // Odświeżenie licznika po rejestracji
          const countRes = await fetch(
            `${API_BASE}/api/investors/count`
          );

          if (!countRes.ok) throw new Error('Count refresh failed');

          const countData = await countRes.json();
          const count = Number(countData.total);

          if (active && Number.isFinite(count)) {
            setTotal(count);
          }

          flashTimer = setTimeout(() => {
            if (active) setIsNew(false);
          }, 2500);
        }
      } catch (error) {
        console.error('Wallet registration error:', error);
      }
    };

    registerWallet();

    return () => {
      active = false;
      clearTimeout(flashTimer);
    };
  }, [isConnected, address]);

  return (
    <section className={`community-status ${isNew ? 'community-status-new' : ''}`}>
      <div className="community-main">
        <div className="community-icon">
          <span>◎</span>
        </div>

        <div className="community-info">
          <div className="community-heading">
            <span className="community-eyebrow">
              COOKING CRYPTO COMMUNITY
            </span>
            <span className="community-network-tag">
              SOLANA
            </span>
          </div>

          <div className="community-count-row">
            <strong className="community-count">
              {total === null
                ? '—'
                : total.toLocaleString('en-US')}
            </strong>

            <span className="community-count-label">
              REGISTERED WALLETS
            </span>

            {isNew && (
              <span className="community-new-label">
                +1 JOINED
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="community-details">
        <div className="community-detail">
          <span className="community-detail-label">NETWORK</span>
          <span className="community-detail-value">
            <span className="solana-indicator" />
            Solana
          </span>
        </div>

        <div className="community-detail">
          <span className="community-detail-label">PLATFORM</span>
          <span className="community-detail-value">
            Coin discovery
          </span>
        </div>

        <div className="community-detail">
          <span className="community-detail-label">ACCESS</span>
          <span className="community-detail-value">
            Wallet connect
          </span>
        </div>
      </div>
    </section>
  );
}
