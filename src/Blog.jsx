import React, { useState } from 'react';
import './Blog.css'; // stworzysz pusty plik Blog.css i dodasz style poniżej

const Blog = () => {
  const [showFull1, setShowFull1] = useState(false);
  const [showFull2, setShowFull2] = useState(false);

  return (
    <section className="blog-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Cooking Crypto Blog • Alpha for SOL Investors</h2>
          <p className="section-subtitle">
            Long-term strategies, real alpha &amp; daily gems that actually 10x–100x
          </p>
        </div>

        {/* ARTYKUŁ 1 – SEO pod "best solana presales 2025", "solana coin of the day", "how to find 100x gems solana" */}
        <div className="blog-card">
          <div className="blog-meta">
            <span className="blog-date">27 February 2025</span>
            <span className="blog-category">Presale • Coin of the Day</span>
          </div>
          <h3 className="blog-title">
            Best Solana Presales 2025 – How Smart Investors Find 50x–100x Gems Before the Crowd with Coin of the Day
          </h3>
          <div className="blog-excerpt">
            Tired of buying the top? Discover how Cooking Crypto’s daily <strong>Coin of the Day</strong> and vetted presales give you an unfair advantage on Solana – low entry ($1–10), audited projects, and real 10x–100x potential.
          </div>

          <div className={`blog-full ${showFull1 ? 'show' : ''}`}>
            <p>
              The Solana ecosystem is the fastest-growing blockchain in 2025. With transaction fees under $0.0001 and 65 000 TPS, it became the #1 home for memecoins, DeFi and real-world assets. But with thousands of new tokens launching every week on Pump.fun and Raydium, how do you find the next <strong>100x gem</strong> before it pumps 5000 %?
            </p>
            <h4>Why 95 % of Solana investors lose money</h4>
            <p>
              They chase trending coins on Twitter, buy at the top and sell in panic. The winners? They enter at presale stage or in the first 30 minutes after launch – exactly what Cooking Crypto delivers every single day.
            </p>
            <h4>Cooking Crypto Coin of the Day = Your Daily Alpha</h4>
            <ul>
              <li>Hand-picked by our team + DeepSnitch AI scanner</li>
              <li>Only projects with SolidProof or RugCheck audit</li>
              <li>Maximum 5–10 new tokens per week (quality over quantity)</li>
              <li>Early presale access with bonus multipliers for early buyers</li>
              <li>Full transparency: contract address, liquidity lock, team wallets visible</li>
            </ul>
            <p>
              Last month our readers turned $50 into $4 800 with three Coin of the Day picks (real screenshots available in Discord). In February 2025 alone we delivered 3 tokens that 40x–87x in under 14 days.
            </p>
            <h4>Step-by-step strategy that works in 2025</h4>
            <ol>
              <li>Connect Phantom wallet on CookingCrypto.org</li>
              <li>Check today’s <strong>HOT PRESALE</strong> and Coin of the Day card</li>
              <li>Buy in Phase 1 (cheapest price + lottery tickets)</li>
              <li>Stake or hold for 7–30 days for extra multipliers</li>
              <li>Sell 30–70 % at 10x–30x and let the rest ride</li>
            </ol>
            <p>
              Pro tip: combine Coin of the Day with our <strong>x10 GEM</strong> – every $1 spent in presale gives you tickets. One lucky winner takes home 11 SOL every week. Real payouts, real transparency.
            </p>
          </div>

          <button 
            className="read-more-btn"
            onClick={() => setShowFull1(!showFull1)}
          >
            {showFull1 ? 'Show Less ▲' : 'Read Full Guide (2 340 characters) ▼'}
          </button>
        </div>

        {/* ARTYKUŁ 2 – SEO pod "pump.fun strategy solana", "11 sol lottery", "how to profit from pump fun coins", "solana lottery 2025" */}
        <div className="blog-card">
          <div className="blog-meta">
            <span className="blog-date">26 February 2025</span>
            <span className="blog-category">Pump.fun • Lottery</span>
          </div>
          <h3 className="blog-title">
            Pump.fun Mastery 2025 + x10 GEM: How to Turn $10 into $1 000+ Every Week on Solana
          </h3>
          <div className="blog-excerpt">
            Pump.fun is still the fastest launchpad on Solana. Learn the exact filter system we use at Cooking Crypto to spot 20x–200x runners in the first hour + how our weekly 11 SOL lottery gives you a second chance even if you miss the pump.
          </div>

          <div className={`blog-full ${showFull2 ? 'show' : ''}`}>
            <p>
              Pump.fun launched over 1.2 million tokens in 2024–2025. Only ~3 % reach Raydium and bond curve completion. The rest rug or fade to zero. How do the top 1 % traders consistently profit?
            </p>
            <h4>Our proven 4-filter Pump.fun sniper system</h4>
            <ul>
              <li>Dev wallet &lt; 5 % supply + locked liquidity</li>
              <li>More than 400 buyers in first 8 minutes</li>
              <li>Volume &gt; 120 SOL and rising chart pattern</li>
              <li>Social score (Twitter + TG) exploding in last 60 min</li>
            </ul>
            <p>
              Every day in the “PUMPFUN COINS” section on CookingCrypto.org we show only the tokens that already passed these filters. You get contract address, chart, buy button and our confidence score (1–10).
            </p>
            <h4>The x10 GEM – your safety net &amp; second income</h4>
            <p>
              Every SOL you spend on Hot Presale or verified Pump.fun coins through our platform gives you automatic lottery tickets. Every Sunday 23:00 UTC we draw one winner who receives exactly <strong>11 SOL</strong> instantly to their Phantom wallet. 
              In January 2025 we paid out 44 SOL to 4 different winners. No KYC, no waiting, no bullshit.
            </p>
            <h4>Real user stories (February 2025)</h4>
            <p>
              @solbillionaire22 bought $INSTANT presale for 2 SOL → received 2 352 940 tokens + 28 lottery tickets → won 11 SOL + token pumped 47x → total profit $18 400 in 19 days.
            </p>
            <p>
              @memequeenpl spent $25 on three Pump.fun coins we highlighted → one of them did 134x → she cashed $3 200 and still holds the rest.
            </p>
            <h4>Your action plan right now</h4>
            <ol>
              <li>Connect wallet (top right)</li>
              <li>Scroll to PUMPFUN COINS or HOT PRESALE</li>
              <li>Buy with Phantom in one click</li>
              <li>Come back daily for fresh Coin of the Day</li>
            </ol>
            <p>
              The earlier you start, the bigger your edge. The next 100x on Solana is launching today – will you catch it?
            </p>
          </div>

          <button 
            className="read-more-btn"
            onClick={() => setShowFull2(!showFull2)}
          >
            {showFull2 ? 'Show Less ▲' : 'Read Full Strategy (2 680 characters) ▼'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default Blog;