import React from 'react';

import { Link } from 'react-router-dom';
import PageHelmet from './SEO/PageHelmet'; 
function Privacy() {
  return (
    <>
       <PageHelmet />
   

      <div className="app-container">
        {/* Support bar – updated to official Gmail */}
        <div className="support-bar">
          <span>Advertising & partnership cooperation: <a href="mailto:ineedpizzaeveryday@gmail.com">email</a></span>
          <span>•</span>
          <a href="https://buymeacoffee.com/chefloco" target="_blank" rel="noopener noreferrer" className="bmc-link">
            Buy us a coffee – support with fiat
          </a>
        </div>

        <main className="main">
          <div className="content-wrapper">
            <h1>Privacy Policy</h1>
            <p><strong>Last updated: January 09, 2026</strong></p>

            <h2>Introduction</h2>
            <p>Cooking Crypto is a decentralized application (dApp) built entirely on the Solana blockchain. We are committed to protecting your privacy and ensuring transparency. This Privacy Policy explains what information we collect (or don’t collect), how we use it, and your rights as a user.</p>
            <p>By using Cooking Crypto, you agree to the practices described in this policy.</p>

            <h2>Information We Collect</h2>
            <p>We do <strong>not collect any personal information</strong>. Cooking Crypto operates fully on-chain and does not require accounts, emails, KYC, or any personally identifiable data.</p>
            <p>The only data we interact with is your <strong>public wallet address</strong> (e.g., when you connect a wallet like Phantom). This address is:</p>
            <ul>
              <li>Publicly visible on the Solana blockchain</li>
              <li>Used solely to display your balance, enable participation in presales, lottery, games, and leaderboard features</li>
              <li>Never stored on our servers — all interactions happen directly on-chain</li>
            </ul>
            <p>We do not collect IP addresses, device information, browsing history, or any other personal identifiers.</p>

            <h2>Cookies and Analytics</h2>
            <p>We do not use cookies or similar tracking technologies for advertising or user profiling.</p>
            <p>The platform uses minimal, anonymized analytics provided by Vercel (our hosting provider) solely to monitor application performance, detect errors, and improve reliability. This data contains no personal identifiers and cannot be linked to any individual user.</p>
            <p>We also integrate third-party wallet connection services (Reown/AppKit) which may set temporary session data in your browser for wallet connectivity — these are controlled by the respective providers and do not involve personal data collection by us.</p>

            <h2>How We Use Information</h2>
            <p>Since we collect no personal data, there is no processing, sharing, or sale of user information. All features (presales, lottery, games, rankings) are executed directly on the Solana blockchain through transactions you sign with your own wallet.</p>

            <h2>Security</h2>
            <p>We never have access to your private keys, seed phrases, or funds. All transactions are signed locally in your wallet — you remain in full control at all times.</p>
            <p>While we implement best practices for front-end security, remember that blockchain interactions carry inherent risks. Always verify transactions before signing.</p>

            <h2>Children's Privacy</h2>
            <p>Cooking Crypto is not intended for individuals under the age of 18. We do not knowingly collect any data from children.</p>

            <h2>Changes to This Policy</h2>
            <p>We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated "Last updated" date. Continued use of the platform after changes constitutes acceptance of the revised policy.</p>

            <h2>Contact Us</h2>
            <p>If you have any questions about this Privacy Policy or our practices, please contact us at our official email: <a href="mailto:ineedpizzaeveryday@gmail.com">ineedpizzaeveryday@gmail.com</a>.</p>

            {/* Large back button */}
            <Link to="/" className="big-back-button">
              ← Back to Home
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="footer">
          <Link to="/aboutus">About Us</Link>
          <Link to="#contact">Contact</Link>
          <Link to="#help">Help</Link>
          <Link to="/privacy">Privacy</Link>
        </footer>
        <p>Project started November 04, 2024</p>
      </div>
    </>
  );
}

export default Privacy;