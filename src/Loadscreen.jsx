import { useState, useEffect } from 'react';
import './Loadscreen.css';

export default function LoadingScreen({ onReady }) {
  const [progress, setProgress] = useState(0);
  const [text, setText] = useState('Connecting to Solana...');

  useEffect(() => {
    const messages = [
      'Connecting to Solana...',
      'Loading player data...',
      'Preparing Coin of the Day...',
      'Checking lottery status...',
      'Loading rankings...',
      'Almost there!',
      'Welcome on CookingCrypto!'
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < messages.length) {
        setText(messages[i]);
        setProgress(((i + 1) / messages.length) * 100);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => onReady?.(), 1000); // 1 sekunda na finalny efekt
      }
    }, 750);

    return () => clearInterval(interval);
  }, [onReady]);

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <img
          src="https://i.imgur.com/tU3kiOd.jpeg"
          alt="Surfer Logo"
          className="loading-logo"
        />

        <h2>{text}</h2>

        {/* Progress bar – teraz działa idealnie */}
        <div className="progress-container">
          <div
            className="progress-bar"
            style={{
              width: `${progress}%`,
              transition: progress > 0 ? 'width 0.7s cubic-bezier(0.65, 0, 0.35, 1)' : 'none'
            }}
          />
        </div>

        {/* Jeden, mega ładny spinner z efektami */}
        <div
          className={`spinner ${
            progress > 30 ? 'pulsing' : ''
          } ${progress >= 90 ? 'final-glow' : ''}`}
        />

        <p className="loading-percentage">{Math.round(progress)}%</p>
      </div>
    </div>
  );
}