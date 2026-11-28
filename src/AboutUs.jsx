import React from 'react';
import { Link } from 'react-router-dom';
import PageHelmet from './SEO/PageHelmet'; 

function AboutUs() {
  return (
    <>
       <PageHelmet />
   

      <div className="app-container">
        {/* Support bar – updated email to official Gmail */}
        <div className="support-bar">
          <span>Advertising & partnership cooperation: <a href="mailto:ineedpizzaeveryday@gmail.com">email</a></span>
          <span>•</span>
          <a href="https://buymeacoffee.com/chefloco" target="_blank" rel="noopener noreferrer" className="bmc-link">
            Buy us a coffee – support with fiat
          </a>
        </div>

        <main className="main">
          <div className="content-wrapper">
            <h1>About Cooking Crypto</h1>
            
            <p>Cooking Crypto is a community-driven platform built for cryptocurrency enthusiasts and investors seeking the best and safest opportunities on Solana. We focus on delivering high-quality, vetted projects while minimizing risk in the fast-moving crypto space.</p>

            <h2>Our Mission</h2>
            <p>We provide daily exposure to promising new Solana projects hand-picked by our team. More importantly, we run a professional launchpad for Solana token presales — with rigorous vetting that sets us apart from typical platforms.</p>

            <h2>Vetted Solana Presales & Launchpad</h2>
            <p>In 2026 we plan to launch 4 high-potential Solana tokens. Every project we feature goes through thorough due diligence:</p>
            <ul>
              <li>Team must have at least 6 months of verifiable activity</li>
              <li>We confirm real-world progress with test invoices — a unique verification method that significantly reduces scam risk</li>
              <li>Only projects with strong fundamentals and real utility make it to our presale</li>
            </ul>
            <p>This approach gives our community the confidence that projects are built to last. Historically similar vetted launches deliver 3x–5x gains (or more) from presale price.</p>

            <h2>Leaderboard & Advertising Opportunities</h2>
            <p>Promote your project, wallet, social profile, or anything else through our innovative ranking system:</p>
            <ul>
              <li>Buy the minimum amount of tokens in the current open presale to enter the wallet leaderboard and gain permanent exposure</li>
              <li>Our new “4chan-style” competitive leaderboard allows lesser-known projects to fight for top spots — vote to push others down and climb higher for maximum visibility on our homepage</li>
            </ul>

            <h2>SOL Lottery & Community Rewards</h2>
            <p>We also run regular lotteries with SOL prizes and casino-style games that reward players with SOL and tokens — all fully on-chain and transparent.</p>

            <h2>Constant Development</h2>
            <p>We’ve been building and improving the platform since November 2024. New features are added regularly based on community feedback. Our goal is to make Cooking Crypto the go-to mainstream destination for safe and profitable Solana opportunities.</p>

            <h2>Contact & Partnerships</h2>
            <p>If you have a Solana project and want to collaborate, or need any information, reach out to our official email: <a href="mailto:ineedpizzaeveryday@gmail.com">ineedpizzaeveryday@gmail.com</a>. We’re always open to valuable partnerships.</p>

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

export default AboutUs;