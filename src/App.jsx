import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import './App.modern.css';


// === REOWN APPKIT
import { createAppKit, useAppKitAccount, AppKitProvider } from '@reown/appkit/react';
import { SolanaAdapter, useAppKitConnection } from '@reown/appkit-adapter-solana/react';
import { solana } from '@reown/appkit/networks';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { Buffer } from 'buffer';
import { PublicKey } from '@solana/web3.js';
import { Analytics } from '@vercel/analytics/react';
import MobileNavBar from './MobileNavBar.jsx';
import SchemaMarkup from './SEO/SchemaMarkup';
import Investor from './Investor.jsx';
import PageHelmet from './SEO/PageHelmet';
import DakdakOrbit from './DakDakOrbit.jsx';


// === LAZY
const LazyPresale = lazy(() => import('./Presale.jsx'));
const LazyPresaleDetails = lazy(() => import('./PresaleDetails.jsx'));
const LazyQA = lazy(() => import('./QA.jsx'));
const LazyAboutUs = lazy(() => import('./AboutUs.jsx'));
const LazyContact = lazy(() => import('./Contact.jsx'));
const LazyPrivacy = lazy(() => import('./Privacy.jsx'));
const LazyAdminButton = lazy(() => import('./AdminButton.jsx'));
const LazyBlog = lazy(() => import('./Blog.jsx'));
const LazyCup2026Presale = lazy(() => import('./PresaleReviews/Cup2026Presale.jsx'));
const LazyKwifPresale = lazy(() => import('./PresaleReviews/KwifPresale.jsx'));
const LazyKripicardPresale = lazy(() => import('./PresaleReviews/KripicardPresale.jsx'));
const LazyGassedPresale = lazy(() => import('./PresaleReviews/GassedPresale.jsx'));

window.Buffer = Buffer;

const solanaWeb3JsAdapter = new SolanaAdapter({
  wallets: [new PhantomWalletAdapter()]
});

const metadata = {
  name: 'Cooking crypto',
  description: 'Solana discovery • Presale research • Community',
  url: window.location.origin,
  icons: ['https://i.imgur.com/tU3kiOd.jpeg']
};

createAppKit({
  adapters: [solanaWeb3JsAdapter],
  networks: [solana],
  defaultNetwork: solana,
  metadata,
  projectId: '416ebe2a4b9993121bfe8ce3e04aeaa9',
  features: {
    analytics: true,
    mobileRedirect: {
      native: 'phantom:',
      universal: 'https://phantom.app/ul/v1/connect'
    },
    walletFeatures: {
      preferredWallets: ['phantom']
    }
  }
});

