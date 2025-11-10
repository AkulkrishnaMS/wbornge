import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Leaderboard.css';

function Leaderboard() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get('/api/game/leaderboard');
      setLeaderboard(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load leaderboard');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading leaderboard...</div>
      </div>
    );
  }

  return (
    <div className="container leaderboard-container">
      <div className="header">
        <h1>🏆 Leaderboard 🏆</h1>
        <p>Top players across all songs</p>
      </div>

      <button className="btn btn-secondary" onClick={() => navigate('/')}>
        ← Back to Home
      </button>

      {error && <div className="error">{error}</div>}

      {leaderboard.length === 0 ? (
        <div className="no-scores">
          <p>No scores yet. Be the first to play and set a record!</p>
        </div>
      ) : (
        <div className="leaderboard-table">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Song</th>
                <th>Score</th>
                <th>Time</th>
                <th>Attempts</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry, index) => (
                <tr key={entry._id} className={index < 3 ? `top-${index + 1}` : ''}>
                  <td className="rank">
                    {index === 0 && '🥇'}
                    {index === 1 && '🥈'}
                    {index === 2 && '🥉'}
                    {index > 2 && index + 1}
                  </td>
                  <td className="player-name">{entry.playerName}</td>
                  <td className="song-info">
                    <div className="song-title">{entry.songId.title}</div>
                    <div className="song-artist">{entry.songId.artist}</div>
                  </td>
                  <td className="score">{entry.score}/100</td>
                  <td>{entry.timeTaken}s</td>
                  <td>{entry.attempts}</td>
                  <td>{new Date(entry.playedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
