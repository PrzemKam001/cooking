
import React, { useEffect, useState } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';
import './Investor.css';

const API_BASE = 'https://backend-cotd.onrender.com';

export default function Investor() {
  const { address, isConnected } = useAppKitAccount();
  const [total, setTotal] = useState(null);
  const [isNew, setIsNew] = useState(false);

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

  useEffect(() => {
    if (!isConnected || !address) return;

    let active = true;
    let flashTimer;

    const registerWallet = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/investors/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walletAddress: address }),
        });

        if (!res.ok) throw new Error('Registration failed');

        const data = await res.json();

        if (active && data.wasNew) {
          setIsNew(true);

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

      {/* COMMUNITY COUNTER */}
      <div className="community-counter">
        <div className="community-counter-icon">
          <span>◎</span>
        </div>

        <div className="community-counter-content">
          <span className="community-eyebrow">
            OUR COMMUNITY
          </span>

          <div className="community-count-row">
            <strong className="community-count">
              {total === null ? '—' : total.toLocaleString('en-US')}
            </strong>

            <div className="community-count-description">
              <span>REGISTERED</span>
              <span>WALLETS</span>
            </div>
          </div>
        </div>
      </div>

      {/* ADVERTISING BANNER */}
      <a
        href="mailto:ineedpizzaeveryday@gmail.com?subject=Cooking%20Crypto%20Advertising%20Inquiry"
        className="community-ad-banner"
        aria-label="Advertise with Cooking Crypto - contact us by email"
      >
        <div className="community-ad-icon">
          <span>↗</span>
        </div>

        <div className="community-ad-content">
          <span className="community-ad-eyebrow">
            FOR SOLANA PROJECTS & CREATORS
          </span>

          <strong className="community-ad-title">
            ADVERTISE WITH US
          </strong>

          <span className="community-ad-description">
            Get your project in front of the Cooking Crypto community.
          </span>
        </div>

        <div className="community-ad-cta">
          <span>GET IN TOUCH</span>
          <span className="community-ad-arrow">↗</span>
        </div>
      </a>

    </section>
  );
}
