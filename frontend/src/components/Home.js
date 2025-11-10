import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Home.css';

function Home() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSongs();
  }, []);

  const fetchSongs = async () => {
    try {
      const response = await axios.get('/api/songs');
      setSongs(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch songs. Please try again later.');
      setLoading(false);
    }
  };

  const handleSongClick = (songId) => {
    navigate(`/game/${songId}`);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading songs...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>🎵 LyricLineShuffle 🎵</h1>
        <p>Test your memory! Arrange the shuffled lyrics in the correct order</p>
      </div>

      <div className="action-buttons">
        <button className="btn btn-primary" onClick={() => navigate('/add-song')}>
          ➕ Add New Song
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/leaderboard')}>
          🏆 Leaderboard
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="song-list">
        {songs.length === 0 ? (
          <div className="no-songs">
            <p>No songs available yet. Add your first song to start playing!</p>
          </div>
        ) : (
          songs.map((song) => (
            <div
              key={song._id}
              className="song-card"
              onClick={() => handleSongClick(song._id)}
            >
              <h3>{song.title}</h3>
              <p className="artist">By: {song.artist}</p>
              <span className={`difficulty-badge difficulty-${song.difficulty}`}>
                {song.difficulty.toUpperCase()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Home;
