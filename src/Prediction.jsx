import React, { useState, useEffect } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';
import './Prediction.css';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function Prediction() {
  const { address, isConnected } = useAppKitAccount();

  const [projectName, setProjectName] = useState('');
  const [ticker, setTicker] = useState('');
  const [website, setWebsite] = useState('');
  const [projects, setProjects] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchProjects = async () => {
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/api/projects/top`, {
        cache: 'no-store',
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      setError('Unable to load projects. Please try again later.');
    }
  };

  useEffect(() => {
    if (API_BASE) {
      fetchProjects();
      const interval = setInterval(fetchProjects, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  const handleAddProject = async () => {
    if (!isConnected || !address) {
      setMessage('Connect your wallet first');
      return;
    }

    const trimmedName = projectName.trim();
    const trimmedTicker = ticker.trim().toUpperCase();
    const trimmedWebsite = website.trim();

    if (!trimmedName || !trimmedTicker) {
      setMessage('Please fill in project name and ticker');
      return;
    }

    if (trimmedTicker.length > 8) {
      setMessage('Ticker cannot exceed 8 characters');
      return;
    }

    let finalWebsite = null;
    if (trimmedWebsite) {
      try {
        const url = new URL(
          trimmedWebsite.startsWith('http') ? trimmedWebsite : 'https://' + trimmedWebsite
        );
        finalWebsite = url.toString();
      } catch {
        setMessage('Please enter a valid website URL');
        return;
      }
    }

    setLoading(true);
    setMessage('');
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/projects/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet: address,
          project_name: trimmedName,
          ticker: trimmedTicker,
          website: finalWebsite,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Project added successfully! 🎉');
        setProjectName('');
        setTicker('');
        setWebsite('');
        fetchProjects();
      } else {
        setMessage(data.error || 'Something went wrong...');
      }
    } catch (err) {
      setMessage('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (id, direction) => {
    if (!isConnected || !address) {
      setMessage('Connect your wallet to vote');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/projects/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, wallet: address, direction }),
      });

      const data = await res.json();

      if (res.ok) {
        fetchProjects();
        setMessage(direction === 1 ? 'Upvoted! 🚀' : 'Downvoted 👎');
      } else {
        setMessage(data.error || 'Unable to vote');
      }
    } catch (err) {
      setMessage('Voting failed');
    }
  };

  return (
    <div className="prediction-container">
      <h2>Project Shillboard</h2>

      <div className="add-project-form">
        <input
          type="text"
          placeholder="Project name"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          maxLength={120}
          disabled={loading || !isConnected}
        />
        <input
          type="text"
          placeholder="Ticker (max 8 chars)"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          maxLength={8}
          disabled={loading || !isConnected}
        />
        <input
          type="url"
          placeholder="Website (optional) https://..."
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          maxLength={200}
          disabled={loading || !isConnected}
        />
        <button
          onClick={handleAddProject}
          disabled={loading || !isConnected}
        >
          {loading ? 'Adding...' : 'Add Project'}
        </button>
      </div>

      {!isConnected && (
        <p className="connect-wallet-msg">
          Connect your wallet to add projects or vote
        </p>
      )}

      {message && <div className="message success">{message}</div>}
      {error && <div className="message error">{error}</div>}

      <div className="projects-list">
  {loading ? (
    <div className="loading-container">
      <div className="pulse-loader" />
    </div>
  ) : projects.length === 0 ? (
    <p className="empty-list">No projects yet... be the first!</p>
  ) : (
    projects.map((p) => (
      <div key={p.id} className="project-row">
        <div className="project-info">
          <span className="project-ticker">{p.ticker}</span>
          <span className="project-name"> – {p.project_name}</span>

          {p.website && (
            <a
              href={p.website}
              target="_blank"
              rel="noopener noreferrer"
              className="project-website"
            >
              🌐 website
            </a>
          )}
        </div>

        <div className="votes">
          <button
            onClick={() => handleVote(p.id, 1)}
            className="vote-btn up"
            title="Upvote"
            disabled={loading || !isConnected}
          >
            ↑
          </button>
          <span className={`score ${p.score >= 0 ? 'positive' : 'negative'}`}>
            {p.score}
          </span>
          <button
            onClick={() => handleVote(p.id, -1)}
            className="vote-btn down"
            title="Downvote"
            disabled={loading || !isConnected}
          >
            ↓
          </button>
        </div>
      </div>
    ))
  )}
</div>

      <p className="rules-info">
        1 project per wallet • 1 vote every 3 hours • Projects ≤ -10 disappear
      </p>
    </div>
  );
}