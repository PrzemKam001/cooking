
import React, { useState } from "react";
import "./PresaleDetails.css";

export default function PresaleDetails() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="dakdak-info-section">
      <div className="dakdak-info-inner">
        <div className="dakdak-info-heading">
          <div>
            <span className="dakdak-info-kicker">THE FIRST WAVE</span>
            <h2>More about DAKDAK</h2>
            <p>
              Everything you need to know about Phase 01.
            </p>
          </div>

          <button
            type="button"
            className="dakdak-info-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded(value => !value)}
          >
            {expanded ? "SHOW LESS" : "EXPLORE DETAILS"}
            <span className={expanded ? "rotated" : ""}>⌄</span>
          </button>
        </div>

        {expanded && (
          <div className="dakdak-info-content">
            <div className="dakdak-info-grid">
              <article>
                <span>PHASE 01 TARGET</span>
                <strong>85 SOL</strong>
              </article>

              <article>
                <span>PHASE ALLOCATION</span>
                <strong>100,000,000 DAKDAK</strong>
              </article>

              <article>
                <span>TOTAL TOKEN SUPPLY</span>
                <strong>1,000,000,000 DAKDAK</strong>
              </article>

              <article>
                <span>NETWORK</span>
                <strong>Solana · Token-2022</strong>
              </article>
            </div>

            <div className="dakdak-info-rate">
              <span>PHASE 01 RATE</span>
              <strong>1 SOL = 1,176,470.588235294 DAKDAK</strong>
            </div>

            <div className="dakdak-info-steps">
              <div>
                <b>01</b>
                <strong>CONNECT</strong>
                <p>Connect your Phantom wallet.</p>
              </div>

              <div>
                <b>02</b>
                <strong>BUY</strong>
                <p>Choose your SOL amount and approve the transaction.</p>
              </div>

              <div>
                <b>03</b>
                <strong>RECEIVE</strong>
                <p>Your DAKDAK tokens are delivered after payment verification.</p>
              </div>
            </div>

            <p className="dakdak-info-warning">
              Always verify transactions on Solscan. Never share your
              recovery phrase or private key.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
