// src/InstantHeader.jsx
import React from 'react';
import './InstantHeader.css';
import logo from './assets/logo.png';

export default function InstantHeader() {
  return (
    <header className="cc-header" aria-label="Cooking Crypto main header">
      <a className="cc-brand" href="/" aria-label="Cooking Crypto home">
        <span className="cc-brand-mark">
          <img
            src={logo}
            alt=""
            className="cc-logo-image"
            width="48"
            height="48"
            loading="eager"
            fetchPriority="high"
          />
        </span>

        <span className="cc-brand-copy">
          <span className="cc-brand-name">
            <span>Cooking</span>
            <span>Crypto</span>
          </span>
          <span className="cc-brand-tagline">SOLANA DISCOVERY</span>
        </span>
      </a>

      <div className="cc-header-actions" aria-label="Wallet and network">
        <div className="cc-wallet-action">
          <appkit-button
            size="md"
            labelConnect="Connect Wallet"
          />
        </div>

        <div className="cc-network-action" aria-label="Select network">
          <span className="cc-network-indicator" aria-hidden="true" />
          <appkit-network-button />
        </div>
      </div>
    </header>
  );
}
