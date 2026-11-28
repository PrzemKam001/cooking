import React, { useState } from 'react';
import Game01 from './Game01.jsx';
import Ring from './Ring.jsx';


import './GameContainer.css';

const GameContainer = ({ connection, address }) => {
  const [selectedGame, setSelectedGame] = useState(null);
  const [animating, setAnimating] = useState(false);

  const handleSelect = (game) => {
    setAnimating(true);
    setTimeout(() => {
      setSelectedGame(game);
      setAnimating(false);
    }, 480); // lekko krótszy czas animacji na mobile
  };

  const handleBack = () => {
    setAnimating(true);
    setTimeout(() => {
      setSelectedGame(null);
      setAnimating(false);
    }, 480);
  };

  if (selectedGame) {
    return (
      <div className="game-wrapper">
        <button className="custom-back-button" onClick={handleBack}>Back
        </button>

        {selectedGame === 'game01' && <Game01 connection={connection} address={address} />}
        {selectedGame === 'ring' && <Ring connection={connection} address={address} />}
        {selectedGame === 'surfer' && <Surfer connection={connection} address={address} />}
      </div>
    );
  }

  return (
    <div className="game-container">
      <h2 className="game-header">CHOOSE YOUR GAME</h2>

      <div className="games-info">
        <p>
          <strong>SLOT MACHINE</strong> & <strong>RINGBALL</strong> — ticket <strong>0.02 SOL</strong><br />
          <span className="highlight-win">Win up to <strong>0.25 SOL</strong>!</span>
        </p>
        <p>
          <strong>COOKER</strong> — <span className="highlight-free">100% FREE</span><br />
          Best scores → exclusive <strong>INSTANT tokens</strong> rewards
        </p>
        <p className="presale-line">
          Grab more INSTANT → <strong>join PRESALE now!</strong> 🚀
        </p>
      </div>

      <div className="game-icons-wrapper">
        <div
          className={`icon ${animating ? 'slide-out-left' : ''}`}
          onClick={() => handleSelect('game01')}
        >
          <img src="https://i.imgur.com/xHaMyci.png" alt="SLOT Machine" className="game01-icon-image" />
          <span className="permanent-badge win">WIN SOL</span>
          <span className="game-name">SLOT MACHINE</span>
        </div>

        <div
          className={`icon surfer-special ${animating ? 'slide-out-center' : ''}`}
          onClick={() => handleSelect('surfer')}
        >
          <img src="https://i.imgur.com/fJqNQlX.jpeg" alt="COOKER" className="surfer-icon-image" />
          <span className="permanent-badge free">100% FREE</span>
          <span className="game-name">COOKER</span>
          <div className="surfer-glow"></div>
        </div>

        <div
          className={`icon ${animating ? 'slide-out-right' : ''}`}
          onClick={() => handleSelect('ring')}
        >
          <img src="https://i.imgur.com/hWBhcPr.png" alt="RINGBALL" className="ring-icon-image" />
          <span className="permanent-badge win">WIN SOL</span>
          <span className="game-name">RINGBALL</span>
        </div>
      </div>
    </div>
  );
};

export default GameContainer;