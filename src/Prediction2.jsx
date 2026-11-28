import React from 'react';
import './Prediction.css';

export default function Prediction() {
  // === ŁATWA EDYCJA PROGNOZ – ZMIENIAJ TUTAJ (teraz ceny) ===
  const predictions = {
    Bitcoin: { week: '$85,000', month: '$120,000', year: '$250,000' },
    ETH:     { week: '$4,200',  month: '$6,500',   year: '$12,000'  },
    Solana:  { week: '$220',   month: '$450',    year: '$1,200'   },
    Doge:    { week: '$0.18',  month: '$0.35',   year: '$1.20'    },
    Surfer:  { week: '$0.002', month: '$0.015',  year: '$0.50'    } // Twój token 🔥
  };

  // Trend na podstawie porównania z obecną (przykład – możesz dostosować)
  const getTrendClass = (week, month) => {
    const w = parseFloat(week.replace(/[^0-9.]/g, ''));
    const m = parseFloat(month.replace(/[^0-9.]/g, ''));
    if (m > w) return 'up';
    if (m < w) return 'down';
    return 'neutral';
  };

  return (
    <div className="prediction-container">
      <h2 className="prediction-title">Price Predictions 2025</h2>

      <div className="prediction-subtitle">
        Expert forecasts from Cooking Crypto team
      </div>

      <div className="prediction-table">
        {/* Nagłówek – wyśrodkowany pionowo */}
        <div className="table-header">
          <span>Coin</span>
          <span>1 Week</span>
          <span>90 Days</span>
          <span>1 Year</span>
        </div>

        {/* Wiersze z coinami */}
        {Object.entries(predictions).map(([coin, forecasts]) => (
          <div key={coin} className="table-row">
            <span className="coin-name">
              <strong>{coin === 'Surfer' ? 'Surfer 🔥' : coin}</strong>
            </span>

            <span className={`forecast ${getTrendClass(forecasts.week, forecasts.month)}`}>
              <span className="arrow"></span>
              {forecasts.week}
            </span>

            <span className={`forecast ${getTrendClass(forecasts.week, forecasts.month)}`}>
              <span className="arrow"></span>
              {forecasts.month}
            </span>

            <span className={`forecast ${getTrendClass(forecasts.week, forecasts.year)}`}>
              <span className="arrow"></span>
              {forecasts.year}
            </span>
          </div>
        ))}

        {/* SLOT DLA SPONSOROWANEGO TOKENA */}
        <div className="table-row sponsored-row">
          <span className="coin-name sponsored">
            Your Token Here
          </span>
          <span className="sponsored-text" colSpan="3">
            Advertise your project • Top exposure for developers
            <a href="mailto:your@email.com" className="sponsored-link">Contact us →</a>
          </span>
        </div>
      </div>

      <div className="prediction-footer">
        Predictions based on technical analysis & market trends • Not financial advice
      </div>
    </div>
  );
}