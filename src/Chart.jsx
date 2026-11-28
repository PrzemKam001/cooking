import React, { useState, useEffect } from 'react';
import './Chart.css';

export default function Chart() {
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Przykład tokena z Raydium – możesz zmienić na swój
  const TOKEN_MINT = "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm"; // $WIF (dogwifhat)

  useEffect(() => {
    const fetchTokenData = async () => {
      try {
        const res = await fetch(
          `https://api.dexscreener.com/latest/dex/tokens/${TOKEN_MINT}`
        );
        const data = await res.json();

        if (data.pairs && data.pairs.length > 0) {
          // Bierzemy pierwszy pair na Raydium (największy liquidity)
          const pair = data.pairs.find(p => p.dexId === "raydium") || data.pairs[0];

          setTokenData({
            name: pair.baseToken.name,
            ticker: pair.baseToken.symbol,
            priceUsd: parseFloat(pair.priceUsd).toFixed(6),
            priceChange24h: parseFloat(pair.priceChange.h24).toFixed(1),
            liquidity: (pair.liquidity.usd / 1_000_000).toFixed(1) + "M",
            volume24h: (pair.volume.h24 / 1_000_000).toFixed(1) + "M",
            logo: pair.info?.imageUrl || "https://via.placeholder.com/48",
            raydiumLink: `https://raydium.io/swap/?inputCurrency=SOL&outputCurrency=${TOKEN_MINT}`
          });
        }
      } catch (err) {
        console.error("Dexscreener API error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTokenData();
  }, []);

  if (loading) {
    return (
      <div className="chart-card">
        <p className="loading-text">Loading live chart...</p>
      </div>
    );
  }

  if (!tokenData) {
    return (
    
        <div className="chart-card">   {/* ← wymuszona minimalna wysokość jak w Coins */}
        <p className="error-text">No data available</p>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <div className="chart-header">
        <img src={tokenData.logo} alt={tokenData.ticker} className="chart-logo" />
        <div>
          <h3 className="chart-title">{tokenData.ticker}</h3>
          <p className="chart-name">{tokenData.name}</p>
        </div>
      </div>

      <div className="chart-price">
        ${tokenData.priceUsd}
        <span className={`chart-change ${parseFloat(tokenData.priceChange24h) >= 0 ? 'positive' : 'negative'}`}>
          {parseFloat(tokenData.priceChange24h) >= 0 ? '+' : ''}{tokenData.priceChange24h}%
        </span>
      </div>

      {/* Prosty SVG line chart (24h przykładowy trend) */}
      <div className="chart-graph">
        <svg viewBox="0 0 220 60" className="mini-chart">
          <polyline
            points="10,50 40,45 70,38 100,42 130,28 160,35 190,22 210,18"
            fill="none"
            stroke="#00ff88"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="chart-stats">
        <div className="stat-row">
          <span>Liquidity</span>
          <strong>${tokenData.liquidity}</strong>
        </div>
        <div className="stat-row">
          <span>24h Vol</span>
          <strong>${tokenData.volume24h}</strong>
        </div>
      </div>

      <a
  href={tokenData.raydiumLink}
  target="_blank"
  rel="noopener noreferrer"
  className="chart-trade-btn"
  style={{ boxSizing: 'border-box' }}   // ← kluczowe – zapobiega overflow
>
  TRADE ON RAYDIUM
</a>
    </div>
  );
}