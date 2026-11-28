
import React from 'react';
import './Loadscreen.css';

export default function LoadingScreen() {
  return (
    <div
      className="cc-loading-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading Cooking Crypto"
    >
      <div className="cc-loading-glow cc-glow-one" />
      <div className="cc-loading-glow cc-glow-two" />

      <div className="cc-loading-content">

        <div className="cc-loading-logo">
          <span>◎</span>
        </div>

        <div className="cc-loading-brand">
          <span className="cc-loading-brand-name">
            COOKING CRYPTO
          </span>
          <span className="cc-loading-brand-subtitle">
            THE SOLANA KITCHEN
          </span>
        </div>

        <div className="cc-loading-divider" />

        <h2 className="cc-loading-title">
          Preparing your kitchen
        </h2>

        <p className="cc-loading-description">
          Getting the Cooking Crypto experience ready.
        </p>

        <div className="cc-loading-progress">
          <div className="cc-loading-progress-fill" />
        </div>

        <div className="cc-loading-status">
          <span className="cc-loading-dot" />
          <span>Loading application modules</span>
        </div>

      </div>

      <div className="cc-loading-footer">
        POWERED BY SOLANA
      </div>
    </div>
  );
}
