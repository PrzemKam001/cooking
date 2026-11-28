import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { createAppKit, useAppKitAccount, AppKitProvider } from '@reown/appkit/react';
import { SolanaAdapter, useAppKitConnection } from '@reown/appkit-adapter-solana/react';
import { solana, solanaTestnet, solanaDevnet } from '@reown/appkit/networks';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { Buffer } from 'buffer';
import { PublicKey } from '@solana/web3.js';
import { Helmet } from 'react-helmet-async';          
import { Analytics } from "@vercel/analytics/react";
import CoinOfDay from './CoinfOfDay.jsx';
import MobileNavBar from './MobileNavBar.jsx';
import Lottery from './Lottery.jsx';
import Ranking from './Ranking.jsx';
import GameContainer from './GameContainer.jsx';
import Presale from './Presale.jsx';
import Prediction from './Prediction.jsx';
import SchemaMarkup from './SEO/SchemaMarkup';
import Contact from './Contact.jsx';
import AboutUs from './AboutUs.jsx';
import Privacy from './Privacy.jsx';
import { Link } from 'react-router-dom';   

const AdminButton = lazy(() => import('./AdminButton.jsx'));

window.Buffer = Buffer;

const solanaWeb3JsAdapter = new SolanaAdapter({
  wallets: [new PhantomWalletAdapter()]
});

const metadata = {
  name: 'Surfer',
  description: 'Presale • Lottery • Ranking',
  url: window.location.origin,
  icons: ['https://i.imgur.com/tU3kiOd.jpeg']
};

createAppKit({
  adapters: [solanaWeb3JsAdapter],
  networks: [solana],
  defaultNetwork: solana,
  metadata,
  projectId: 'b4227c5976d15ce39003d90b58a76ac6',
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

// ==================== HOME – TYLKO SEO, STYLE BEZ ZMIAN ====================
function Home() {
  const { address } = useAppKitAccount();
  const { connection } = useAppKitConnection();
  const [balance, setBalance] = useState(0);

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
      {/* SEO – Google to widzi, użytkownik nie widzi żadnego nowego elementu */}
       <SchemaMarkup />  
      <Helmet>
        <title>Cooking Crypto – Coin Of The Day Solana | x10 GEM & Presale</title>
        <meta name="description" content="Daily hidden gem for $1 • Win 11 SOL lottery • Exclusive presales • Casino games • Leaderboard exposure" />
        <link rel="canonical" href="https://cookingcrypto.org" />
      </Helmet>

      <div className="app-container">

        
   
  <main className="main">
  <div className="content-wrapper"> 
   <div className="banner">
  <picture> 
    <source
      media="(max-width: 767px)"
      srcSet="/images/mobilefirst-back.webp"
      type="image/webp"
    />
    <source
      media="(min-width: 768px)"
      srcSet="https://i.imgur.com/tU3kiOd.jpeg"
      type="image/jpeg"
    />   
    <img
      src="https://i.imgur.com/tU3kiOd.jpeg" 
      alt="Cooking Crypto – Daily Solana Coin Of The Day"
      loading="eager"
      fetchpriority="high"
      width="1200"   
      height="500"
    />
  </picture>
</div>

    <div className="content">
      <div className="left-column">
        <h2 className="sr-only">Today’s Coin Of The Day – Only $1</h2>
        <CoinOfDay address={address} connection={connection} />
      </div>

      <div className="right-column">
        <h2 className="sr-only">Casino Games – Win SOL & Tokens</h2>
        <GameContainer address={address} connection={connection} />
      </div>
    </div>
  </div>
</main>

        <section className="bottom-section">
          {/* H2 dla sekcji – ukryty */}
          <h2 className="sr-only">Games & Features</h2>

          <div className="games-grid">
            <div>
              <h3 className="sr-only">Daily x10 GEM</h3>
             <div id="lottery-section"></div>
              <Lottery address={address} connection={connection} />
            </div>
              
            <div>
              <h3 className="sr-only">Exclusive Presale</h3>
              <div id="presale-section"></div>               
              <Presale address={address} connection={connection} />
            
            </div>
             
            <div>
              <h3 className="sr-only"></h3>
              <Prediction />
            </div>
            <div id="leaderboard-section"></div>
          </div>

          <div className="ranking-fullwidth">
            <h2 className="sr-only">Leaderboard – Top 20 Exposure</h2>
            <Ranking address={address} connection={connection} />
          </div>
        </section>

       <footer className="footer">
  <Link to="/aboutus">About Us</Link>
  <Link to="/contact">Contact</Link> 
  <Link to="#help">Help</Link>
  <Link to="/privacy">Privacy</Link>
</footer>
        <p>Work started 04.11.2024</p>
      </div>
    </>
  );
}

// ==================== APP WRAPPER – bez zmian ====================
export default function App() {
  return (
    <AppKitProvider>
      <Router>
        <Analytics />
        <div className="support-bar">
          <span>Advertising cooperation: <a href="mailto:ineedpizzaeveryday@email.com">email</a></span>
          <span>•</span>
          <a href="https://buymeacoffee.com/chefloco" target="_blank" rel="noopener noreferrer" className="bmc-link">
            Buy us a coffee – support with fiat
          </a>
        </div>
        <MobileNavBar />
        <Suspense fallback={<p>Ładowanie...</p>}>
         <Routes>
          <Route path="/" element={<Home />} />
  <Route path="/lottery" element={<Home />} /> 
  <Route path="/presale" element={<Home />} /> 
    <Route path="/ranking" element={<Home />} /> 
  <Route path="/aboutus" element={<AboutUs />} />
 <Route path="/contact" element={<Contact />} />
 <Route path="/games" element={<Home />} /> 
  <Route path="/prediction" element={<Home />} /> 
  <Route path="/coin-of-the-day" element={<Home />} /> 
  <Route path="/privacy" element={<Privacy />} />
  <Route path="/adminbutton" element={<AdminButton />} />
</Routes>
        </Suspense>
      </Router>
    </AppKitProvider>
  );
}