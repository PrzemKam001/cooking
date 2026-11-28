import React from 'react';
import './Pump.css';

export default function Pump() {
  const tokens = [
    {
      icon: "🐐",
      ticker: "$GOAT",
      name: "AI Goat",
      desc: "Chef's #1 AI meme pick",
      link: "https://pump.fun/GOAT1234567890abcdef1234567890abcdef" // ← zamień na prawdziwy link
    },
    {
      icon: "🤠",
      ticker: "$PUNCH",
      name: "パンチ (Punch)",
      desc: "Born Alone,story of PUNCH",
      link: "https://pump.fun/coin/NV2RYH954cTJ3ckFUpvfqaQXU4ARqqDH3562nFSpump"
    },
    {
      icon: "🫧",
      ticker: "$CRABS",
      name: "Molt Crabs",
      desc: "Tank Crab Livestream ",
      link: "https://pump.fun/coin/HYhnRdn7nridbDUUcRsd3JtmvMCyKrVDew52CWGtpump"
    }
  ];

  return (
    <div className="pump-card">
      <div className="pump-header">
        <h3 className="pump-title">CHEF'S PICKS ON PUMP.FUN</h3>
        <p className="pump-subtitle">Fresh launches • High conviction</p>
      </div>

      <div className="pump-tokens">
        {tokens.map((token, index) => (
          <a 
            href={token.link} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="pump-token" 
            key={index}
          >
            <div className="pump-token-icon">{token.icon}</div>
            <div className="pump-token-info">
              <div className="pump-token-ticker">{token.ticker}</div>
              <div className="pump-token-name">{token.name}</div>
              <div className="pump-token-desc">{token.desc}</div>
            </div>
            <button className="pump-buy-btn">Check</button>
          </a>
        ))}
      </div>

      <div className="pump-footer">
        All tokens live on Pump.fun • DYOR
      </div>
    </div>
  );
}