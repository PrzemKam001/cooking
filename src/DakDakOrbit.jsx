import React from 'react';
import './DakdakOrbit.css';

const LOGO_URL = 'https://gateway.pinata.cloud/ipfs/bafybeiey3sz76v2otmcm3xsygukc6dzfjxshncyoi3k3zv4fiqz3h23a3i';

export default function DakdakOrbit() {
  return (
    <div className="dakdak-orbit" aria-label="DAKDAK animated orbital logo">
      <div className="dakdak-orbit__glow" />
      <div className="dakdak-orbit__ring dakdak-orbit__ring--outer" />
      <div className="dakdak-orbit__ring dakdak-orbit__ring--middle" />
      <div className="dakdak-orbit__ring dakdak-orbit__ring--inner" />

      <span className="dakdak-orbit__node dakdak-orbit__node--one" />
      <span className="dakdak-orbit__node dakdak-orbit__node--two" />
      <span className="dakdak-orbit__node dakdak-orbit__node--three" />
      <span className="dakdak-orbit__node dakdak-orbit__node--four" />
      <span className="dakdak-orbit__spark dakdak-orbit__spark--one">✦</span>
      <span className="dakdak-orbit__spark dakdak-orbit__spark--two">✧</span>

      <div className="dakdak-orbit__satellite dakdak-orbit__satellite--a">
        <span />
      </div>
      <div className="dakdak-orbit__satellite dakdak-orbit__satellite--b">
        <span />
      </div>

      <div className="dakdak-orbit__core">
        <img src={LOGO_URL} alt="DAKDAK token logo" />
      </div>
    
    </div>
  );
}