function Home() {
  const { address } = useAppKitAccount();
  const { connection } = useAppKitConnection();
  const [balance, setBalance] = useState(0);
  const [selectedCoin, setSelectedCoin] = useState(null);

  useEffect(() => {
    if (!address || !connection) return;

    const fetchBalance = async () => {
      try {
        const publicKey = new PublicKey(address);
        const balanceLamports = await connection.getBalance(publicKey);
        setBalance(balanceLamports / 1_000_000_000);
      } catch (error) {
        console.error('Error fetching balance:', error);
      }
    };

    fetchBalance();
  }, [address, connection]);

  return (
    <>
      <PageHelmet
        title="Cooking Crypto – Solana Coin Of The Day 2026 | x10 GEM & Verified Presales"
        description="Codzienny Coin of the Day na Solanie za $1 + x10 GEM. Verified presales z potencjałem 100–500×. Najlepsze alpha i sniper boty 2026."
        canonical="https://cookingcrypto.org/"
      />
      <SchemaMarkup />

      <div className="app-container">
        <main className="main">
          <Suspense fallback={<div className="card-skeleton">Loading community...</div>}>
            <div className="card-wrapper investors-wrapper">
              <Investor />
            </div>
          </Suspense>

          <div className="hero-section">
            <div className="hero-center">

              {/* GŁÓWNY UKŁAD: DOKŁADNIE TRZY KARTY */}
              <div className="featured-container">

                {/* 1. LEWA KARTA – OPIS STRONY */}
                
{/* 1. LEWA KARTA – DAILY COIN HUNTER */}
<div className="card-wrapper site-intro-wrapper coin-hunter-card">

  <div className="card-title">
    <span className="coin-hunter-live-dot"></span>
    COMMUNITY GAME #001
  </div>

  <div className="coin-hunter-inner">

    <div className="coin-hunter-topline">
      <span>DAILY CHALLENGE</span>
      <span className="coin-hunter-daily">DAILY</span>
    </div>

    <h1 className="coin-hunter-heading">
      FIND THE NEXT
      <span> 100×</span>
    </h1>

    <p className="coin-hunter-subtitle">
      Can you spot the next moonshot?
    </p>

    <div className="coin-hunter-orbit">
      <DakdakOrbit />
    </div>

    <div className="coin-hunter-mission">
      <span className="coin-hunter-mission-label">
        YOUR MISSION
      </span>
      <p>
        Three candidates. One prediction.
        Which Solana coin has the biggest potential?
      </p>
    </div>

    <div className="coin-hunter-options">

      {["A", "B", "C"].map((coin) => (
        <button
          key={coin}
          type="button"
          className={`coin-hunter-option ${
            selectedCoin === coin ? "selected" : ""
          }`}
          onClick={() => setSelectedCoin(coin)}
        >
          <span className="coin-hunter-question">?</span>
          <strong>COIN {coin}</strong>
          <small>
            {selectedCoin === coin ? "YOUR PICK" : "SELECT"}
          </small>
        </button>
      ))}

    </div>

    <div className="coin-hunter-feedback">
      {selectedCoin ? (
        <>
          <span>✓</span> Your prediction: COIN {selectedCoin}
        </>
      ) : (
        "Choose your candidate"
      )}
    </div>

    <div className="coin-hunter-footer">
      <span>DEMO GAME</span>
      <span>PLAY • PREDICT • COMPETE</span>
    </div>

  </div>
</div>


                {/* 2. ŚRODKOWA KARTA – DAKDAK PRESALE */}
                <Suspense fallback={<div className="card-skeleton">Loading DAKDAK presale...</div>}>
                  <div className="card-wrapper hot-presale-priority" id="hot-presale">
                    <div className="card-title">🔥 HOT PRESALE – BUY NOW</div>
                    <LazyPresale connection={connection} address={address} />
                  </div>
                </Suspense>

                {/* 3. PRAWA KARTA – NPCME / PUMP.FUN */}
                <div className="card-wrapper npcme-card">
                  <div className="card-title">
                    <span className="npcme-title-dot"></span>
                    PUMPFUN COINS
                  </div>

                  <div className="npcme-inner">
                    <div className="npcme-status">
                      <span className="npcme-status-dot"></span>
                      PUMPFUN TOKEN
                    </div>

                    {/* LOGO – później podmień NPC na własny obraz */}
                    <div className="npcme-logo-frame">
                      {/* MADDIC LOGO */}
<div className="npcme-logo-frame">
  <img
    src="https://images.pump.fun/coin-image/Fg5vbR9kEjWH2NWXpv9iko96xPgSUQeDfadVY1oopump?variant=110x110&ipfs=bafybeidcnk4peljtuf6rcpprfkn4bunr73z5jffgepe2bnv63jpcvqf2sa&src=https%3A%2F%2Fipfs.io%2Fipfs%2Fbafybeidcnk4peljtuf6rcpprfkn4bunr73z5jffgepe2bnv63jpcvqf2sa&placeholder=none"
    alt="MADDIC token logo"
    className="npcme-logo-image"
    loading="lazy"
  />
</div>
                    </div>

                    <div className="npcme-token-symbol">$MADDIC</div>
                    <div className="npcme-token-name">MADDIC</div>

                    <div className="npcme-description">
                      Fg5vbR9kEjWH2NWXpv9iko96xPgSUQeDfadVY1oopump
                    </div>

                    <div className="npcme-divider"></div>

                    <a
                      href="https://pump.fun/coin/Fg5vbR9kEjWH2NWXpv9iko96xPgSUQeDfadVY1oopump"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="npcme-buy-button"
                    >
                      BUY NOW <span>↗</span>
                    </a>

                    <div className="npcme-footer">
                      <span>POWERED BY</span>
                      <strong>PUMP.FUN</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* DAKDAK DETAILS SĄ POD GRIDEM – NIE SĄ CZWARTĄ KARTĄ */}
              <Suspense fallback={<div className="card-skeleton">Loading DAKDAK details...</div>}>
                <LazyPresaleDetails />
              </Suspense>

            </div>
          </div>
        </main>

        <Suspense fallback={<p>Ładowanie BLOG...</p>}>
          <LazyBlog />
        </Suspense>

        <section
          className="presale-reviews-section"
          style={{
            margin: '40px 0 60px',
            padding: '30px',
            background: '#111',
            borderRadius: '16px'
          }}
        >
          <h2 style={{ textAlign: 'center', marginBottom: '25px', fontSize: '26px' }}>
            Latest Presale Reviews & Analyses
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px'
            }}
          >
            <Link
              to="/cup2026-solana-presale"
              className="review-card"
              style={{
                background: '#1a1a1a',
                padding: '20px',
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'white'
              }}
            >
              <h3>Cup Final 2026 ($CUP2026) Presale</h3>
              <p style={{ opacity: 0.85 }}>Live on PinkSale • 96.12 SOL raised • Full risk analysis</p>
              <span style={{ color: '#00ff00' }}>Read analysis →</span>
            </Link>

            <Link
              to="/kwif-token-presale"
              className="review-card"
              style={{
                background: '#1a1a1a',
                padding: '20px',
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'white'
              }}
            >
              <h3>$KWIF (Kermitwifhat / Kitten Wif Hat)</h3>
              <p style={{ opacity: 0.85 }}>Launched on Raydium • MC ~$135K • Airdrop active</p>
              <span style={{ color: '#00ff00' }}>Read analysis →</span>
            </Link>

            <Link
              to="/kripicard-solana-presale"
              className="review-card"
              style={{
                background: '#1a1a1a',
                padding: '20px',
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'white'
              }}
            >
              <h3>Kripicard ($KRIPI) Private Sale</h3>
              <p style={{ opacity: 0.85 }}>Live until 20 March • Raised 95.11 SOL • Virtual cards utility</p>
              <span style={{ color: '#00ff00' }}>Read analysis →</span>
            </Link>

            <Link
              to="/gassed-token-presale"
              className="review-card"
              style={{
                background: '#1a1a1a',
                padding: '20px',
                borderRadius: '12px',
                textDecoration: 'none',
                color: 'white'
              }}
            >
              <h3>Gassed Token ($GASSED)</h3>
              <p style={{ opacity: 0.85 }}>Presale coming soon • Fart-to-Earn meme • High viral potential</p>
              <span style={{ color: '#00ff00' }}>Read analysis →</span>
            </Link>
          </div>
        </section>

        <Suspense fallback={<p>Loading FAQ...</p>}>
          <LazyQA />
        </Suspense>

        <section className="bottom-section"></section>

        <footer className="footer">
          <Link to="/aboutus">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="#help">Help</Link>
          <Link to="/privacy">Privacy</Link>

          <div className="version-info">
            <p>Work started • 04.11.2024</p>
            <p>Version 2.0.3 • 07.03.2026 Updated</p>
            <p className="made-by">Made by Locofantastico</p>
          </div>
        </footer>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppKitProvider>
      <Router>
        <Analytics />
        <div className="support-bar">
          <span>
            Advertising cooperation: <a href="mailto:ineedpizzaeveryday@email.com">email</a>
          </span>
          <span>•</span>
          <a
            href="https://buymeacoffee.com/chefloco"
            target="_blank"
            rel="noopener noreferrer"
            className="bmc-link"
          >
            Buy us a coffee – support with fiat
          </a>
        </div>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lottery" element={<Home />} />
          <Route path="/presale" element={<Home />} />
          <Route path="/ranking" element={<Home />} />
          <Route path="/games" element={<Home />} />
          <Route path="/prediction" element={<Home />} />
          <Route path="/coin-of-the-day" element={<Home />} />
          <Route path="/aboutus" element={<LazyAboutUs />} />
          <Route path="/contact" element={<LazyContact />} />
          <Route path="/privacy" element={<LazyPrivacy />} />
          <Route path="/adminbutton" element={<LazyAdminButton />} />
          <Route path="/cup2026-solana-presale" element={<LazyCup2026Presale />} />
          <Route path="/kwif-token-presale" element={<LazyKwifPresale />} />
          <Route path="/kripicard-solana-presale" element={<LazyKripicardPresale />} />
          <Route path="/gassed-token-presale" element={<LazyGassedPresale />} />
        </Routes>
      </Router>
    </AppKitProvider>
  );
}
