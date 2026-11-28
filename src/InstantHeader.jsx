// src/InstantHeader.jsx
import React from 'react';
import { Helmet } from 'react-helmet-async';
import './InstantHeader.css';
import logo from './assets/logo.png';

export default function InstantHeader() {
  return (
    <>
      <Helmet>
        <title>Cooking Crypto – Coin Of The Day Solana | x10 GEM & Presale</title>
        <meta
          name="description"
          content="Daily hidden gem for $1 • Win 11 SOL lottery • Exclusive presales • Casino games • Leaderboard exposure"
        />
      </Helmet>

      <header className="header" aria-label="Main header">
        <div className="logo-brand">
          <img
            src={logo}
            alt="Cooking Crypto logo"
            className="logo-image"
            width="60"
            height="60"
            loading="eager"
            fetchPriority="high"
          />

          <div className="brand-text">
            <span className="cooking">Cooking</span>
            <span className="crypto">Crypto</span>
          </div>

          <span className="sr-only">
            – Daily Solana Coin Of The Day | x10 GEM | Exclusive Presale
          </span>
        </div>

        <nav className="header-nav" aria-label="Wallet connection">
          <appkit-button size="md" labelConnect="Connect Phantom" />
          <appkit-network-button />
        </nav>
      </header>
    </>
  );
}